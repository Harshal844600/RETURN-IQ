import { Queue, Worker, Job } from 'bullmq';
import { pool } from './db';
import pino from 'pino';
import axios from 'axios';
import IORedis from 'ioredis';
import * as dotenv from 'dotenv';

dotenv.config();
const logger = pino({ name: 'queue' });

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';
const AI_SERVICE_SECRET = process.env.AI_SERVICE_SECRET || 'internal-webhook-secret-token';

let bullQueue: Queue | null = null;
let bullWorker: Worker | null = null;
const inMemoryJobs: Array<{ returnId: string; orgId: string }> = [];
let isInMemoryProcessing = false;

// Stage 1-4 pipeline execution triggers
async function processReturnJob(returnId: string, orgId: string) {
  logger.info(`Starting analysis for return: ${returnId}`);
  try {
    // 1. Fetch return and product details
    const result = await pool.query(
      `SELECT r.id, r.customer_stated_reason, r.customer_comment, 
              p.title as product_title, p.category as product_category, p.sku as product_sku
       FROM returns r
       JOIN products p ON r.product_id = p.id
       WHERE r.id = $1 AND r.org_id = $2`,
      [returnId, orgId]
    );

    if (result.rows.length === 0) {
      logger.warn(`Return ${returnId} not found in DB`);
      return;
    }

    const returnData = result.rows[0];

    // 2. Call AI Microservice Stage 1 (Classification)
    logger.info(`Calling AI microservice to analyze return ${returnId}`);
    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/v1/analyze`, {
      stated_reason: returnData.customer_stated_reason,
      comment: returnData.customer_comment,
      product_title: returnData.product_title,
      product_category: returnData.product_category,
      product_sku: returnData.product_sku
    }, {
      headers: {
        'Authorization': `Bearer ${AI_SERVICE_SECRET}`
      },
      timeout: 15000 // 15 seconds timeout
    });

    const analysis = aiResponse.data;

    // 3. Save return analysis results
    const confidenceScore = Number(analysis.confidence ?? 0.7) || 0;

    await pool.query(
      `INSERT INTO return_analyses (
        return_id, true_reason_category, true_reason_subcategory, sentiment, confidence,
        is_quality_defect, is_sizing_issue, is_expectation_mismatch, is_shipping_issue,
        extracted_keywords, comment_embedding, raw_llm_response, model_used
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (return_id) DO UPDATE SET
        true_reason_category = EXCLUDED.true_reason_category,
        true_reason_subcategory = EXCLUDED.true_reason_subcategory,
        sentiment = EXCLUDED.sentiment,
        confidence = EXCLUDED.confidence,
        is_quality_defect = EXCLUDED.is_quality_defect,
        is_sizing_issue = EXCLUDED.is_sizing_issue,
        is_expectation_mismatch = EXCLUDED.is_expectation_mismatch,
        is_shipping_issue = EXCLUDED.is_shipping_issue,
        extracted_keywords = EXCLUDED.extracted_keywords,
        comment_embedding = EXCLUDED.comment_embedding,
        raw_llm_response = EXCLUDED.raw_llm_response,
        model_used = EXCLUDED.model_used`,
      [
        returnId,
        analysis.true_reason_category,
        analysis.true_reason_subcategory,
        analysis.sentiment,
        confidenceScore,
        analysis.is_quality_defect,
        analysis.is_sizing_issue,
        analysis.is_expectation_mismatch,
        analysis.is_shipping_issue,
        analysis.extracted_keywords || [],
        analysis.comment_embedding ? `[${analysis.comment_embedding.join(',')}]` : null,
        JSON.stringify(analysis.raw_llm_response || analysis),
        analysis.model_used || 'groq-fallback'
      ]
    );

    const nextStatus = confidenceScore < 0.6 ? 'needs_review' : 'processed';
    await pool.query(`UPDATE returns SET status = $1 WHERE id = $2 AND org_id = $3`, [nextStatus, returnId, orgId]);

    // 4. Trigger Webhook for signal updates
    logger.info(`Triggering signals computation for return ${returnId}`);
    axios.post(`http://localhost:${process.env.PORT || 3002}/api/v1/webhooks/ai-service`, {
      return_id: returnId,
      org_id: orgId
    }, {
      headers: {
        'Authorization': `Bearer ${AI_SERVICE_SECRET}`
      },
      timeout: 10000
    }).catch(err => {
      logger.warn(`Webhook async notification warning for return ${returnId}: ${err.message}`);
    });

    logger.info(`Return analysis completed successfully for ${returnId}`);
  } catch (error: any) {
    logger.error(`Error processing return analysis for ${returnId}: ${error.message}`);
    
    // In case of error, update status to failed
    await pool.query(
      `UPDATE returns SET status = 'failed' WHERE id = $1`,
      [returnId]
    ).catch(() => {});
  }
}

// High-Concurrency In-Memory Worker Pool
const MAX_CONCURRENCY = 8;
let activeWorkers = 0;

function pumpInMemoryQueue() {
  while (activeWorkers < MAX_CONCURRENCY && inMemoryJobs.length > 0) {
    const job = inMemoryJobs.shift();
    if (!job) break;

    activeWorkers++;
    (async () => {
      try {
        await processReturnJob(job.returnId, job.orgId);
      } catch (err: any) {
        logger.error(`Error in queue worker: ${err.message}`);
      } finally {
        activeWorkers--;
        if (inMemoryJobs.length > 0) {
          pumpInMemoryQueue();
        }
      }
    })();
  }
}

export function initQueue() {
  try {
    logger.info('Initializing BullMQ Return Analysis Queue...');
    const redisOptions = {
      connection: {
        url: REDIS_URL,
        maxRetriesPerRequest: null,
        connectTimeout: 2000
      },
      concurrency: 8
    };

    bullQueue = new Queue('return-analysis', redisOptions);

    bullWorker = new Worker('return-analysis', async (job: Job) => {
      const { returnId, orgId } = job.data;
      await processReturnJob(returnId, orgId);
    }, redisOptions);

    bullWorker.on('failed', (job, err) => {
      logger.error({ err }, `Job ${job?.id} failed`);
    });

    logger.info('BullMQ Queue & Worker initialized with concurrency 8.');
  } catch (error) {
    logger.warn('Failed to initialize Redis BullMQ (Redis might be down). Using high-speed in-memory concurrent queue.');
    bullQueue = null;
    bullWorker = null;
  }
}

export async function addReturnToQueue(returnId: string, orgId: string) {
  if (bullQueue) {
    try {
      await bullQueue.add(`analyze-${returnId}`, { returnId, orgId });
      return;
    } catch (err) {
      // Fallback to in-memory
    }
  }

  inMemoryJobs.push({ returnId, orgId });
  pumpInMemoryQueue();
}

export async function addReturnsToQueueBulk(items: Array<{ returnId: string; orgId: string }>) {
  if (bullQueue && items.length > 0) {
    try {
      const bullJobs = items.map(item => ({
        name: `analyze-${item.returnId}`,
        data: item
      }));
      await bullQueue.addBulk(bullJobs);
      logger.info(`Bulk added ${items.length} returns to BullMQ`);
      return;
    } catch (err) {
      logger.warn('Bulk add to BullMQ failed. Falling back to in-memory pool.');
    }
  }

  for (const item of items) {
    inMemoryJobs.push(item);
  }
  logger.info(`Added ${items.length} returns to high-speed in-memory queue (Queue Size: ${inMemoryJobs.length})`);
  pumpInMemoryQueue();
}

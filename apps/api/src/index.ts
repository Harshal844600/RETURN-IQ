import express from 'express';
import cors from 'cors';
import pino from 'pino';
import * as dotenv from 'dotenv';
import { router } from './routes';
import { initDb } from './db';
import { initQueue } from './queue';

dotenv.config();

const logger = pino({ name: 'server' });
const app = express();
const PORT = process.env.PORT || 3001;

// Setup CORS
app.use(cors({
  origin: '*', // Allow all origins for simplicity in development
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount V1 API Router
app.use('/api/v1', router);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

async function startServer() {
  // Initialize Database tables and queues
  await initDb();
  initQueue();

  app.listen(PORT, () => {
    logger.info(`ReturnIQ backend API server is running on http://localhost:${PORT}`);
  });
}

startServer();

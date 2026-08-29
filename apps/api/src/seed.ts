import { pool, initDb } from './db';
import pino from 'pino';

const logger = pino({ name: 'seed' });

const ORG_ID = '11111111-1111-1111-1111-111111111111';
const USER_ID = '00000000-0000-0000-0000-000000000000';

const categories = ['Apparel', 'Footwear', 'Electronics', 'Home & Living', 'Outdoors'];

const productsData = [
  { sku: 'AP-TEE-101', title: 'Classic Comfort Crewneck Tee', category: 'Apparel', price_cents: 2999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200' },
  { sku: 'AP-JNS-202', title: 'Premium Stretch Denim Jeans', category: 'Apparel', price_cents: 7999, supplier: 'BlueFabric Group', image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=200' },
  { sku: 'AP-HD-303', title: 'Heavyweight Fleece Pullover Hoodie', category: 'Apparel', price_cents: 5999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200' },
  { sku: 'FT-RUN-404', title: 'AeroGlide Lightweight Running Shoes', category: 'Footwear', price_cents: 12999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200' },
  { sku: 'FT-BST-505', title: 'Urban Explorer Waterproof Boots', category: 'Footwear', price_cents: 15999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=200' },
  { sku: 'EL-BUD-606', title: 'TrueWireless Active Noise Cancelling Earbuds', category: 'Electronics', price_cents: 8999, supplier: 'SoundTech Corp', image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200' },
  { sku: 'EL-CHG-707', title: 'RapidCharge 100W GaN Wall Adapter', category: 'Electronics', price_cents: 3999, supplier: 'VoltLogic Labs', image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=200' },
  { sku: 'HM-MUG-808', title: 'Double-Walled Insulated Travel Mug', category: 'Home & Living', price_cents: 2499, supplier: 'EcoVessel Inc', image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200' },
  { sku: 'HM-SHT-909', title: 'Organic Bamboo Bed Sheet Set (Queen)', category: 'Home & Living', price_cents: 11999, supplier: 'BambooCotton Ltd', image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200' },
  { sku: 'OD-TNT-010', title: 'Pathfinder 3-Person Waterproof Tent', category: 'Outdoors', price_cents: 19999, supplier: 'PeakGear Co', image_url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=200' },
  { sku: 'AP-DRS-111', title: 'Summer Breeze Linen Midi Dress', category: 'Apparel', price_cents: 6999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=200' },
  { sku: 'EL-SPK-222', title: 'SonicWave Portable Bluetooth Speaker', category: 'Electronics', price_cents: 4999, supplier: 'SoundTech Corp', image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200' },
  { sku: 'HM-KNF-333', title: 'Damascus Steel 8-Inch Chef Knife', category: 'Home & Living', price_cents: 14999, supplier: 'ForgeCraft Cutlery', image_url: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=200' },
  { sku: 'OD-BPK-444', title: 'Apex 50L Internal Frame Backpack', category: 'Outdoors', price_cents: 13999, supplier: 'PeakGear Co', image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200' },
  { sku: 'FT-SND-555', title: 'Nomad Leather Strap Walking Sandals', category: 'Footwear', price_cents: 5999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=200' }
];

const customerStatedReasons = [
  'changed_mind',
  'sizing_fit_issue',
  'defective_or_damaged',
  'not_as_described',
  'wrong_item_shipped',
  'found_cheaper_elsewhere',
  'late_delivery'
];

const channels = ['web', 'marketplace', 'store'];
const carriers = ['FedEx', 'UPS', 'USPS', 'DHL'];

// Raw comment samples indicating the real reasons vs stated reasons
const sizingComments = [
  'It runs way too small. I ordered my usual M but it feels like an XS.',
  'Extremely tight around the waist. Sizing chart is definitely off.',
  'Sleeves are super short. I would recommend ordering at least one size up.',
  'Runs very large! The size S fit like a large M or L. Swimming in it.',
  'Length is perfect but fits very narrow in the chest. Had to return.'
];

const defectComments = [
  'The zipper broke off the very first time I tried to pull it up. Very cheap quality.',
  'Arrived with a hole along the left seam. Disappointed in the lack of quality check.',
  'After just one gentle wash, the stitching on the hem started unraveling.',
  'One of the earbud speakers is completely dead out of the box.',
  'The sole of the shoe is peeling off near the toe. Returning immediately.'
];

const expectationComments = [
  'The color looks bright red in the pictures, but in person it is a dull brick orange.',
  'The fabric feels very cheap and scratchy. Definitely not premium cotton as described.',
  'Description says waterproof, but I used it in light rain and water seeped straight through.',
  'Expected it to be larger based on photos. It is tiny in real life.',
  'The sound quality is very tinny and has zero bass. Not worth the price tag.'
];

const lateShippingComments = [
  'Ordered with expedited shipping for a wedding, but it arrived 4 days after the event.',
  'Shipping took almost three weeks to arrive. Way too slow.',
  'The shipping carrier marked it as delivered on Tuesday but it only showed up on Friday.',
  'Arrived late and the outer shipping box was completely crushed. Product survived though.'
];

const changedMindComments = [
  'Decided I didn\'t need it after all.',
  'Just found a better deal somewhere else.',
  'The product is fine, I just changed my mind.',
  'Ordered two different colors to choose from, returning the one I liked less.',
  'Nothing wrong with it, just didn\'t fit the vibe of my living room.'
];

async function seed() {
  try {
    logger.info('Starting database seeding...');
    
    // Auto-migrate tables first
    await initDb();
    
    // Clear existing data
    await pool.query('TRUNCATE recommendations, product_return_signals, return_analyses, returns, products, users, organizations CASCADE');

    // Create organization
    logger.info('Seeding default organization...');
    await pool.query(
      `INSERT INTO organizations (id, name) VALUES ($1, $2)`,
      [ORG_ID, 'SaaS Retailer Inc']
    );

    // Create user
    logger.info('Seeding default user...');
    await pool.query(
      `INSERT INTO users (id, org_id, role) VALUES ($1, $2, $3)`,
      [USER_ID, ORG_ID, 'admin']
    );

    // Seed products
    logger.info('Seeding products...');
    const productIds: string[] = [];
    for (const prod of productsData) {
      const res = await pool.query(
        `INSERT INTO products (org_id, sku, title, category, price_cents, supplier, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [ORG_ID, prod.sku, prod.title, prod.category, prod.price_cents, prod.supplier, prod.image_url]
      );
      productIds.push(res.rows[0].id);
    }

    // Seed returns
    logger.info('Seeding 200 return entries...');
    for (let i = 0; i < 200; i++) {
      const productId = productIds[Math.floor(Math.random() * productIds.length)];
      const sku = productsData[productIds.indexOf(productId)].sku;
      
      let statedReason = customerStatedReasons[Math.floor(Math.random() * customerStatedReasons.length)];
      let comment = '';
      
      // Determine comments based on SKU characteristics to create clusters
      // E.g., AP-TEE-101 has mostly sizing issues
      // FT-BST-505 has expectation mismatches (waterproofing leaks)
      // EL-BUD-606 has defects (dead speakers/zipper cases)
      // HM-SHT-909 has expectation mismatches (thin fabric)
      
      let choice = Math.random();
      if (sku === 'AP-TEE-101' || sku === 'AP-JNS-202' || sku === 'FT-RUN-404' || sku === 'FT-SND-555') {
        // High sizing problems
        if (choice < 0.65) {
          comment = sizingComments[Math.floor(Math.random() * sizingComments.length)];
          statedReason = 'sizing_fit_issue';
        } else if (choice < 0.85) {
          comment = changedMindComments[Math.floor(Math.random() * changedMindComments.length)];
        } else {
          comment = lateShippingComments[Math.floor(Math.random() * lateShippingComments.length)];
        }
      } else if (sku === 'EL-BUD-606' || sku === 'EL-CHG-707' || sku === 'HM-KNF-333') {
        // High defects
        if (choice < 0.60) {
          comment = defectComments[Math.floor(Math.random() * defectComments.length)];
          statedReason = 'defective_or_damaged';
        } else if (choice < 0.80) {
          comment = changedMindComments[Math.floor(Math.random() * changedMindComments.length)];
        } else {
          comment = lateShippingComments[Math.floor(Math.random() * lateShippingComments.length)];
        }
      } else if (sku === 'OD-TNT-010' || sku === 'HM-SHT-909' || sku === 'HM-MUG-808') {
        // High expectation mismatch
        if (choice < 0.60) {
          comment = expectationComments[Math.floor(Math.random() * expectationComments.length)];
          statedReason = 'not_as_described';
        } else if (choice < 0.80) {
          comment = changedMindComments[Math.floor(Math.random() * changedMindComments.length)];
        } else {
          comment = defectComments[Math.floor(Math.random() * defectComments.length)];
        }
      } else {
        // General mixed distribution
        if (choice < 0.25) {
          comment = sizingComments[Math.floor(Math.random() * sizingComments.length)];
        } else if (choice < 0.50) {
          comment = defectComments[Math.floor(Math.random() * defectComments.length)];
        } else if (choice < 0.70) {
          comment = expectationComments[Math.floor(Math.random() * expectationComments.length)];
        } else {
          comment = changedMindComments[Math.floor(Math.random() * changedMindComments.length)];
        }
      }

      // Generate refund amount: price minus some shipping/handling, or full price
      const price = productsData[productIds.indexOf(productId)].price_cents;
      const refund = Math.random() > 0.15 ? price : Math.floor(price * 0.90);
      
      // Date spread over last 60 days
      const returnDate = new Date();
      returnDate.setDate(returnDate.getDate() - Math.floor(Math.random() * 60));
      
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const customerId = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
      const channel = channels[Math.floor(Math.random() * channels.length)];
      const carrier = carriers[Math.floor(Math.random() * carriers.length)];

      await pool.query(
        `INSERT INTO returns (
          org_id, product_id, order_id, customer_id, customer_stated_reason,
          customer_comment, refund_amount_cents, return_channel, carrier, return_date, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')`,
        [ORG_ID, productId, orderId, customerId, statedReason, comment, refund, channel, carrier, returnDate.toISOString()]
      );
    }

    logger.info('Database seeded successfully with all tables ready.');
    pool.end();
  } catch (error) {
    logger.error({ err: error }, 'Error seeding database');
    pool.end();
  }
}

seed();

import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDemoData } from './seedData.js';

async function runSeed() {
  try {
    await connectDatabase();
    const result = await seedDemoData({ resetExisting: true });
    console.log('[Seed] Successfully populated sample data:', result);
    await disconnectDatabase();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    await disconnectDatabase().catch(() => {});
    process.exit(1);
  }
}

runSeed();

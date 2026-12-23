import 'dotenv/config';
import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { seedIfEmpty } from './scripts/seedData.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const { isMemoryDb } = await connectDatabase();
    if (isMemoryDb) {
      await seedIfEmpty();
    }

    const server = app.listen(PORT, () => {
      console.log(`[API] ExpenseFlow server running on http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('[API] Shutting down gracefully...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[API] Failed to start server:', err);
    process.exit(1);
  }
}

startServer();

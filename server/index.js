import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';

async function start() {
  const dbInfo = await connectDatabase();
  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`[billora] server listening on http://localhost:${env.port} (${env.nodeEnv}, db: ${dbInfo.mode})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[billora] failed to start server:', err);
  process.exit(1);
});

import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`Task API listening on :${env.PORT} (${env.NODE_ENV})`);
});

// Graceful shutdown: stop accepting connections, let in-flight requests finish.
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close((err) => process.exit(err ? 1 : 0));
  setTimeout(() => process.exit(1), 10_000).unref(); // hard stop if stuck
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

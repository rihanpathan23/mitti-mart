import app from './app';
import { env } from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(
    `[MITTI MART API] Server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`
  );
});

const shutdown = (signal: string) => {
  console.log(`[MITTI MART API] ${signal} received. Shutting down server...`);
  server.close(() => {
    console.log('[MITTI MART API] HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[MITTI MART API] Unhandled Rejection:', reason);
});
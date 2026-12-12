import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRateLimiter } from './middleware/rateLimit';
import adminRouter from './routes/admin';
import artisansRouter from './routes/artisans';
import authRouter from './routes/auth';
import craftsRouter from './routes/crafts';
import healthRouter from './routes/health';
import productsRouter from './routes/products';
import regionsRouter from './routes/regions';
import studioRouter from './routes/studio';
import verifyRouter from './routes/verify';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet());

  const allowedOrigins = env.CLIENT_URL.split(',').map((origin) => origin.trim());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not allowed by CORS`));
        }
      },
      credentials: true,
    }),
  );

  app.use(
    pinoHttp({
      logger,
      autoLogging: env.NODE_ENV !== 'test',
    }),
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', apiRateLimiter);
  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/artisans', artisansRouter);
  app.use('/api/crafts', craftsRouter);
  app.use('/api/regions', regionsRouter);
  app.use('/api/studio', studioRouter);
  app.use('/api/verify', verifyRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

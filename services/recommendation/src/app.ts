import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { env } from './config';
import { errorHandler, notFoundHandler } from './common/middleware/errorHandler';
import { buildOpenApiDocument } from './docs/openapi';
import { logger } from './infrastructure/logger';
import { router } from './routes';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger }));

if (env.NODE_ENV !== 'production') {
  const spec = buildOpenApiDocument();
  app.get('/docs.json', (_req, res) => res.json(spec));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
}

app.use(router);
app.use(notFoundHandler);
app.use(errorHandler);

import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4004),
  LOG_LEVEL: z.string().default('info'),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('8h'),
  AWS_REGION: z.string().default('ap-south-1'),
  AWS_ENDPOINT_URL: z.string().optional().describe('Set for LocalStack; leave empty on AWS'),
  EVENT_BUS_NAME: z.string().default('teampulse-bus'),
  PUBLISH_RETRY_INTERVAL_MS: z.coerce.number().default(30000),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

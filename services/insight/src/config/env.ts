import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4005),
  LOG_LEVEL: z.string().default('info'),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('8h'),
  INTERNAL_API_KEY: z.string().min(16),
  AWS_REGION: z.string().default('ap-south-1'),
  AWS_ENDPOINT_URL: z.string().optional().describe('Set for LocalStack; leave empty on AWS'),
  DYNAMODB_TABLE_ANALYTICS: z.string().default('analytics_aggregates'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

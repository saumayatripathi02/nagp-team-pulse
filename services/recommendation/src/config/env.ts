import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4007),
  LOG_LEVEL: z.string().default('info'),
  JWT_SECRET: z.string().min(16),
  EVENT_SERVICE_URL: z.string().url().default('http://localhost:4004'),
  HABIT_SERVICE_URL: z.string().url().default('http://localhost:4002'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

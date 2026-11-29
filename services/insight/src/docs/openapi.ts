import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  ingestEventSchema,
  insightQuerySchema,
  teamInsightQuerySchema,
} from '../modules/insights/insights.schema';

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});
const internalKey = registry.registerComponent('securitySchemes', 'internalApiKey', {
  type: 'apiKey',
  in: 'header',
  name: 'x-internal-api-key',
});

const RangeSchema = z.object({ from: z.string().date(), to: z.string().date() });
const ActivityBreakdownSchema = z.object({
  activityType: z.string(),
  completions: z.number().int(),
  totalValue: z.number(),
});
const DailyPointSchema = z.object({
  date: z.string().date(),
  completions: z.number().int(),
  totalValue: z.number(),
  activeMemberCount: z.number().int().optional(),
  activeTeamCount: z.number().int().optional(),
});

const InsightSummarySchema = registry.register(
  'InsightSummary',
  z.object({
    teamId: z.string().uuid().optional(),
    range: RangeSchema,
    totalCompletions: z.number().int(),
    totalValue: z.number(),
    activeMemberCount: z.number().int().optional(),
    activeTeamCount: z.number().int().optional(),
    byActivityType: z.array(ActivityBreakdownSchema),
    dailyTrend: z.array(DailyPointSchema),
  }),
);

const ErrorSchema = registry.register('Error', z.object({ error: z.string(), details: z.unknown().optional() }));

const json = <T extends z.ZodTypeAny>(schema: T, description: string) => ({
  description,
  content: { 'application/json': { schema } },
});
const secured = [{ [bearerAuth.name]: [] }];
const internal = [{ [internalKey.name]: [] }];
const e400 = json(ErrorSchema, 'Validation failed');
const e401 = json(ErrorSchema, 'Unauthorized');
const e403 = json(ErrorSchema, 'Forbidden');

registry.registerPath({
  method: 'get',
  path: '/health',
  tags: ['Health'],
  summary: 'Service and DynamoDB health',
  responses: {
    200: json(z.object({ status: z.string(), service: z.string() }), 'Healthy'),
    503: json(z.object({ status: z.string(), service: z.string() }), 'Degraded'),
  },
});

registry.registerPath({
  method: 'get',
  path: '/insights/me',
  tags: ['Insights'],
  summary: 'Personal wellness trends and totals',
  security: secured,
  request: { query: insightQuerySchema },
  responses: { 200: json(InsightSummarySchema, 'Personal insights'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/insights/team',
  tags: ['Insights'],
  summary: 'Aggregated team analytics (manager: own team only; admin: any team). No individual data.',
  security: secured,
  request: { query: teamInsightQuerySchema },
  responses: { 200: json(InsightSummarySchema, 'Team insights'), 400: e400, 401: e401, 403: e403 },
});

registry.registerPath({
  method: 'get',
  path: '/insights/org',
  tags: ['Insights'],
  summary: 'Aggregated organization-wide analytics (admin only)',
  security: secured,
  request: { query: insightQuerySchema },
  responses: { 200: json(InsightSummarySchema, 'Org insights'), 400: e400, 401: e401, 403: e403 },
});

registry.registerPath({
  method: 'post',
  path: '/internal/insights/ingest',
  tags: ['Internal'],
  summary: 'Ingest an ActivityCompleted event into DynamoDB roll-ups (service-to-service)',
  security: internal,
  request: { body: { content: { 'application/json': { schema: ingestEventSchema } } } },
  responses: {
    202: json(z.object({ ingested: z.boolean() }), 'Accepted'),
    400: e400,
    401: e401,
  },
});

export function buildOpenApiDocument() {
  return new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'TeamPulse Insight Service', version: '1.0.0' },
    servers: [{ url: 'http://localhost:4005' }],
  });
}

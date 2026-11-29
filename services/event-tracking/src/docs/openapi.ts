import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  ACTIVITY_TYPES,
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
} from '../modules/events/events.schema';
import { habitIdParamSchema } from '../modules/streaks/streaks.routes';

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

const EventSchema = registry.register(
  'ActivityEvent',
  z.object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    teamId: z.string().uuid().nullable(),
    habitId: z.string().uuid().nullable(),
    challengeId: z.string().uuid().nullable(),
    activityType: z.enum(ACTIVITY_TYPES),
    value: z.number(),
    occurredOn: z.string().date(),
    note: z.string().nullable(),
    clientEventId: z.string().nullable(),
    createdAt: z.string().datetime(),
    publishedAt: z.string().datetime().nullable().describe('Null until published to EventBridge'),
  }),
);

const LoggedEventSchema = registry.register(
  'LoggedActivityEvent',
  EventSchema.extend({
    currentStreak: z.number().int().nullable().describe('Null when no habitId was given'),
    longestStreak: z.number().int().nullable(),
  }),
);

const StreakSchema = registry.register(
  'Streak',
  z.object({
    habitId: z.string().uuid(),
    currentStreak: z.number().int().describe('0 if the last completion was before yesterday'),
    longestStreak: z.number().int(),
    lastCompletedOn: z.string().date(),
  }),
);

const ErrorSchema = registry.register('Error', z.object({ error: z.string(), details: z.unknown().optional() }));

const json = <T extends z.ZodTypeAny>(schema: T, description: string) => ({
  description,
  content: { 'application/json': { schema } },
});
const secured = [{ [bearerAuth.name]: [] }];
const e400 = json(ErrorSchema, 'Validation failed');
const e401 = json(ErrorSchema, 'Unauthorized');
const e404 = json(ErrorSchema, 'Not found');

registry.registerPath({
  method: 'get',
  path: '/health',
  tags: ['Health'],
  summary: 'Service and database health',
  responses: {
    200: json(z.object({ status: z.string(), service: z.string() }), 'Healthy'),
    503: json(z.object({ status: z.string(), service: z.string() }), 'Degraded'),
  },
});

registry.registerPath({
  method: 'post',
  path: '/events',
  tags: ['Events'],
  summary: 'Log an activity completion, update the streak and publish to EventBridge',
  security: secured,
  request: { body: { content: { 'application/json': { schema: createEventSchema } } } },
  responses: {
    201: json(LoggedEventSchema, 'Logged'),
    200: json(LoggedEventSchema, 'Duplicate clientEventId: original event returned'),
    400: e400,
    401: e401,
  },
});

registry.registerPath({
  method: 'get',
  path: '/events',
  tags: ['Events'],
  summary: 'List your own events',
  security: secured,
  request: { query: listEventsQuerySchema },
  responses: { 200: json(z.array(EventSchema), 'Events'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'delete',
  path: '/events/{id}',
  tags: ['Events'],
  summary: 'Delete your own event (streak is recalculated)',
  security: secured,
  request: { params: eventIdParamSchema },
  responses: { 204: { description: 'Deleted' }, 401: e401, 404: e404 },
});

registry.registerPath({
  method: 'get',
  path: '/streaks',
  tags: ['Streaks'],
  summary: 'Your streaks for all habits',
  security: secured,
  responses: { 200: json(z.array(StreakSchema), 'Streaks'), 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/streaks/{habitId}',
  tags: ['Streaks'],
  summary: 'Your streak for one habit',
  security: secured,
  request: { params: habitIdParamSchema },
  responses: { 200: json(StreakSchema, 'Streak'), 401: e401, 404: e404 },
});

export function buildOpenApiDocument() {
  return new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'TeamPulse Event Tracking Service', version: '1.0.0' },
    servers: [{ url: 'http://localhost:4004' }],
  });
}

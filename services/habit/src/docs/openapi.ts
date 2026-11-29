import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  CATEGORIES,
  createHabitSchema,
  FREQUENCIES,
  habitIdParamSchema,
  listHabitsQuerySchema,
  updateHabitSchema,
  VISIBILITIES,
} from '../modules/habits/habits.schema';

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

const HabitSchema = registry.register(
  'Habit',
  z.object({
    id: z.string().uuid(),
    ownerId: z.string().uuid(),
    teamId: z.string().uuid().nullable(),
    title: z.string(),
    description: z.string().nullable(),
    category: z.enum(CATEGORIES),
    visibility: z.enum(VISIBILITIES),
    frequency: z.enum(FREQUENCIES),
    targetValue: z.number().nullable(),
    unit: z.string().nullable(),
    daysOfWeek: z.array(z.number().int()),
    isArchived: z.boolean(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
  }),
);

const ErrorSchema = registry.register(
  'Error',
  z.object({ error: z.string(), details: z.unknown().optional() }),
);

const json = <T extends z.ZodTypeAny>(schema: T, description: string) => ({
  description,
  content: { 'application/json': { schema } },
});
const secured = [{ [bearerAuth.name]: [] }];
const e400 = json(ErrorSchema, 'Validation failed');
const e401 = json(ErrorSchema, 'Unauthorized');
const e403 = json(ErrorSchema, 'Forbidden');
const e404 = json(ErrorSchema, 'Habit not found');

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
  path: '/habits',
  tags: ['Habits'],
  summary: 'Create a habit (private or team-shared)',
  security: secured,
  request: { body: { content: { 'application/json': { schema: createHabitSchema } } } },
  responses: { 201: json(HabitSchema, 'Created'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/habits',
  tags: ['Habits'],
  summary: 'List your habits plus team-shared habits of your team',
  security: secured,
  request: { query: listHabitsQuerySchema },
  responses: { 200: json(z.array(HabitSchema), 'Habits'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/habits/{id}',
  tags: ['Habits'],
  summary: 'Get a habit (owner, or team members if team-shared)',
  security: secured,
  request: { params: habitIdParamSchema },
  responses: { 200: json(HabitSchema, 'Habit'), 401: e401, 404: e404 },
});

registry.registerPath({
  method: 'patch',
  path: '/habits/{id}',
  tags: ['Habits'],
  summary: 'Update a habit (owner only)',
  security: secured,
  request: {
    params: habitIdParamSchema,
    body: { content: { 'application/json': { schema: updateHabitSchema } } },
  },
  responses: { 200: json(HabitSchema, 'Updated'), 400: e400, 401: e401, 403: e403, 404: e404 },
});

registry.registerPath({
  method: 'delete',
  path: '/habits/{id}',
  tags: ['Habits'],
  summary: 'Archive a habit (owner only)',
  security: secured,
  request: { params: habitIdParamSchema },
  responses: { 204: { description: 'Archived' }, 401: e401, 403: e403, 404: e404 },
});

export function buildOpenApiDocument() {
  return new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'TeamPulse Habit Service', version: '1.0.0' },
    servers: [{ url: 'http://localhost:4002' }],
  });
}

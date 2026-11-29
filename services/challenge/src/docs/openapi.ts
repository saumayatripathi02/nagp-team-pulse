import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { awardBadgeSchema } from '../modules/badges/badges.schema';
import {
  ACTIVITY_TYPES,
  addScoreSchema,
  challengeIdParamSchema,
  createChallengeSchema,
  listChallengesQuerySchema,
  METRICS,
  SCOPES,
  STATUSES,
  updateChallengeSchema,
} from '../modules/challenges/challenges.schema';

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

const ChallengeSchema = registry.register(
  'Challenge',
  z.object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string().nullable(),
    activityType: z.enum(ACTIVITY_TYPES),
    metric: z.enum(METRICS),
    targetValue: z.number().nullable(),
    scope: z.enum(SCOPES),
    teamId: z.string().uuid().nullable(),
    startDate: z.string().date(),
    endDate: z.string().date(),
    status: z.enum(STATUSES),
    createdBy: z.string().uuid(),
    participantCount: z.number().int(),
    joined: z.boolean().describe('Whether the current user has joined'),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
  }),
);

const LeaderboardEntrySchema = registry.register(
  'LeaderboardEntry',
  z.object({
    rank: z.number().int(),
    userId: z.string().uuid(),
    displayName: z.string(),
    teamId: z.string().uuid().nullable(),
    score: z.number(),
  }),
);

const BadgeSchema = registry.register(
  'Badge',
  z.object({
    id: z.string().uuid(),
    code: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    ruleType: z.string(),
    ruleThreshold: z.number().int(),
  }),
);

const UserBadgeSchema = registry.register(
  'UserBadge',
  BadgeSchema.extend({ challengeId: z.string().uuid().nullable(), awardedAt: z.string().datetime() }),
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
const e404 = json(ErrorSchema, 'Not found');
const e409 = json(ErrorSchema, 'Conflict');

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
  path: '/challenges',
  tags: ['Challenges'],
  summary: 'Create a challenge (manager: own team only; admin: any, incl. company-wide)',
  security: secured,
  request: { body: { content: { 'application/json': { schema: createChallengeSchema } } } },
  responses: { 201: json(ChallengeSchema, 'Created'), 400: e400, 401: e401, 403: e403 },
});

registry.registerPath({
  method: 'get',
  path: '/challenges',
  tags: ['Challenges'],
  summary: 'List challenges visible to you (company-wide + your team)',
  security: secured,
  request: { query: listChallengesQuerySchema },
  responses: { 200: json(z.array(ChallengeSchema), 'Challenges'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/challenges/{id}',
  tags: ['Challenges'],
  summary: 'Get a challenge',
  security: secured,
  request: { params: challengeIdParamSchema },
  responses: { 200: json(ChallengeSchema, 'Challenge'), 401: e401, 404: e404 },
});

registry.registerPath({
  method: 'patch',
  path: '/challenges/{id}',
  tags: ['Challenges'],
  summary: 'Update or cancel a challenge (creator or admin)',
  security: secured,
  request: {
    params: challengeIdParamSchema,
    body: { content: { 'application/json': { schema: updateChallengeSchema } } },
  },
  responses: { 200: json(ChallengeSchema, 'Updated'), 400: e400, 401: e401, 403: e403, 404: e404 },
});

registry.registerPath({
  method: 'post',
  path: '/challenges/{id}/join',
  tags: ['Challenges'],
  summary: 'Join a challenge',
  security: secured,
  request: { params: challengeIdParamSchema },
  responses: { 201: json(ChallengeSchema, 'Joined'), 401: e401, 404: e404, 409: e409 },
});

registry.registerPath({
  method: 'delete',
  path: '/challenges/{id}/join',
  tags: ['Challenges'],
  summary: 'Leave a challenge',
  security: secured,
  request: { params: challengeIdParamSchema },
  responses: { 204: { description: 'Left' }, 401: e401, 404: e404, 409: e409 },
});

registry.registerPath({
  method: 'get',
  path: '/challenges/{id}/leaderboard',
  tags: ['Challenges'],
  summary: 'Challenge leaderboard (display name and score of participants)',
  security: secured,
  request: { params: challengeIdParamSchema },
  responses: { 200: json(z.array(LeaderboardEntrySchema), 'Leaderboard'), 401: e401, 404: e404 },
});

registry.registerPath({
  method: 'get',
  path: '/badges',
  tags: ['Badges'],
  summary: 'List all badge definitions',
  security: secured,
  responses: { 200: json(z.array(BadgeSchema), 'Badges'), 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/users/me/badges',
  tags: ['Badges'],
  summary: 'Badges earned by the current user',
  security: secured,
  responses: { 200: json(z.array(UserBadgeSchema), 'Earned badges'), 401: e401 },
});

registry.registerPath({
  method: 'post',
  path: '/internal/challenges/{id}/scores',
  tags: ['Internal'],
  summary: 'Add to a participant score (service-to-service)',
  security: internal,
  request: {
    params: challengeIdParamSchema,
    body: { content: { 'application/json': { schema: addScoreSchema } } },
  },
  responses: {
    200: json(z.object({ challengeId: z.string().uuid(), userId: z.string().uuid(), score: z.number() }), 'New score'),
    400: e400,
    401: e401,
    404: e404,
    409: e409,
  },
});

registry.registerPath({
  method: 'post',
  path: '/internal/badges/award',
  tags: ['Internal'],
  summary: 'Award a badge to a user, idempotent (service-to-service)',
  security: internal,
  request: { body: { content: { 'application/json': { schema: awardBadgeSchema } } } },
  responses: {
    200: json(z.object({ userId: z.string().uuid(), badgeCode: z.string(), awarded: z.boolean() }), 'Result'),
    400: e400,
    401: e401,
    404: e404,
  },
});

export function buildOpenApiDocument() {
  return new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'TeamPulse Challenge Service', version: '1.0.0' },
    servers: [{ url: 'http://localhost:4003' }],
  });
}

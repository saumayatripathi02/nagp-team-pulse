import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  createNotificationSchema,
  listNotificationsQuerySchema,
  NOTIFICATION_TYPES,
  notificationIdParamSchema,
  updatePreferencesSchema,
} from '../modules/notifications/notifications.schema';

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

const NotificationSchema = registry.register(
  'Notification',
  z.object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    type: z.enum(NOTIFICATION_TYPES),
    title: z.string(),
    message: z.string(),
    metadata: z.record(z.unknown()),
    isRead: z.boolean(),
    readAt: z.string().datetime().nullable(),
    createdAt: z.string().datetime(),
  }),
);

const PreferencesSchema = registry.register(
  'NotificationPreferences',
  z.object({
    userId: z.string().uuid(),
    remindersEnabled: z.boolean(),
    milestonesEnabled: z.boolean(),
    challengeUpdatesEnabled: z.boolean(),
    emailEnabled: z.boolean(),
    updatedAt: z.string().datetime().nullable(),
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
  method: 'get',
  path: '/notifications',
  tags: ['Notifications'],
  summary: 'List your notifications',
  security: secured,
  request: { query: listNotificationsQuerySchema },
  responses: { 200: json(z.array(NotificationSchema), 'Notifications'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'patch',
  path: '/notifications/{id}/read',
  tags: ['Notifications'],
  summary: 'Mark one notification as read',
  security: secured,
  request: { params: notificationIdParamSchema },
  responses: { 200: json(NotificationSchema, 'Marked read'), 401: e401, 404: e404 },
});

registry.registerPath({
  method: 'post',
  path: '/notifications/read-all',
  tags: ['Notifications'],
  summary: 'Mark all your notifications as read',
  security: secured,
  responses: { 200: json(z.object({ updated: z.number().int() }), 'Updated count'), 401: e401 },
});

registry.registerPath({
  method: 'get',
  path: '/notifications/preferences',
  tags: ['Preferences'],
  summary: 'Get your notification preferences',
  security: secured,
  responses: { 200: json(PreferencesSchema, 'Preferences'), 401: e401 },
});

registry.registerPath({
  method: 'patch',
  path: '/notifications/preferences',
  tags: ['Preferences'],
  summary: 'Update your notification preferences',
  security: secured,
  request: { body: { content: { 'application/json': { schema: updatePreferencesSchema } } } },
  responses: { 200: json(PreferencesSchema, 'Updated preferences'), 400: e400, 401: e401 },
});

registry.registerPath({
  method: 'post',
  path: '/internal/notifications',
  tags: ['Internal'],
  summary: 'Create a notification for a user, respecting preferences (service-to-service)',
  security: internal,
  request: { body: { content: { 'application/json': { schema: createNotificationSchema } } } },
  responses: {
    201: json(z.object({ delivered: z.literal(true), notification: NotificationSchema }), 'Delivered'),
    200: json(z.object({ delivered: z.literal(false), reason: z.string() }), 'Skipped by preference'),
    400: e400,
    401: e401,
  },
});

export function buildOpenApiDocument() {
  return new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'TeamPulse Notification Service', version: '1.0.0' },
    servers: [{ url: 'http://localhost:4006' }],
  });
}

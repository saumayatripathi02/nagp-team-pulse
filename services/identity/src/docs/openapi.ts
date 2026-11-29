import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { ROLES } from '../common/types';
import { loginSchema, registerSchema } from '../modules/auth/auth.schema';
import { createTeamSchema } from '../modules/teams/teams.schema';
import { updateRoleSchema, userIdParamSchema } from '../modules/users/users.schema';

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

// ---- Response schemas ----
const UserSchema = registry.register(
  'User',
  z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    fullName: z.string(),
    role: z.enum(ROLES),
    teamId: z.string().uuid().nullable(),
    isActive: z.boolean(),
    createdAt: z.string().datetime(),
  }),
);

const TeamSchema = registry.register(
  'Team',
  z.object({ id: z.string().uuid(), name: z.string(), createdAt: z.string().datetime() }),
);

const AuthResponseSchema = registry.register(
  'AuthResponse',
  z.object({ token: z.string().describe('JWT access token'), user: UserSchema }),
);

const ErrorSchema = registry.register(
  'Error',
  z.object({ error: z.string(), details: z.unknown().optional() }),
);

const json = <T extends z.ZodTypeAny>(schema: T, description: string) => ({
  description,
  content: { 'application/json': { schema } },
});
const errors = {
  400: json(ErrorSchema, 'Validation failed'),
  401: json(ErrorSchema, 'Unauthorized'),
  403: json(ErrorSchema, 'Forbidden'),
};
const secured = [{ [bearerAuth.name]: [] }];

// ---- Routes ----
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
  path: '/auth/register',
  tags: ['Auth'],
  summary: 'Register a new employee',
  request: { body: { content: { 'application/json': { schema: registerSchema } } } },
  responses: { 201: json(AuthResponseSchema, 'Registered'), 400: errors[400], 409: json(ErrorSchema, 'Email already registered') },
});

registry.registerPath({
  method: 'post',
  path: '/auth/login',
  tags: ['Auth'],
  summary: 'Login and receive a JWT',
  request: { body: { content: { 'application/json': { schema: loginSchema } } } },
  responses: { 200: json(AuthResponseSchema, 'Logged in'), 400: errors[400], 401: errors[401] },
});

registry.registerPath({
  method: 'get',
  path: '/users/me',
  tags: ['Users'],
  summary: 'Current user profile',
  security: secured,
  responses: { 200: json(UserSchema, 'Current user'), 401: errors[401] },
});

registry.registerPath({
  method: 'get',
  path: '/users',
  tags: ['Users'],
  summary: 'List all users (admin)',
  security: secured,
  responses: { 200: json(z.array(UserSchema), 'Users'), 401: errors[401], 403: errors[403] },
});

registry.registerPath({
  method: 'patch',
  path: '/users/{id}/role',
  tags: ['Users'],
  summary: 'Change a user role (admin)',
  security: secured,
  request: {
    params: userIdParamSchema,
    body: { content: { 'application/json': { schema: updateRoleSchema } } },
  },
  responses: {
    200: json(UserSchema, 'Updated user'),
    400: errors[400],
    401: errors[401],
    403: errors[403],
    404: json(ErrorSchema, 'User not found'),
  },
});

registry.registerPath({
  method: 'post',
  path: '/teams',
  tags: ['Teams'],
  summary: 'Create a team (admin)',
  security: secured,
  request: { body: { content: { 'application/json': { schema: createTeamSchema } } } },
  responses: {
    201: json(TeamSchema, 'Created'),
    400: errors[400],
    401: errors[401],
    403: errors[403],
    409: json(ErrorSchema, 'Team name already exists'),
  },
});

registry.registerPath({
  method: 'get',
  path: '/teams',
  tags: ['Teams'],
  summary: 'List teams (admin)',
  security: secured,
  responses: { 200: json(z.array(TeamSchema), 'Teams'), 401: errors[401], 403: errors[403] },
});

export function buildOpenApiDocument() {
  return new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: { title: 'TeamPulse Identity Service', version: '1.0.0' },
    servers: [{ url: 'http://localhost:4001' }],
  });
}

export function buildOpenApiDocument() {
  return {
    openapi: '3.0.3',
    info: { title: 'TeamPulse Recommendation Service', version: '1.0.0' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    },
    paths: {
      '/health': { get: { summary: 'Health check', responses: { '200': { description: 'OK' } } } },
      '/recommendations/me': {
        get: {
          summary: 'Get personalized best timings and wellness suggestions',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'tzOffset',
              in: 'query',
              schema: { type: 'integer', default: 0 },
              description: 'Client JS Date.getTimezoneOffset() in minutes',
            },
          ],
          responses: { '200': { description: 'Recommendation report' }, '401': { description: 'Unauthorized' } },
        },
      },
    },
  };
}

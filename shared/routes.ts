import { z } from 'zod';
import { insertIntersectionSchema, insertFieldLogSchema, intersections, fieldLogs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  intersections: {
    list: {
      method: 'GET' as const,
      path: '/api/intersections',
      responses: {
        200: z.array(z.custom<typeof intersections.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/intersections/:id',
      responses: {
        200: z.custom<typeof intersections.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/intersections/:id',
      input: insertIntersectionSchema.partial(),
      responses: {
        200: z.custom<typeof intersections.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs',
      input: z.object({
        intersectionId: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof fieldLogs.$inferSelect & { intersection?: typeof intersections.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs',
      input: insertFieldLogSchema,
      responses: {
        201: z.custom<typeof fieldLogs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/logs/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  ai: {
    diagnose: {
      method: 'POST' as const,
      path: '/api/ai/diagnose',
      input: z.object({
        errorCode: z.string(),
        context: z.string().optional(),
      }),
      responses: {
        200: z.object({
          steps: z.array(z.string()),
          advice: z.string(),
        }),
        500: errorSchemas.internal,
      },
    },
  },
  trends: {
    mostLogs: {
      method: 'GET' as const,
      path: '/api/trends/most-logs',
      responses: {
        200: z.object({
          intersectionName: z.string(),
          logCount: z.number(),
          intersectionId: z.number(),
        }).nullable(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

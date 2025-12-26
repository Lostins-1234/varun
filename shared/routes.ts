import { z } from 'zod';
import { insertRouteSchema, insertBankEntrySchema, insertPoolSchema, routes, complianceStatus, bankEntries, pools, poolMembers } from './schema';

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
  business: z.object({
    message: z.string(),
  }),
};

export const api = {
  routes: {
    list: {
      method: 'GET' as const,
      path: '/api/routes',
      input: z.object({
        vesselType: z.string().optional(),
        fuelType: z.string().optional(),
        year: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof routes.$inferSelect>()),
      },
    },
    setBaseline: {
      method: 'POST' as const,
      path: '/api/routes/:id/baseline',
      responses: {
        200: z.custom<typeof routes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    comparison: {
      method: 'GET' as const,
      path: '/api/routes/comparison',
      responses: {
        200: z.object({
          baseline: z.custom<typeof routes.$inferSelect>().nullable(),
          routes: z.array(z.custom<typeof routes.$inferSelect & { percentDiff: number; compliant: boolean }>()),
        }),
      },
    },
  },
  compliance: {
    cb: {
      method: 'GET' as const,
      path: '/api/compliance/cb',
      input: z.object({
        shipId: z.string(),
        year: z.coerce.number(),
      }),
      responses: {
        200: z.object({
          shipId: z.string(),
          year: z.number(),
          cb: z.number(),
          status: z.enum(['surplus', 'deficit']),
        }),
      },
    },
    adjustedCb: {
      method: 'GET' as const,
      path: '/api/compliance/adjusted-cb',
      input: z.object({
        shipId: z.string(),
        year: z.coerce.number(),
      }),
      responses: {
        200: z.object({
          shipId: z.string(),
          year: z.number(),
          adjustedCb: z.number(),
        }),
      },
    },
  },
  banking: {
    records: {
      method: 'GET' as const,
      path: '/api/banking/records',
      input: z.object({
        shipId: z.string().optional(),
        year: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof bankEntries.$inferSelect>()),
      },
    },
    bank: {
      method: 'POST' as const,
      path: '/api/banking/bank',
      input: z.object({
        shipId: z.string(),
        year: z.coerce.number(),
        amount: z.number(),
      }),
      responses: {
        201: z.custom<typeof bankEntries.$inferSelect>(),
        400: errorSchemas.business,
      },
    },
    apply: {
      method: 'POST' as const,
      path: '/api/banking/apply',
      input: z.object({
        shipId: z.string(),
        year: z.coerce.number(),
        amount: z.number(),
      }),
      responses: {
        200: z.object({
          applied: z.number(),
          remainingDeficit: z.number(),
        }),
        400: errorSchemas.business,
      },
    },
  },
  pools: {
    list: {
      method: 'GET' as const,
      path: '/api/pools',
      responses: {
        200: z.array(z.custom<typeof pools.$inferSelect & { members: typeof poolMembers.$inferSelect[] }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pools',
      input: z.object({
        year: z.coerce.number(),
        shipIds: z.array(z.string()),
      }),
      responses: {
        201: z.custom<typeof pools.$inferSelect & { members: typeof poolMembers.$inferSelect[] }>(),
        400: errorSchemas.business,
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


import { z } from 'zod';
import { insertUserSchema, insertMissionSchema, insertReviewSchema, insertPortfolioSchema, insertMessageSchema, insertReportSchema, users, missions, workerReviews, portfolioItems, messages, reports } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({
        username: z.string(), // Mapping email to username for passport
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  missions: {
    create: {
      method: 'POST' as const,
      path: '/api/missions',
      input: insertMissionSchema,
      responses: {
        201: z.custom<typeof missions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/missions',
      responses: {
        200: z.array(z.custom<typeof missions.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/missions/:id',
      responses: {
        200: z.custom<typeof missions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/missions/:id/status',
      input: z.object({ status: z.enum(["pending", "accepted", "approved", "in_progress", "completed"]) }),
      responses: {
        200: z.custom<typeof missions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    assign: {
        method: 'PATCH' as const,
        path: '/api/missions/:id/assign',
        input: z.object({ workerId: z.number() }),
        responses: {
            200: z.custom<typeof missions.$inferSelect>(),
            404: errorSchemas.notFound
        }
    }
  },
  worker: {
    portfolio: {
      create: {
        method: 'POST' as const,
        path: '/api/worker/portfolio',
        input: insertPortfolioSchema,
        responses: {
          201: z.custom<typeof portfolioItems.$inferSelect>(),
        },
      },
      list: {
        method: 'GET' as const,
        path: '/api/worker/:id/portfolio',
        responses: {
          200: z.array(z.custom<typeof portfolioItems.$inferSelect>()),
        },
      },
    },
    reviews: {
      create: {
        method: 'POST' as const,
        path: '/api/worker/:id/reviews',
        input: insertReviewSchema.omit({ workerId: true }),
        responses: {
          201: z.custom<typeof workerReviews.$inferSelect>(),
        },
      },
      list: {
        method: 'GET' as const,
        path: '/api/worker/:id/reviews',
        responses: {
          200: z.array(z.custom<typeof workerReviews.$inferSelect>()),
        },
      },
    },
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users', // For admin
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    toggleBan: {
        method: 'PATCH' as const,
        path: '/api/users/:id/ban',
        input: z.object({ isBanned: z.boolean() }),
        responses: {
            200: z.custom<typeof users.$inferSelect>()
        }
    }
  },
  reports: {
      create: {
          method: 'POST' as const,
          path: '/api/reports',
          input: insertReportSchema,
          responses: {
              201: z.custom<typeof reports.$inferSelect>()
          }
      },
      list: {
          method: 'GET' as const,
          path: '/api/reports',
          responses: {
              200: z.array(z.custom<typeof reports.$inferSelect>())
          }
      }
  },
  messages: {
      list: {
          method: 'GET' as const,
          path: '/api/messages/:userId',
          responses: {
              200: z.array(z.custom<typeof messages.$inferSelect>())
          }
      },
      send: {
          method: 'POST' as const,
          path: '/api/messages',
          input: insertMessageSchema,
          responses: {
              201: z.custom<typeof messages.$inferSelect>()
          }
      }
  }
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


import { z } from "zod";
import { insertUserSchema, insertMissionSchema, insertPortfolioSchema, insertReportSchema, insertMessageSchema, users, missions, workerPortfolios, reports, messages } from "./schema";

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
      method: "POST" as const,
      path: "/api/register",
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/login",
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/logout",
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/user",
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  users: {
    list: {
      method: "GET" as const,
      path: "/api/users",
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    update: { // For admin banning/suspending
      method: "PATCH" as const,
      path: "/api/users/:id",
      input: z.object({ isBanned: z.boolean().optional(), isSuspended: z.boolean().optional() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
      },
    },
  },
  missions: {
    create: {
      method: "POST" as const,
      path: "/api/missions",
      input: insertMissionSchema,
      responses: {
        201: z.custom<typeof missions.$inferSelect>(),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/missions",
      input: z.object({ city: z.string().optional(), pincode: z.string().optional(), role: z.enum(["company", "worker", "admin"]).optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof missions.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/missions/:id",
      responses: {
        200: z.custom<typeof missions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    updateStatus: {
      method: "PATCH" as const,
      path: "/api/missions/:id/status",
      input: z.object({ status: z.enum(["Pending", "Accepted", "Approved", "In Progress", "Completed", "Cancelled"]) }),
      responses: {
        200: z.custom<typeof missions.$inferSelect>(),
      },
    },
    assignWorker: {
      method: "PATCH" as const,
      path: "/api/missions/:id/assign",
      input: z.object({ workerId: z.number() }),
      responses: {
        200: z.custom<typeof missions.$inferSelect>(),
      },
    },
  },
  portfolio: {
    create: {
      method: "POST" as const,
      path: "/api/portfolio",
      input: insertPortfolioSchema,
      responses: {
        201: z.custom<typeof workerPortfolios.$inferSelect>(),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/portfolio/:workerId",
      responses: {
        200: z.array(z.custom<typeof workerPortfolios.$inferSelect>()),
      },
    },
  },
  reports: {
    create: {
      method: "POST" as const,
      path: "/api/reports",
      input: insertReportSchema,
      responses: {
        201: z.custom<typeof reports.$inferSelect>(),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/reports",
      responses: {
        200: z.array(z.custom<typeof reports.$inferSelect>()),
      },
    },
    resolve: {
      method: "PATCH" as const,
      path: "/api/reports/:id/resolve",
      input: z.object({ status: z.enum(["Resolved", "Dismissed"]) }),
      responses: {
        200: z.custom<typeof reports.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}

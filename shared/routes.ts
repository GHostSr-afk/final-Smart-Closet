import { z } from 'zod';
import { insertClothSchema, insertOutfitSchema, clothes, outfits } from './schema';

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
  clothes: {
    list: {
      method: 'GET' as const,
      path: '/api/clothes',
      input: z.object({
        category: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof clothes.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/clothes',
      input: insertClothSchema,
      responses: {
        201: z.custom<typeof clothes.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/clothes/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  outfits: {
    list: {
      method: 'GET' as const,
      path: '/api/outfits',
      responses: {
        200: z.array(z.custom<typeof outfits.$inferSelect & { items: (typeof clothes.$inferSelect)[] }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/outfits',
      input: z.object({
        clothIds: z.array(z.number()),
        name: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof outfits.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    suggest: {
      method: 'GET' as const,
      path: '/api/outfits/suggest',
      responses: {
        200: z.object({
          top: z.custom<typeof clothes.$inferSelect>().optional(),
          bottom: z.custom<typeof clothes.$inferSelect>().optional(),
          fullBody: z.custom<typeof clothes.$inferSelect>().optional(),
          shoes: z.custom<typeof clothes.$inferSelect>().optional(),
        }),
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

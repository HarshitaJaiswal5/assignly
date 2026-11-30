import { z } from 'zod';

export const updateProfileSchema = z.object({
  stream: z.string().trim().max(50).nullable(),
  campus: z.string().trim().max(100).nullable(),

  languages: z.array(
    z.string().trim().min(1).max(30)
  ).max(20),

  keywords: z.array(
    z.object({
      label: z.string().trim().min(1).max(24),
      tone: z.enum([
        'orange',
        'amber',
        'green',
        'purple',
        'blue',
        'pink',
      ]),
    })
  ).max(12),
});

export type UpdateProfileInput = z.infer<
  typeof updateProfileSchema
>;
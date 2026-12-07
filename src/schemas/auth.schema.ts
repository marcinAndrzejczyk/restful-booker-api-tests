import { z } from 'zod';

export const authTokenSchema = z.object({
  token: z.string().min(1),
});

export const authErrorSchema = z.object({
  reason: z.string(),
});

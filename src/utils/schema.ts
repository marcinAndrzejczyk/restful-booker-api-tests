import type { z } from 'zod';

export function expectMatchesSchema<T extends z.ZodType>(data: unknown, schema: T): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Schema mismatch:\n${JSON.stringify(result.error.issues, null, 2)}`);
  }
  return result.data;
}

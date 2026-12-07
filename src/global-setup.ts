import { request } from '@playwright/test';
import { env } from './utils/env';

export default async function globalSetup() {
  const ctx = await request.newContext({ baseURL: env.baseUrl });

  try {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await ctx.get('/ping', { timeout: 20_000 });
        if (res.ok()) return;
        console.warn(`[global-setup] /ping returned ${res.status()}, attempt ${attempt}`);
      } catch (err) {
        console.warn(`[global-setup] /ping failed, attempt ${attempt}: ${String(err)}`);
      }
    }
    throw new Error(`API at ${env.baseUrl} is not responding. Aborting test run.`);
  } finally {
    await ctx.dispose();
  }
}

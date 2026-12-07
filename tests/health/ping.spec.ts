import { test, expect } from '../../src/fixtures';

test('healthcheck responds with 201', { tag: '@smoke' }, async ({ request }) => {
  const res = await request.get('/ping');

  expect(res.status()).toBe(201);
});

test('healthcheck answers in under 3s', { tag: '@smoke' }, async ({ request }) => {
  const start = Date.now();
  await request.get('/ping');
  const elapsed = Date.now() - start;

  expect(elapsed).toBeLessThan(3000);
});

import { test, expect } from '../../src/fixtures';
import { bugAnnotation, KNOWN_BUGS } from '../../src/data/known-bugs';
import { authErrorSchema, authTokenSchema } from '../../src/schemas/auth.schema';
import { env } from '../../src/utils/env';
import { expectMatchesSchema } from '../../src/utils/schema';

test.describe('POST /auth', () => {
  test(
    'valid credentials give a token',
    { tag: ['@smoke', '@regression'] },
    async ({ authClient }) => {
      const res = await authClient.createToken({ username: env.username, password: env.password });

      expect(res.status()).toBe(200);
      expectMatchesSchema(await res.json(), authTokenSchema);
    },
  );

  const invalidCredentials = [
    { name: 'wrong password', body: { username: env.username, password: 'wrong-password' } },
    { name: 'wrong username', body: { username: 'not-admin', password: env.password } },
    { name: 'empty strings', body: { username: '', password: '' } },
    { name: 'missing password', body: { username: env.username } },
    { name: 'missing username', body: { password: env.password } },
    { name: 'empty body', body: {} },
  ];

  for (const { name, body } of invalidCredentials) {
    test(`no token for ${name}`, { tag: ['@negative', '@regression'] }, async ({ authClient }) => {
      const res = await authClient.createToken(body);
      const json = await res.json();

      expectMatchesSchema(json, authErrorSchema);
      expect(json.reason).toBe('Bad credentials');
      expect(json).not.toHaveProperty('token');
    });
  }

  test(
    'wrong credentials should return 401',
    {
      tag: ['@negative', '@known-bug'],
      annotation: bugAnnotation(KNOWN_BUGS.authWrongCredentialsStatus),
    },
    async ({ authClient }) => {
      test.fail(true, 'API returns 200 OK with { reason: "Bad credentials" }');
      const res = await authClient.createToken({ username: env.username, password: 'nope' });

      expect(res.status()).toBe(401);
    },
  );
});

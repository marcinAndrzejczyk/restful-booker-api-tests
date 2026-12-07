import { test, expect } from '../../src/fixtures';
import { authTokenSchema } from '../../src/schemas/auth.schema';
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
});

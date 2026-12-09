import { test, expect } from '../../src/fixtures';
import { writeOperations } from '../../src/data/write-operations';
import { basicAuthHeader } from '../../src/utils/auth';
import { env } from '../../src/utils/env';

const invalidAuth = [
  { name: 'no token', token: undefined, headers: undefined },
  { name: 'invalid token', token: 'invalid-token', headers: undefined },
  {
    name: 'wrong basic auth password',
    token: undefined,
    headers: basicAuthHeader(env.username, 'wrong-password'),
  },
];

test.describe('authorization on write operations', () => {
  for (const operation of writeOperations) {
    for (const auth of invalidAuth) {
      test(
        `${operation.name} with ${auth.name} returns 403 and keeps the booking`,
        { tag: ['@negative', '@regression'] },
        async ({ bookingClient, createdBooking }) => {
          const client = bookingClient.withToken(auth.token);

          const res = await operation.send(client, createdBooking.id, auth.headers);

          expect(res.status()).toBe(403);
          const current = await bookingClient.getById(createdBooking.id);
          expect(current.status()).toBe(200);
          expect(await current.json()).toEqual(createdBooking.data);
        },
      );
    }
  }
});

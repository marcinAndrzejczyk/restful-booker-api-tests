import type { APIResponse } from '@playwright/test';
import { test, expect } from '../../src/fixtures';
import type { BookingClient } from '../../src/clients/booking.client';
import { buildBooking } from '../../src/data/booking.factory';
import { basicAuthHeader } from '../../src/utils/auth';
import { env } from '../../src/utils/env';

type WriteOperation = {
  name: string;
  send: (
    client: BookingClient,
    id: number,
    headers?: Record<string, string>,
  ) => Promise<APIResponse>;
};

const operations: WriteOperation[] = [
  { name: 'PUT', send: (client, id, headers) => client.update(id, buildBooking(), headers) },
  {
    name: 'PATCH',
    send: (client, id, headers) => client.partialUpdate(id, { firstname: 'Intruder' }, headers),
  },
  { name: 'DELETE', send: (client, id, headers) => client.delete(id, headers) },
];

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
  for (const operation of operations) {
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

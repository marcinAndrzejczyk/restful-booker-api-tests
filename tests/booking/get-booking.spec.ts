import { test, expect } from '../../src/fixtures';
import { bookingSchema } from '../../src/schemas/booking.schema';
import { expectMatchesSchema } from '../../src/utils/schema';

test.describe('GET /booking/:id', () => {
  test(
    'returns booking that was just created',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient, createdBooking }) => {
      const res = await bookingClient.getById(createdBooking.id);

      expect(res.status()).toBe(200);
      const body = await res.json();
      expectMatchesSchema(body, bookingSchema);
      expect(body).toEqual(createdBooking.data);
    },
  );

  test(
    'responds with JSON content-type',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const res = await bookingClient.getById(createdBooking.id);

      expect(res.headers()['content-type']).toContain('application/json');
    },
  );

  for (const id of [0, 999_999_999]) {
    test(`404 for booking id ${id}`, { tag: '@negative' }, async ({ bookingClient }) => {
      const res = await bookingClient.getById(id);

      expect(res.status()).toBe(404);
    });
  }

  test(
    '418 when Accept header is not supported',
    { tag: '@negative' },
    async ({ bookingClient, createdBooking }) => {
      const res = await bookingClient.getById(createdBooking.id, { Accept: 'text/plain' });

      expect(res.status()).toBe(418);
    },
  );
});

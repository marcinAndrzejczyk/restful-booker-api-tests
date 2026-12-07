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
});

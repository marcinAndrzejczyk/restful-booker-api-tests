import { test, expect } from '../../src/fixtures';
import { buildBooking } from '../../src/data/booking.factory';
import { bookingSchema } from '../../src/schemas/booking.schema';
import { basicAuthHeader } from '../../src/utils/auth';
import { expectMatchesSchema } from '../../src/utils/schema';

test.describe('PUT /booking/:id', () => {
  test(
    'updates booking with token cookie',
    { tag: ['@smoke', '@regression'] },
    async ({ authorizedBookingClient, createdBooking }) => {
      const newData = buildBooking();

      const res = await authorizedBookingClient.update(createdBooking.id, newData);

      expect(res.status()).toBe(200);
      const body = await res.json();
      expectMatchesSchema(body, bookingSchema);
      expect(body).toEqual(newData);
    },
  );

  test(
    'works with basic auth instead of token',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const newData = buildBooking();

      const res = await bookingClient.update(createdBooking.id, newData, basicAuthHeader());

      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(newData);
    },
  );

  test(
    'changes are persisted',
    { tag: '@regression' },
    async ({ authorizedBookingClient, bookingClient, createdBooking }) => {
      const newData = buildBooking();
      const updateRes = await authorizedBookingClient.update(createdBooking.id, newData);
      expect(updateRes.status()).toBe(200);

      const res = await bookingClient.getById(createdBooking.id);

      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(newData);
    },
  );
});

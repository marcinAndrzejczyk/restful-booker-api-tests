import { test, expect } from '../../src/fixtures';
import { basicAuthHeader } from '../../src/utils/auth';

test.describe('DELETE /booking/:id', () => {
  test(
    'deleted booking is gone',
    { tag: ['@smoke', '@regression'] },
    async ({ authorizedBookingClient, bookingClient, createdBooking }) => {
      const res = await authorizedBookingClient.delete(createdBooking.id);
      expect(res.ok()).toBeTruthy();

      const afterDelete = await bookingClient.getById(createdBooking.id);
      expect(afterDelete.status()).toBe(404);
    },
  );

  test(
    'can delete using basic auth',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const res = await bookingClient.delete(createdBooking.id, basicAuthHeader());
      expect(res.ok()).toBeTruthy();

      const afterDelete = await bookingClient.getById(createdBooking.id);
      expect(afterDelete.status()).toBe(404);
    },
  );
});

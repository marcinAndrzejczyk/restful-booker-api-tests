import { test, expect } from '../../src/fixtures';
import { bugAnnotation, KNOWN_BUGS } from '../../src/data/known-bugs';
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

  test(
    'returns 200 or 204 on success',
    {
      tag: ['@regression', '@known-bug'],
      annotation: bugAnnotation(KNOWN_BUGS.deleteStatusCode),
    },
    async ({ authorizedBookingClient, createdBooking }) => {
      test.fail(true, 'API returns 201 Created');
      const res = await authorizedBookingClient.delete(createdBooking.id);

      expect([200, 204]).toContain(res.status());
    },
  );
});

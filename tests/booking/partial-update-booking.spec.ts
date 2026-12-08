import { test, expect } from '../../src/fixtures';
import type { Booking } from '../../src/schemas/booking.schema';

test.describe('PATCH /booking/:id', () => {
  const changes: { name: string; patch: (current: Booking) => Partial<Booking> }[] = [
    { name: 'firstname', patch: () => ({ firstname: 'Patched' }) },
    { name: 'totalprice', patch: (current) => ({ totalprice: current.totalprice + 1 }) },
    { name: 'depositpaid', patch: (current) => ({ depositpaid: !current.depositpaid }) },
    {
      name: 'bookingdates',
      patch: () => ({ bookingdates: { checkin: '2027-08-01', checkout: '2027-08-05' } }),
    },
  ];

  for (const { name, patch } of changes) {
    test(
      `updates only ${name}, rest stays the same`,
      { tag: '@regression' },
      async ({ authorizedBookingClient, createdBooking }) => {
        const changed = patch(createdBooking.data);

        const res = await authorizedBookingClient.partialUpdate(createdBooking.id, changed);

        expect(res.status()).toBe(200);
        expect(await res.json()).toEqual({ ...createdBooking.data, ...changed });
      },
    );
  }
});

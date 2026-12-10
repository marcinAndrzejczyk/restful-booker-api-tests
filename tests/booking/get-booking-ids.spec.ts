import { test, expect } from '../../src/fixtures';
import { addDays, buildBooking, uniqueLastname } from '../../src/data/booking.factory';
import { bookingIdListSchema } from '../../src/schemas/booking.schema';
import { expectMatchesSchema } from '../../src/utils/schema';

test.describe('GET /booking', () => {
  test('returns a list of ids', { tag: ['@smoke', '@regression'] }, async ({ bookingClient }) => {
    const res = await bookingClient.getIds();

    expect(res.status()).toBe(200);
    const body = await res.json();
    expectMatchesSchema(body, bookingIdListSchema);
    expect(body.length).toBeGreaterThan(0);
  });

  test(
    'can filter by firstname + lastname',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const { firstname, lastname } = createdBooking.data;

      const res = await bookingClient.getIds({ firstname, lastname });

      expect(res.status()).toBe(200);
      expect(await res.json()).toContainEqual({ bookingid: createdBooking.id });
    },
  );

  test(
    'can filter by firstname only',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const res = await bookingClient.getIds({ firstname: createdBooking.data.firstname });

      expect(await res.json()).toContainEqual({ bookingid: createdBooking.id });
    },
  );

  test(
    'returns only bookings matching the shared lastname',
    { tag: '@regression' },
    async ({ authorizedBookingClient, bookingClient, cleanup }) => {
      const lastname = uniqueLastname();
      const ids: number[] = [];
      for (let i = 0; i < 2; i++) {
        const res = await authorizedBookingClient.create(buildBooking({ lastname }));
        const { bookingid } = await res.json();
        cleanup.track(bookingid);
        ids.push(bookingid);
      }

      const res = await bookingClient.getIds({ lastname });
      const found = (await res.json()).map((b: { bookingid: number }) => b.bookingid);

      expect(found).toHaveLength(2);
      expect(found).toEqual(expect.arrayContaining(ids));
    },
  );

  test(
    'checkin filter includes booking that starts after the given date',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const { firstname, lastname, bookingdates } = createdBooking.data;

      const res = await bookingClient.getIds({
        firstname,
        lastname,
        checkin: addDays(bookingdates.checkin, -1),
      });

      expect(await res.json()).toContainEqual({ bookingid: createdBooking.id });
    },
  );

  test(
    'unknown name gives an empty list, not 404',
    { tag: '@negative' },
    async ({ bookingClient }) => {
      const res = await bookingClient.getIds({ firstname: `NoSuchGuest${Date.now()}` });

      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual([]);
    },
  );
});

import { test, expect } from '../../src/fixtures';
import { addDays, buildBooking } from '../../src/data/booking.factory';
import { createBookingResponseSchema, type Booking } from '../../src/schemas/booking.schema';
import { expectMatchesSchema } from '../../src/utils/schema';

test.describe('POST /booking - happy path', () => {
  test(
    'creates a booking and echoes it back',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient, cleanup }) => {
      const payload = buildBooking();

      const res = await bookingClient.create(payload);

      expect(res.status()).toBe(200);
      const body = await res.json();
      cleanup.track(body.bookingid);
      expectMatchesSchema(body, createBookingResponseSchema);
      expect(body.booking).toEqual(payload);
    },
  );

  test(
    'additionalneeds is optional',
    { tag: '@regression' },
    async ({ bookingClient, cleanup }) => {
      const payload = buildBooking();
      delete payload.additionalneeds;

      const res = await bookingClient.create(payload);

      expect(res.status()).toBe(200);
      const body = await res.json();
      cleanup.track(body.bookingid);
      expect(body.booking).not.toHaveProperty('additionalneeds');
    },
  );

  test(
    'new booking can be read with GET',
    { tag: '@regression' },
    async ({ bookingClient, cleanup }) => {
      const payload = buildBooking();
      const { bookingid } = await (await bookingClient.create(payload)).json();
      cleanup.track(bookingid);

      const res = await bookingClient.getById(bookingid);

      expect(await res.json()).toEqual(payload);
    },
  );
});

test.describe('POST /booking - boundary values', () => {
  const checkin = '2027-03-10';
  const cases: { name: string; overrides: Partial<Booking> }[] = [
    { name: 'price 0', overrides: { totalprice: 0 } },
    { name: 'very high price', overrides: { totalprice: 2_147_483_647 } },
    { name: 'deposit not paid', overrides: { depositpaid: false } },
    {
      name: 'one night stay',
      overrides: { bookingdates: { checkin, checkout: addDays(checkin, 1) } },
    },
    {
      name: 'polish characters in name',
      overrides: { firstname: 'Łucja', lastname: 'Żółćkiewicz' },
    },
    { name: '255 char firstname', overrides: { firstname: 'a'.repeat(255) } },
  ];

  for (const { name, overrides } of cases) {
    test(`accepts ${name}`, { tag: '@regression' }, async ({ bookingClient, cleanup }) => {
      const payload = buildBooking(overrides);

      const res = await bookingClient.create(payload);

      expect(res.status()).toBe(200);
      const body = await res.json();
      cleanup.track(body.bookingid);
      expect(body.booking).toEqual(payload);
    });
  }
});

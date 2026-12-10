import { test, expect } from '../../src/fixtures';
import { addDays, buildBooking } from '../../src/data/booking.factory';
import { bugAnnotation, KNOWN_BUGS } from '../../src/data/known-bugs';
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

test.describe('POST /booking - invalid payload', () => {
  const requiredFields = [
    'firstname',
    'lastname',
    'totalprice',
    'depositpaid',
    'bookingdates',
  ] as const;

  for (const field of requiredFields) {
    test(
      `400 when ${field} is missing`,
      {
        tag: ['@negative', '@known-bug'],
        annotation: bugAnnotation(KNOWN_BUGS.createInvalidPayload),
      },
      async ({ bookingClient, cleanup }) => {
        test.fail(true, 'API does not validate the payload and does not return 400');
        const payload: Partial<Booking> = buildBooking();
        delete payload[field];

        const res = await bookingClient.create(payload);
        await cleanup.trackIfCreated(res);

        expect(res.status()).toBe(400);
      },
    );
  }

  const wrongTypes = [
    { field: 'totalprice', value: 'one hundred' },
    { field: 'depositpaid', value: 'yes' },
    { field: 'bookingdates', value: 'next week' },
  ];

  for (const { field, value } of wrongTypes) {
    test(
      `400 when ${field} has wrong type`,
      {
        tag: ['@negative', '@known-bug'],
        annotation: bugAnnotation(KNOWN_BUGS.createInvalidPayload),
      },
      async ({ bookingClient, cleanup }) => {
        test.fail(true, 'API does not validate the payload and does not return 400');
        const res = await bookingClient.create({ ...buildBooking(), [field]: value });
        await cleanup.trackIfCreated(res);

        expect(res.status()).toBe(400);
      },
    );
  }

  test(
    '400 for empty body',
    {
      tag: ['@negative', '@known-bug'],
      annotation: bugAnnotation(KNOWN_BUGS.createInvalidPayload),
    },
    async ({ bookingClient, cleanup }) => {
      test.fail(true, 'API does not validate the payload and does not return 400');
      const res = await bookingClient.create({});
      await cleanup.trackIfCreated(res);

      expect(res.status()).toBe(400);
    },
  );
});

test.describe('POST /booking - business rules', () => {
  const invalidBookings: { name: string; overrides: Partial<Booking> }[] = [
    { name: 'negative price', overrides: { totalprice: -100 } },
    {
      name: 'checkout before checkin',
      overrides: { bookingdates: { checkin: '2027-05-10', checkout: '2027-05-01' } },
    },
  ];

  for (const { name, overrides } of invalidBookings) {
    test(
      `rejects ${name}`,
      {
        tag: ['@negative', '@known-bug'],
        annotation: bugAnnotation(KNOWN_BUGS.noBusinessValidation),
      },
      async ({ bookingClient, cleanup }) => {
        test.fail(true, 'API accepts the booking with 200 OK');
        const res = await bookingClient.create(buildBooking(overrides));
        await cleanup.trackIfCreated(res);

        expect(res.status()).toBe(400);
      },
    );
  }
});

import { test, expect } from '../../src/fixtures';
import { buildBooking } from '../../src/data/booking.factory';
import { env } from '../../src/utils/env';

test(
  'full booking lifecycle: create -> read -> update -> patch -> delete',
  { tag: ['@smoke', '@regression'] },
  async ({ authorizedBookingClient, bookingClient, cleanup }) => {
    const original = buildBooking();
    const updated = buildBooking();
    let bookingId = 0;

    await test.step('create', async () => {
      const res = await bookingClient.create(original);
      expect(res.status()).toBe(200);
      bookingId = (await res.json()).bookingid;
      cleanup.track(bookingId);
    });

    await test.step('read', async () => {
      const res = await bookingClient.getById(bookingId);
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(original);
    });

    await test.step('full update', async () => {
      const res = await authorizedBookingClient.update(bookingId, updated);
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(updated);
    });

    await test.step('partial update', async () => {
      const res = await authorizedBookingClient.partialUpdate(bookingId, {
        additionalneeds: 'Dinner',
      });
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ ...updated, additionalneeds: 'Dinner' });
    });

    await test.step('delete', async () => {
      const res = await authorizedBookingClient.delete(bookingId);
      expect(res.ok()).toBeTruthy();
      expect((await bookingClient.getById(bookingId)).status()).toBe(404);
    });
  },
);

test(
  'token from /auth works for write operations',
  { tag: '@regression' },
  async ({ authClient, bookingClient, createdBooking }) => {
    const token = await authClient.getToken({ username: env.username, password: env.password });
    const client = bookingClient.withToken(token);

    const patchRes = await client.partialUpdate(createdBooking.id, { lastname: 'ViaFreshToken' });
    expect(patchRes.status()).toBe(200);

    const deleteRes = await client.delete(createdBooking.id);
    expect(deleteRes.ok()).toBeTruthy();
  },
);

import { test as base, expect, type APIResponse } from '@playwright/test';
import { AuthClient } from '../clients/auth.client';
import { BookingClient } from '../clients/booking.client';
import { buildBooking } from '../data/booking.factory';
import type { Booking } from '../schemas/booking.schema';
import { env } from '../utils/env';

type Cleanup = {
  track: (bookingId: number) => void;
  trackIfCreated: (res: APIResponse) => Promise<void>;
};

type TestFixtures = {
  authClient: AuthClient;
  bookingClient: BookingClient;
  authorizedBookingClient: BookingClient;
  cleanup: Cleanup;
  createdBooking: { id: number; data: Booking };
};

type WorkerFixtures = {
  authToken: string;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  authToken: [
    async ({ playwright }, use) => {
      const ctx = await playwright.request.newContext({ baseURL: env.baseUrl });
      const token = await new AuthClient(ctx).getToken({
        username: env.username,
        password: env.password,
      });
      await ctx.dispose();
      await use(token);
    },
    { scope: 'worker' },
  ],

  authClient: async ({ request }, use) => {
    await use(new AuthClient(request));
  },

  bookingClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  authorizedBookingClient: async ({ request, authToken }, use) => {
    await use(new BookingClient(request, authToken));
  },

  cleanup: async ({ authorizedBookingClient }, use) => {
    const ids: number[] = [];

    await use({
      track: (id) => {
        ids.push(id);
      },
      trackIfCreated: async (res) => {
        if (!res.ok()) return;
        const body = await res.json().catch(() => null);
        if (body?.bookingid) ids.push(body.bookingid);
      },
    });

    for (const id of ids) {
      await authorizedBookingClient.delete(id);
    }
  },

  createdBooking: async ({ authorizedBookingClient, cleanup }, use) => {
    const data = buildBooking();
    const res = await authorizedBookingClient.create(data);
    expect(res.status(), 'setup: could not create booking').toBe(200);
    const body = await res.json();
    cleanup.track(body.bookingid);

    await use({ id: body.bookingid, data });
  },
});

export { expect };

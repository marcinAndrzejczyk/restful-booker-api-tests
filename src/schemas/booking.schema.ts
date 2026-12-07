import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD');

export const bookingDatesSchema = z.strictObject({
  checkin: isoDate,
  checkout: isoDate,
});

export const bookingSchema = z.strictObject({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number(),
  depositpaid: z.boolean(),
  bookingdates: bookingDatesSchema,
  additionalneeds: z.string().optional(),
});

export const createBookingResponseSchema = z.strictObject({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});

export const bookingIdListSchema = z.array(
  z.object({
    bookingid: z.number().int().positive(),
  }),
);

export type Booking = z.infer<typeof bookingSchema>;
export type BookingDates = z.infer<typeof bookingDatesSchema>;
export type CreateBookingResponse = z.infer<typeof createBookingResponseSchema>;

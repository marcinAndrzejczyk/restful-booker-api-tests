import { faker } from '@faker-js/faker';
import type { Booking } from '../schemas/booking.schema';

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

export function uniqueLastname(): string {
  return `${faker.person.lastName()}-${faker.string.alphanumeric(6)}`;
}

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const checkin = toIsoDate(faker.date.soon({ days: 60 }));
  const checkout = addDays(checkin, faker.number.int({ min: 1, max: 14 }));

  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 2000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: { checkin, checkout },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Parking']),
    ...overrides,
  };
}

import type { APIResponse } from '@playwright/test';
import type { BookingClient } from '../clients/booking.client';
import { buildBooking } from './booking.factory';

export type WriteOperation = {
  name: string;
  send: (
    client: BookingClient,
    id: number,
    headers?: Record<string, string>,
  ) => Promise<APIResponse>;
};

export const writeOperations: WriteOperation[] = [
  { name: 'PUT', send: (client, id, headers) => client.update(id, buildBooking(), headers) },
  {
    name: 'PATCH',
    send: (client, id, headers) => client.partialUpdate(id, { firstname: 'Intruder' }, headers),
  },
  { name: 'DELETE', send: (client, id, headers) => client.delete(id, headers) },
];

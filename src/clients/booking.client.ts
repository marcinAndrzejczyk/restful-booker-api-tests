import type { APIRequestContext, APIResponse } from '@playwright/test';

export type BookingFilters = {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
};

type Headers = Record<string, string>;

export class BookingClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
  ) {}

  withToken(token?: string): BookingClient {
    return new BookingClient(this.request, token);
  }

  getIds(filters: BookingFilters = {}): Promise<APIResponse> {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== undefined),
    ) as Record<string, string>;

    return this.request.get('/booking', { params });
  }

  getById(id: number | string, headers?: Headers): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers });
  }

  create(data: object, headers?: Headers): Promise<APIResponse> {
    return this.request.post('/booking', { data, headers });
  }

  update(id: number | string, data: object, headers?: Headers): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data, headers: this.authHeaders(headers) });
  }

  partialUpdate(id: number | string, data: object, headers?: Headers): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data, headers: this.authHeaders(headers) });
  }

  delete(id: number | string, headers?: Headers): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeaders(headers) });
  }

  private authHeaders(extra: Headers = {}): Headers {
    const auth: Headers = this.token ? { Cookie: `token=${this.token}` } : {};
    return { ...auth, ...extra };
  }
}

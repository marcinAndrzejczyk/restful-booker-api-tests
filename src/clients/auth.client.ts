import type { APIRequestContext, APIResponse } from '@playwright/test';

export type Credentials = {
  username: string;
  password: string;
};

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  createToken(credentials: Partial<Credentials>): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }

  async getToken(credentials: Credentials): Promise<string> {
    const res = await this.createToken(credentials);
    const body = await res.json();

    if (!body.token) {
      throw new Error(`Could not get auth token, response: ${JSON.stringify(body)}`);
    }
    return body.token;
  }
}

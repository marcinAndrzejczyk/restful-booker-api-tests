import { env } from './env';

export function basicAuthHeader(username = env.username, password = env.password) {
  const encoded = Buffer.from(`${username}:${password}`).toString('base64');
  return { Authorization: `Basic ${encoded}` };
}

import dotenv from 'dotenv';

dotenv.config({ quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env variable ${name} - did you copy .env.example to .env?`);
  }
  return value;
}

export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://restful-booker.herokuapp.com',
  username: required('API_USERNAME'),
  password: required('API_PASSWORD'),
};

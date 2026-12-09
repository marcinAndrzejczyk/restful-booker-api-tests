import { test, expect } from '../../src/fixtures';
import { bugAnnotation, KNOWN_BUGS } from '../../src/data/known-bugs';
import { writeOperations } from '../../src/data/write-operations';

const MISSING_ID = 999_999_999;

test.describe('write operations on a missing booking', () => {
  for (const operation of writeOperations) {
    test(
      `${operation.name} returns 404`,
      {
        tag: ['@negative', '@known-bug'],
        annotation: bugAnnotation(KNOWN_BUGS.writeOnMissingBooking),
      },
      async ({ authorizedBookingClient }) => {
        test.fail(true, 'API returns 405 Method Not Allowed');

        const res = await operation.send(authorizedBookingClient, MISSING_ID);

        expect(res.status()).toBe(404);
      },
    );
  }
});

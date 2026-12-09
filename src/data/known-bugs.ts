const ISSUES = 'https://github.com/marcinAndrzejczyk/restful-booker-api-tests/issues';

export const KNOWN_BUGS = {
  authWrongCredentialsStatus: `${ISSUES}/1`,
  createInvalidPayload: `${ISSUES}/2`,
  deleteStatusCode: `${ISSUES}/3`,
  writeOnMissingBooking: `${ISSUES}/4`,
  noBusinessValidation: `${ISSUES}/5`,
};

export function bugAnnotation(issueUrl: string) {
  return { type: 'issue', description: issueUrl };
}

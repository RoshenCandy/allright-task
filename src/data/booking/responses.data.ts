/** Restful Booker plain-text response bodies. */
export enum BookingResponse {
  CREATED = 'Created',
  NOT_FOUND = 'Not Found',
  FORBIDDEN = 'Forbidden',
  BAD_CREDENTIALS = 'Bad credentials',
  METHOD_NOT_ALLOWED = 'Method Not Allowed',
  INTERNAL_SERVER_ERROR = 'Internal Server Error',
}

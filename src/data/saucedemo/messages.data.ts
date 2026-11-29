/** Expected error banner substrings (login + checkout validation). */
export enum SauceError {
  LOCKED_OUT = 'Sorry, this user has been locked out',
  INVALID_CREDENTIALS = 'Username and password do not match any user in this service',
  USERNAME_REQUIRED = 'Username is required',
  FIRST_NAME_REQUIRED = 'First Name is required',
  POSTAL_CODE_REQUIRED = 'Postal Code is required',
}

/** Success / informational UI copy. */
export enum SauceMessage {
  ORDER_COMPLETE = 'Thank you for your order!',
}

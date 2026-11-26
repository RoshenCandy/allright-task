/** SauceDemo usernames only — passwords live in {@link SaucePassword}. */
export enum SauceUser {
  STANDARD = 'standard_user',
  LOCKED_OUT = 'locked_out_user',
  INVALID = 'invalid_user',
}

/** SauceDemo passwords (valid demo secret and negative cases). */
export enum SaucePassword {
  VALID = 'secret_sauce',
  INVALID = 'wrong_password',
  EMPTY = '',
}

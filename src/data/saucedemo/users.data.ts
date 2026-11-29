export type SauceCredentials = {
  login: string;
  password: string;
};

/** SauceDemo user credentials (login + password together). */
export const SauceUser: {
  standard: SauceCredentials;
  lockedOut: SauceCredentials;
  /** Negative case: valid login with wrong password. */
  invalidPassword: SauceCredentials;
} = {
  standard: {
    login: 'standard_user',
    password: 'secret_sauce',
  },
  lockedOut: {
    login: 'locked_out_user',
    password: 'secret_sauce',
  },
  invalidPassword: {
    login: 'standard_user',
    password: 'wrong_password',
  },
};

import { BOOKING_CREDENTIALS } from '../data/booking';
import { SaucePassword, SauceUser } from '../data/saucedemo';

/**
 * Resolves sandbox credentials from environment with public demo defaults.
 */
export function getEnv() {
  return {
    sauceUsername: process.env.SAUCE_USERNAME ?? SauceUser.STANDARD,
    saucePassword: process.env.SAUCE_PASSWORD ?? SaucePassword.VALID,
    apiUsername: process.env.API_USERNAME ?? BOOKING_CREDENTIALS.USERNAME,
    apiPassword: process.env.API_PASSWORD ?? BOOKING_CREDENTIALS.PASSWORD,
  } as const;
}

import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import { BookingCredentials } from './src/data/booking';
import { SaucePassword, SauceUser } from './src/data/saucedemo';
import { SAUCEDEMO_AUTH_STATE } from './src/helpers/paths';

dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * Public SauceDemo / Restful Booker sandbox credentials used when .env is absent.
 */
process.env.SAUCE_USERNAME ??= SauceUser.STANDARD;
process.env.SAUCE_PASSWORD ??= SaucePassword.VALID;
process.env.API_USERNAME ??= BookingCredentials.USERNAME;
process.env.API_PASSWORD ??= BookingCredentials.PASSWORD;

export const SAUCEDEMO_BASE_URL = 'https://www.saucedemo.com';
export const BOOKING_BASE_URL = 'https://restful-booker.herokuapp.com';

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'saucedemo-setup',
      testDir: './tests/ui',
      testMatch: /.*\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: SAUCEDEMO_BASE_URL,
        testIdAttribute: 'data-test',
      },
    },
    {
      name: 'saucedemo',
      testDir: './tests/ui',
      testIgnore: /.*\.setup\.ts/,
      dependencies: ['saucedemo-setup'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: SAUCEDEMO_BASE_URL,
        testIdAttribute: 'data-test',
        storageState: SAUCEDEMO_AUTH_STATE,
      },
    },
    {
      name: 'restful-booker',
      testDir: './tests/api',
      use: {
        baseURL: BOOKING_BASE_URL,
      },
    },
  ],
});

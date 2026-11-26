import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import { BOOKING_CREDENTIALS } from './src/data/booking';
import { SaucePassword, SauceUser } from './src/data/saucedemo';

dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * Public SauceDemo / Restful Booker sandbox credentials used when .env is absent.
 */
process.env.SAUCE_USERNAME ??= SauceUser.STANDARD;
process.env.SAUCE_PASSWORD ??= SaucePassword.VALID;
process.env.API_USERNAME ??= BOOKING_CREDENTIALS.USERNAME;
process.env.API_PASSWORD ??= BOOKING_CREDENTIALS.PASSWORD;

const SAUCEDEMO_AUTH_STATE = '.auth/saucedemo-user.json';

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
        baseURL: 'https://www.saucedemo.com',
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
        baseURL: 'https://www.saucedemo.com',
        testIdAttribute: 'data-test',
        storageState: SAUCEDEMO_AUTH_STATE,
      },
    },
    {
      name: 'restful-booker',
      testDir: './tests/api',
      use: {
        baseURL: 'https://restful-booker.herokuapp.com',
      },
    },
  ],
});

import { defineConfig, devices } from '@playwright/test';
import { SAUCEDEMO_AUTH_STATE } from './src/helpers/paths';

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
      testDir: './tests/setup',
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

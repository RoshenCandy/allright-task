import fs from 'fs';
import path from 'path';
import { SauceRoute } from '../../src/data/saucedemo';
import { test as setup, expect } from '../../src/fixtures/saucedemo.fixture';
import { getEnv } from '../../src/helpers/env';
import { SAUCEDEMO_AUTH_STATE } from '../../src/helpers/paths';

const AUTH_STATE_PATH = path.resolve(SAUCEDEMO_AUTH_STATE);

setup('authenticate as configured SauceDemo user', async ({ page, loginPage }) => {
  fs.mkdirSync(path.dirname(AUTH_STATE_PATH), { recursive: true });

  const { sauceUsername, saucePassword } = getEnv();

  await loginPage.goto();
  await loginPage.login(sauceUsername, saucePassword);

  await expect(page).toHaveURL((url) =>
    url.pathname.endsWith(SauceRoute.INVENTORY),
  );

  await page.context().storageState({ path: AUTH_STATE_PATH });
});

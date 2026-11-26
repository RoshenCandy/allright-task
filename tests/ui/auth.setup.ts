import fs from 'fs';
import path from 'path';
import { SauceRoute, SauceUser } from '../../src/data/saucedemo';
import { test as setup, expect } from '../../src/fixtures/saucedemo.fixture';
import { getEnv } from '../../src/helpers/env';

const AUTH_STATE_PATH = path.resolve('.auth/saucedemo-user.json');

setup('authenticate as standard_user', async ({ page, loginPage }) => {
  fs.mkdirSync(path.dirname(AUTH_STATE_PATH), { recursive: true });

  const { saucePassword } = getEnv();

  await loginPage.goto();
  await loginPage.login(SauceUser.STANDARD, saucePassword);

  await expect(page).toHaveURL((url) =>
    url.pathname.endsWith(SauceRoute.INVENTORY),
  );

  await page.context().storageState({ path: AUTH_STATE_PATH });
});

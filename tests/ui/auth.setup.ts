import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { SauceRoute, SauceUser } from '../../src/data/saucedemo';
import { getEnv } from '../../src/helpers/env';
import { LoginPage } from '../../src/pages/login.page';

const AUTH_STATE_PATH = path.resolve('.auth/saucedemo-user.json');

setup('authenticate as standard_user', async ({ page }) => {
  fs.mkdirSync(path.dirname(AUTH_STATE_PATH), { recursive: true });

  const { saucePassword } = getEnv();
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(SauceUser.STANDARD, saucePassword);

  await expect(page).toHaveURL((url) =>
    url.pathname.endsWith(SauceRoute.INVENTORY),
  );

  await page.context().storageState({ path: AUTH_STATE_PATH });
});

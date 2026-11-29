import fs from 'fs';
import path from 'path';
import { SauceRoute, SauceUser } from '../../src/data/saucedemo';
import { test as setup, expect } from '../../src/fixtures/saucedemo.fixture';
import { SAUCEDEMO_AUTH_STATE } from '../../src/helpers/paths';

const AUTH_STATE_PATH = path.resolve(SAUCEDEMO_AUTH_STATE);

setup('authenticate as configured SauceDemo user', async ({ page, loginPage }) => {
  fs.mkdirSync(path.dirname(AUTH_STATE_PATH), { recursive: true });

  await loginPage.goto();
  await loginPage.login(SauceUser.standard.login, SauceUser.standard.password);

  await expect(page).toHaveURL((url) =>
    url.pathname.endsWith(SauceRoute.INVENTORY),
  );

  await page.context().storageState({ path: AUTH_STATE_PATH });
});

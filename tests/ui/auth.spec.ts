import {
  SauceError,
  SaucePassword,
  SauceProduct,
  SauceRoute,
  SauceUser,
} from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/saucedemo.fixture';
import { getEnv } from '../../src/helpers/env';

const EXPECTED_CATALOG_SIZE = 6;

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('SauceDemo authentication', () => {
  test('successful login as standard_user redirects to inventory with products', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    const { saucePassword } = getEnv();

    await loginPage.goto();
    await loginPage.login(SauceUser.STANDARD, saucePassword);

    await expect(page).toHaveURL((url) =>
      url.pathname.endsWith(SauceRoute.INVENTORY),
    );
    await expect(inventoryPage.inventoryItems).toHaveCount(EXPECTED_CATALOG_SIZE);
    await expect(
      inventoryPage.getProductCard(SauceProduct.BACKPACK).name,
    ).toBeVisible();
  });

  test('locked_out_user sees a locked-out error message', async ({
    loginPage,
  }) => {
    const { saucePassword } = getEnv();

    await loginPage.goto();
    await loginPage.login(SauceUser.LOCKED_OUT, saucePassword);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(SauceError.LOCKED_OUT);
  });

  test('login with invalid password or empty fields shows an error', async ({
    loginPage,
  }) => {
    await test.step('invalid password', async () => {
      await loginPage.goto();
      await loginPage.login(SauceUser.STANDARD, SaucePassword.INVALID);

      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText(
        SauceError.INVALID_CREDENTIALS,
      );
    });

    await test.step('empty credentials', async () => {
      await loginPage.goto();
      await loginPage.loginButton.click();

      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText(
        SauceError.USERNAME_REQUIRED,
      );
    });
  });
});

import {
  SauceError,
  SauceProduct,
  SauceRoute,
  SauceUser,
} from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/saucedemo.fixture';

const EXPECTED_CATALOG_SIZE = 6;

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('SauceDemo authentication', () => {
  test('successful login as standard_user redirects to inventory with products', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(SauceUser.standard.login, SauceUser.standard.password);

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
    await loginPage.goto();
    await loginPage.login(SauceUser.lockedOut.login, SauceUser.lockedOut.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(SauceError.LOCKED_OUT);
  });

  test('login with invalid password or empty fields shows an error', async ({
    loginPage,
  }) => {
    await test.step('invalid password', async () => {
      await loginPage.goto();
      await loginPage.login(
        SauceUser.invalidPassword.login,
        SauceUser.invalidPassword.password,
      );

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

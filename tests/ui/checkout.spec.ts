import {
  SAUCE_CHECKOUT,
  SauceError,
  SauceMessage,
  SauceProduct,
  SauceRoute,
} from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/base.fixture';

test.describe('SauceDemo cart and checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('adds multiple products, verifies badge, then removes one from cart', async ({
    page,
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addProductToCartByName(SauceProduct.BACKPACK);
    await inventoryPage.addProductToCartByName(SauceProduct.BIKE_LIGHT);
    await inventoryPage.addProductToCartByName(SauceProduct.BOLT_T_SHIRT);

    await expect(inventoryPage.cartBadge).toHaveText('3');

    await inventoryPage.openCart();
    await expect(page).toHaveURL((url) =>
      url.pathname.endsWith(SauceRoute.CART),
    );
    await expect(cartPage.cartItems).toHaveCount(3);
    await expect(cartPage.cartItemNames).toContainText([
      SauceProduct.BACKPACK,
      SauceProduct.BIKE_LIGHT,
      SauceProduct.BOLT_T_SHIRT,
    ]);

    await cartPage.removeProductByName(SauceProduct.BIKE_LIGHT);

    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(cartPage.cartItemNames).toHaveText([
      SauceProduct.BACKPACK,
      SauceProduct.BOLT_T_SHIRT,
    ]);
    await expect(cartPage.cartBadge).toHaveText('2');
  });

  test('completes full checkout flow and shows thank-you message', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addProductToCartByName(SauceProduct.BACKPACK);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.openCart();

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL((url) =>
      url.pathname.endsWith(SauceRoute.CHECKOUT_STEP_ONE),
    );

    await checkoutPage.fillInfo({
      firstName: SAUCE_CHECKOUT.FIRST_NAME,
      lastName: SAUCE_CHECKOUT.LAST_NAME,
      postalCode: SAUCE_CHECKOUT.POSTAL_CODE,
    });
    await checkoutPage.continue();

    await expect(page).toHaveURL((url) =>
      url.pathname.endsWith(SauceRoute.CHECKOUT_STEP_TWO),
    );
    await expect(checkoutPage.overviewItemNames).toContainText(
      SauceProduct.BACKPACK,
    );
    await expect(checkoutPage.summarySubtotal).toBeVisible();
    await expect(checkoutPage.summaryTax).toBeVisible();
    await expect(checkoutPage.summaryTotal).toBeVisible();

    await checkoutPage.finish();

    await expect(page).toHaveURL((url) =>
      url.pathname.endsWith(SauceRoute.CHECKOUT_COMPLETE),
    );
    await expect(checkoutPage.completeHeader).toHaveText(
      SauceMessage.ORDER_COMPLETE,
    );
  });

  test('checkout step one shows validation error when a required field is empty', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addProductToCartByName(SauceProduct.BACKPACK);
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillInfo({
      firstName: SAUCE_CHECKOUT.FIRST_NAME,
      lastName: SAUCE_CHECKOUT.LAST_NAME,
    });
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText(
      SauceError.POSTAL_CODE_REQUIRED,
    );
  });
});

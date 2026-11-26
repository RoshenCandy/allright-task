import {
  SauceCheckout,
  SauceError,
  SauceMessage,
  SauceProduct,
  SauceRoute,
} from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/saucedemo.fixture';

const ADDED_PRODUCTS = [
  SauceProduct.BACKPACK,
  SauceProduct.BIKE_LIGHT,
  SauceProduct.BOLT_T_SHIRT,
] as const;
const AFTER_REMOVE_COUNT = ADDED_PRODUCTS.length - 1;
const SINGLE_ITEM_COUNT = 1;

test.describe('SauceDemo cart and checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('adds multiple products, verifies badge, then removes one from cart', async ({
    page,
    inventoryPage,
    cartPage,
  }) => {
    for (const product of ADDED_PRODUCTS) {
      await inventoryPage.addProductToCartByName(product);
    }

    await expect(inventoryPage.cartBadge).toHaveText(
      String(ADDED_PRODUCTS.length),
    );

    await inventoryPage.openCart();
    await expect(page).toHaveURL((url) =>
      url.pathname.endsWith(SauceRoute.CART),
    );
    await expect(cartPage.cartItems).toHaveCount(ADDED_PRODUCTS.length);
    await expect(cartPage.cartItemNames).toContainText([...ADDED_PRODUCTS]);

    await cartPage.removeProductByName(SauceProduct.BIKE_LIGHT);

    await expect(cartPage.cartItems).toHaveCount(AFTER_REMOVE_COUNT);
    await expect(cartPage.cartItemNames).toHaveText([
      SauceProduct.BACKPACK,
      SauceProduct.BOLT_T_SHIRT,
    ]);
    await expect(cartPage.cartBadge).toHaveText(String(AFTER_REMOVE_COUNT));
  });

  test('completes full checkout flow and shows thank-you message', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await test.step('add product and open cart', async () => {
      await inventoryPage.addProductToCartByName(SauceProduct.BACKPACK);
      await expect(inventoryPage.cartBadge).toHaveText(
        String(SINGLE_ITEM_COUNT),
      );
      await inventoryPage.openCart();
    });

    await test.step('start checkout and fill customer info', async () => {
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.CHECKOUT_STEP_ONE),
      );

      await checkoutPage.fillInfo({
        firstName: SauceCheckout.FIRST_NAME,
        lastName: SauceCheckout.LAST_NAME,
        postalCode: SauceCheckout.POSTAL_CODE,
      });
      await checkoutPage.continue();
    });

    await test.step('review overview and finish order', async () => {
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
    });

    await test.step('confirm thank-you page', async () => {
      await expect(page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.CHECKOUT_COMPLETE),
      );
      await expect(checkoutPage.completeHeader).toHaveText(
        SauceMessage.ORDER_COMPLETE,
      );
    });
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
      firstName: SauceCheckout.FIRST_NAME,
      lastName: SauceCheckout.LAST_NAME,
    });
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText(
      SauceError.POSTAL_CODE_REQUIRED,
    );
  });
});

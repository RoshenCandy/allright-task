import {
  SauceButton,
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
const EXPECTED_CART_BADGE = 1;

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

  test('shows validation error when First Name is empty on checkout step one', {
    tag: '@generated',
  }, async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await test.step('add product to cart and open cart', async () => {
      await inventoryPage.addProductToCartByName(SauceProduct.BACKPACK);
      await inventoryPage.openCart();
      await expect(page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.CART),
      );
    });

    await test.step('start checkout step one', async () => {
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.CHECKOUT_STEP_ONE),
      );
    });

    await test.step('submit with empty First Name', async () => {
      await checkoutPage.fillInfo({
        lastName: SauceCheckout.LAST_NAME,
        postalCode: SauceCheckout.POSTAL_CODE,
      });
      await checkoutPage.continue();
    });

    await test.step('remain on step one with First Name required error', async () => {
      await expect(page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.CHECKOUT_STEP_ONE),
      );
      await expect(checkoutPage.errorMessage).toBeVisible();
      await expect(checkoutPage.errorMessage).toContainText(
        SauceError.FIRST_NAME_REQUIRED,
      );
    });
  });

  test('adds Sauce Labs Bike Light from details and shows Remove in catalog', {
    tag: '@generated',
  }, async ({
    inventoryPage,
    productDetailsPage,
  }) => {
    await test.step('open product details for Bike Light', async () => {
      await inventoryPage.openProductDetails(SauceProduct.BIKE_LIGHT);

      await expect(productDetailsPage.page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.INVENTORY_ITEM),
      );
      await expect(productDetailsPage.productName).toHaveText(
        SauceProduct.BIKE_LIGHT,
      );
    });

    await test.step('add to cart on details page', async () => {
      await expect(productDetailsPage.addToCartButton).toHaveText(
        SauceButton.ADD_TO_CART,
      );

      await productDetailsPage.addToCart();

      await expect(productDetailsPage.removeButton).toBeVisible();
      await expect(productDetailsPage.removeButton).toHaveText(
        SauceButton.REMOVE,
      );
      await expect(productDetailsPage.cartBadge).toHaveText(
        String(EXPECTED_CART_BADGE),
      );
    });

    await test.step('return to catalog and verify cart state', async () => {
      await productDetailsPage.backToProducts();

      await expect(inventoryPage.page).toHaveURL((url) =>
        url.pathname.endsWith(SauceRoute.INVENTORY),
      );
      await expect(inventoryPage.cartBadge).toHaveText(
        String(EXPECTED_CART_BADGE),
      );

      const card = inventoryPage.getProductCard(SauceProduct.BIKE_LIGHT);
      await expect(card.removeButton).toBeVisible();
      await expect(card.removeButton).toHaveText(SauceButton.REMOVE);
    });
  });
});

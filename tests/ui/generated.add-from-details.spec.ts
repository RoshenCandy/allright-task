import {
  SauceButton,
  SauceProduct,
  SauceRoute,
} from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/saucedemo.fixture';

const EXPECTED_CART_BADGE = 1;

test.describe('SauceDemo add to cart from product details', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('adds Sauce Labs Bike Light from details and shows Remove in catalog', async ({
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

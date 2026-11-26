import { SauceProduct, SauceSortOption } from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/saucedemo.fixture';

const EXPECTED_CATALOG_SIZE = 6;
const PRODUCT_PRICE_FORMAT = /^\$\d+\.\d{2}$/;

test.describe('SauceDemo catalog', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('catalog shows expected size and a representative product card', async ({
    inventoryPage,
  }) => {
    await expect(inventoryPage.inventoryItems).toHaveCount(EXPECTED_CATALOG_SIZE);

    const card = inventoryPage.getProductCard(SauceProduct.BACKPACK);

    await expect(card.name).toHaveText(SauceProduct.BACKPACK);
    await expect(card.description).not.toBeEmpty();
    await expect(card.price).toHaveText(PRODUCT_PRICE_FORMAT);
    await expect(card.addToCartButton).toBeVisible();
  });

  test('sorts products by price from low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SauceSortOption.PRICE_LOW_TO_HIGH);

    const sorted: number[] = [];
    await expect
      .poll(async () => {
        const prices = await inventoryPage.getProductPrices();
        sorted.splice(0, sorted.length, ...[...prices].sort((a, b) => a - b));
        return prices;
      })
      .toEqual(sorted);
  });

  test('sorts products by name from Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SauceSortOption.NAME_Z_TO_A);

    const sorted: string[] = [];
    await expect
      .poll(async () => {
        const names = await inventoryPage.getProductNames();
        sorted.splice(
          0,
          sorted.length,
          ...[...names].sort((a, b) => b.localeCompare(a)),
        );
        return names;
      })
      .toEqual(sorted);
  });
});

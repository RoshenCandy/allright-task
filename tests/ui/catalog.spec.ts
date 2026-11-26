import { SauceProduct, SauceSortOption } from '../../src/data/saucedemo';
import { test, expect } from '../../src/fixtures/base.fixture';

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

    const prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts products by name from Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SauceSortOption.NAME_Z_TO_A);

    const names = await inventoryPage.getProductNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });
});

import type { Locator, Page } from '@playwright/test';
import {
  SauceProduct,
  SauceRoute,
  SauceSortOption,
} from '../data/saucedemo';
import { toProductSlug } from '../helpers/product-slug';

export type ProductCard = {
  root: Locator;
  name: Locator;
  description: Locator;
  price: Locator;
  addToCartButton: Locator;
  removeButton: Locator;
};

export class InventoryPage {
  readonly page: Page;
  readonly sortDropdown: Locator;
  readonly cartLink: Locator;
  readonly inventoryItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.inventoryItems = page.getByTestId('inventory-item');
  }

  /** Locator for the cart quantity badge (absent when cart is empty). */
  get cartBadge(): Locator {
    return this.page.getByTestId('shopping-cart-badge');
  }

  get productNames(): Locator {
    return this.page.getByTestId('inventory-item-name');
  }

  get productPriceLabels(): Locator {
    return this.page.getByTestId('inventory-item-price');
  }

  async goto(): Promise<void> {
    await this.page.goto(SauceRoute.INVENTORY);
  }

  /**
   * Returns locators scoped to a single product card container.
   */
  getProductCard(product: SauceProduct): ProductCard {
    const root = this.page
      .getByTestId('inventory-item')
      .filter({ hasText: product });
    const slug = toProductSlug(product);

    return {
      root,
      name: root.getByTestId('inventory-item-name'),
      description: root.getByTestId('inventory-item-desc'),
      price: root.getByTestId('inventory-item-price'),
      addToCartButton: root.getByTestId(`add-to-cart-${slug}`),
      removeButton: root.getByTestId(`remove-${slug}`),
    };
  }

  /** Opens the product details page by clicking the product name. */
  async openProductDetails(product: SauceProduct): Promise<void> {
    await this.getProductCard(product).name.click();
  }

  /**
   * Sorts the catalog by option value (e.g. SauceSortOption.PRICE_LOW_TO_HIGH).
   */
  async sortBy(option: SauceSortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  /**
   * Returns numeric prices without the leading `$` symbol.
   */
  async getProductPrices(): Promise<number[]> {
    const texts = await this.productPriceLabels.allTextContents();
    return texts.map((text) => Number(text.replace('$', '')));
  }

  async addProductToCartByName(productName: SauceProduct): Promise<void> {
    const slug = toProductSlug(productName);
    await this.page.getByTestId(`add-to-cart-${slug}`).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}

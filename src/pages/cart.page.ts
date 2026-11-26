import type { Locator, Page } from '@playwright/test';
import { SauceProduct, SauceRoute } from '../data/saucedemo';
import { toProductSlug } from '../helpers/product-slug';

export class CartPage {
  readonly page: Page;
  readonly checkoutButton: Locator;
  readonly cartItems: Locator;
  readonly cartItemNames: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkoutButton = page.getByTestId('checkout');
    this.cartItems = page.getByTestId('cart-list').getByTestId('inventory-item');
    this.cartItemNames = page.getByTestId('inventory-item-name');
  }

  /** Locator for the cart quantity badge in the header. */
  get cartBadge(): Locator {
    return this.page.getByTestId('shopping-cart-badge');
  }

  async goto(): Promise<void> {
    await this.page.goto(SauceRoute.CART);
  }

  async getCartItemNames(): Promise<string[]> {
    return this.cartItemNames.allTextContents();
  }

  async removeProductByName(productName: SauceProduct): Promise<void> {
    const slug = toProductSlug(productName);
    await this.page.getByTestId(`remove-${slug}`).click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}

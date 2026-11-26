import type { Locator, Page } from '@playwright/test';
import { SauceRoute } from '../data/saucedemo';

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly overviewItemNames: Locator;
  readonly summarySubtotal: Locator;
  readonly summaryTax: Locator;
  readonly summaryTotal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.finishButton = page.getByTestId('finish');
    this.overviewItemNames = page.getByTestId('inventory-item-name');
    this.summarySubtotal = page.getByTestId('subtotal-label');
    this.summaryTax = page.getByTestId('tax-label');
    this.summaryTotal = page.getByTestId('total-label');
  }

  /** Locator for the order confirmation heading. */
  get completeHeader(): Locator {
    return this.page.getByTestId('complete-header');
  }

  /** Locator for checkout form validation errors. */
  get errorMessage(): Locator {
    return this.page.getByTestId('error');
  }

  async goto(): Promise<void> {
    await this.page.goto(SauceRoute.CHECKOUT_STEP_ONE);
  }

  async fillInfo(info: Partial<CheckoutInfo>): Promise<void> {
    if (info.firstName !== undefined) {
      await this.firstNameInput.fill(info.firstName);
    }
    if (info.lastName !== undefined) {
      await this.lastNameInput.fill(info.lastName);
    }
    if (info.postalCode !== undefined) {
      await this.postalCodeInput.fill(info.postalCode);
    }
  }

  async getOverviewItemNames(): Promise<string[]> {
    return this.overviewItemNames.allTextContents();
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async completeCheckout(info: CheckoutInfo): Promise<void> {
    await this.fillInfo(info);
    await this.continue();
    await this.finish();
  }
}

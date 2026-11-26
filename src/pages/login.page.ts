import type { Locator, Page } from '@playwright/test';
import { SauceRoute } from '../data/saucedemo';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
  }

  /** Locator for the login error banner. */
  get errorMessage(): Locator {
    return this.page.getByTestId('error');
  }

  async goto(): Promise<void> {
    await this.page.goto(SauceRoute.HOME);
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

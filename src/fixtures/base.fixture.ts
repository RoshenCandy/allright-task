import { test as base } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { BookingApiClient } from '../api/booking.client';
import type {
  AuthResponse,
  BookingPayload,
  BookingResponse,
} from '../api/booking.types';
import { SauceRoute, SauceUser } from '../data/saucedemo';
import { createBookingData } from '../helpers/booking.factory';
import { getEnv } from '../helpers/env';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { InventoryPage } from '../pages/inventory.page';
import { LoginPage } from '../pages/login.page';

export type CreatedBooking = {
  bookingId: number;
  booking: BookingPayload;
  token: string;
};

type Options = {
  /** When true, page-object fixtures log in as standard_user before the test. */
  useAuthenticatedSession: boolean;
};

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  ensureAuthenticated: void;
  bookingApi: BookingApiClient;
  createdBooking: CreatedBooking;
};

export const test = base.extend<Fixtures & Options>({
  useAuthenticatedSession: [false, { option: true }],

  ensureAuthenticated: async (
    { page, loginPage, useAuthenticatedSession },
    use,
  ) => {
    if (useAuthenticatedSession) {
      const { saucePassword } = getEnv();
      await loginPage.goto();
      await loginPage.login(SauceUser.STANDARD, saucePassword);
      await page.goto(SauceRoute.INVENTORY);
    }
    await use();
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page, ensureAuthenticated }, use) => {
    void ensureAuthenticated;
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page, ensureAuthenticated }, use) => {
    void ensureAuthenticated;
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page, ensureAuthenticated }, use) => {
    void ensureAuthenticated;
    await use(new CheckoutPage(page));
  },

  bookingApi: async ({ request }, use) => {
    await use(new BookingApiClient(request));
  },

  createdBooking: async ({ bookingApi }, use) => {
    const { apiUsername, apiPassword } = getEnv();
    const payload = createBookingData();

    const tokenResponse = await bookingApi.createToken({
      username: apiUsername,
      password: apiPassword,
    });
    if (tokenResponse.status() !== StatusCodes.OK) {
      throw new Error(
        `Failed to create auth token: ${tokenResponse.status()} ${await tokenResponse.text()}`,
      );
    }
    const { token } = (await tokenResponse.json()) as AuthResponse;

    const createResponse = await bookingApi.createBooking(payload);
    if (createResponse.status() !== StatusCodes.OK) {
      throw new Error(
        `Failed to create booking: ${createResponse.status()} ${await createResponse.text()}`,
      );
    }
    const created = (await createResponse.json()) as BookingResponse;

    await use({
      bookingId: created.bookingid,
      booking: created.booking,
      token,
    });

    const existing = await bookingApi.getBooking(created.bookingid);
    if (existing.status() === StatusCodes.OK) {
      await bookingApi.deleteBooking(created.bookingid, token);
    }
  },
});

export { expect } from '@playwright/test';

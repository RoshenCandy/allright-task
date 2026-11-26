import { test as base, expect } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { BookingApiClient } from '../api/booking.client';
import type {
  AuthResponse,
  BookingPayload,
  BookingResponse,
} from '../api/booking.types';
import { createBookingData } from '../helpers/booking.factory';
import { getEnv } from '../helpers/env';

export type CreatedBooking = {
  bookingId: number;
  booking: BookingPayload;
};

type BookingTestFixtures = {
  bookingApi: BookingApiClient;
  createdBooking: CreatedBooking;
};

type BookingWorkerFixtures = {
  authToken: string;
};

const apiBaseUrl =
  process.env.BOOKING_BASE_URL ?? 'https://restful-booker.herokuapp.com';

export const test = base.extend<BookingTestFixtures, BookingWorkerFixtures>({
  bookingApi: async ({ request }, use) => {
    await use(new BookingApiClient(request));
  },

  authToken: [
    async ({ playwright }, use) => {
      const apiContext = await playwright.request.newContext({
        baseURL: apiBaseUrl,
      });

      try {
        const { apiUsername, apiPassword } = getEnv();
        const response = await apiContext.post('/auth', {
          data: {
            username: apiUsername,
            password: apiPassword,
          },
        });

        expect(response.status()).toBe(StatusCodes.OK);
        const { token } = (await response.json()) as AuthResponse;
        await use(token);
      } finally {
        await apiContext.dispose();
      }
    },
    { scope: 'worker' },
  ],

  createdBooking: async ({ bookingApi, authToken }, use) => {
    const payload = createBookingData();

    const createResponse = await bookingApi.createBooking(payload);
    expect(createResponse.status()).toBe(StatusCodes.OK);
    const created = (await createResponse.json()) as BookingResponse;

    try {
      await use({
        bookingId: created.bookingid,
        booking: created.booking,
      });
    } finally {
      const cleanup = await bookingApi.deleteBooking(
        created.bookingid,
        authToken,
      );
      const status = cleanup.status();
      if (
        status !== StatusCodes.CREATED &&
        status !== StatusCodes.NOT_FOUND &&
        status !== StatusCodes.METHOD_NOT_ALLOWED
      ) {
        throw new Error(
          `Failed to cleanup booking ${created.bookingid}: ${status} ${await cleanup.text()}`,
        );
      }
    }
  },
});

export { expect };

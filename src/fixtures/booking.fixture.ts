import { test as base, expect } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { BookingApiClient } from '../api/booking.client';
import type {
  AuthResponse,
  BookingPayload,
  BookingResponse,
} from '../api/booking.types';
import { BOOKING_BASE_URL } from '../../playwright.config';
import { BookingCredentials } from '../data/booking';
import { createBookingData } from '../helpers/booking.factory';

export type CreatedBooking = {
  bookingId: number;
  booking: BookingPayload;
};

type BookingTestFixtures = {
  bookingApi: BookingApiClient;
  /** Seeds a booking before the test; cleanup via `bookingApi` teardown. */
  createdBooking: CreatedBooking;
};

type BookingWorkerFixtures = {
  authToken: string;
};

/**
 * Deletes a booking after the test. Tolerates already-deleted ids.
 */
async function deleteBookingAfterTest(
  bookingApi: BookingApiClient,
  bookingId: number,
  authToken: string,
): Promise<void> {
  const cleanup = await bookingApi.deleteBooking(bookingId, authToken);
  const status = cleanup.status();
  // Issue detected: successful DELETE returns 201; missing id returns 405 (not 404).
  // See: ../../README.md#bug-delete-returns-201
  // See: ../../README.md#bug-delete-missing-returns-405
  if (
    status !== StatusCodes.CREATED &&
    status !== StatusCodes.NOT_FOUND &&
    status !== StatusCodes.METHOD_NOT_ALLOWED
  ) {
    throw new Error(
      `Failed to cleanup booking ${bookingId}: ${status} ${await cleanup.text()}`,
    );
  }
}

export const test = base.extend<BookingTestFixtures, BookingWorkerFixtures>({
  bookingApi: async ({ request, authToken }, use) => {
    const client = new BookingApiClient(request);
    await use(client);

    for (const bookingId of client.createdBookingIds) {
      await deleteBookingAfterTest(client, bookingId, authToken);
    }
  },

  authToken: [
    async ({ playwright }, use) => {
      const apiContext = await playwright.request.newContext({
        baseURL: BOOKING_BASE_URL,
      });

      try {
        const bookingApi = new BookingApiClient(apiContext);
        const response = await bookingApi.createToken({
          username: BookingCredentials.username,
          password: BookingCredentials.password,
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

  createdBooking: async ({ bookingApi }, use) => {
    const payload = createBookingData();

    const createResponse = await bookingApi.createBooking(payload);
    expect(createResponse.status()).toBe(StatusCodes.OK);
    const created = (await createResponse.json()) as BookingResponse;
    expect(created.bookingid).toBeTruthy();

    await use({
      bookingId: created.bookingid,
      booking: created.booking,
    });
  },
});

export { expect };

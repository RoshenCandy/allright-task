import { StatusCodes } from 'http-status-codes';
import type {
  AuthResponse,
  BookingPayload,
  BookingResponse,
} from '../../src/api/booking.types';
import {
  BOOKING_AUTH,
  BOOKING_CREATE,
  BOOKING_IDS,
  BOOKING_INVALID_CREATE,
  BOOKING_PATCH,
  BOOKING_UPDATE,
} from '../../src/data/booking';
import { test, expect } from '../../src/fixtures/base.fixture';
import { createBookingData } from '../../src/helpers/booking.factory';
import { getEnv } from '../../src/helpers/env';

test.describe('Restful Booker API', () => {
  test('full booking CRUD flow', async ({ bookingApi }) => {
    const { apiUsername, apiPassword } = getEnv();
    const createPayload = createBookingData({
      firstname: BOOKING_CREATE.FIRSTNAME,
      lastname: BOOKING_CREATE.LASTNAME,
      totalprice: BOOKING_CREATE.TOTALPRICE,
      additionalneeds: BOOKING_CREATE.ADDITIONAL_NEEDS,
    });

    let token = '';
    let bookingId = 0;

    await test.step('authorize and obtain token', async () => {
      const response = await bookingApi.createToken({
        username: apiUsername,
        password: apiPassword,
      });

      expect(response.status()).toBe(StatusCodes.OK);
      const body = (await response.json()) as AuthResponse;
      expect(body.token).toBeTruthy();
      token = body.token;
    });

    await test.step('create booking', async () => {
      const response = await bookingApi.createBooking(createPayload);

      expect(response.status()).toBe(StatusCodes.OK);
      const body = (await response.json()) as BookingResponse;
      expect(body.bookingid).toEqual(expect.any(Number));
      expect(body.booking).toMatchObject(createPayload);
      bookingId = body.bookingid;
    });

    await test.step('get created booking', async () => {
      const response = await bookingApi.getBooking(bookingId);

      expect(response.status()).toBe(StatusCodes.OK);
      const body = (await response.json()) as BookingPayload;
      expect(body).toMatchObject(createPayload);
    });

    const updatePayload = createBookingData({
      firstname: BOOKING_UPDATE.FIRSTNAME,
      lastname: BOOKING_UPDATE.LASTNAME,
      totalprice: BOOKING_UPDATE.TOTALPRICE,
      depositpaid: false,
      additionalneeds: BOOKING_UPDATE.ADDITIONAL_NEEDS,
    });

    await test.step('fully update booking', async () => {
      const response = await bookingApi.updateBooking(
        bookingId,
        updatePayload,
        token,
      );

      expect(response.status()).toBe(StatusCodes.OK);
      const body = (await response.json()) as BookingPayload;
      expect(body).toMatchObject(updatePayload);
    });

    const patchPayload = {
      firstname: BOOKING_PATCH.FIRSTNAME,
      totalprice: BOOKING_PATCH.TOTALPRICE,
    };

    await test.step('partially update booking', async () => {
      const response = await bookingApi.partialUpdateBooking(
        bookingId,
        patchPayload,
        token,
      );

      expect(response.status()).toBe(StatusCodes.OK);
      const body = (await response.json()) as BookingPayload;
      expect(body.firstname).toBe(patchPayload.firstname);
      expect(body.totalprice).toBe(patchPayload.totalprice);
      expect(body.lastname).toBe(updatePayload.lastname);
      expect(body.depositpaid).toBe(updatePayload.depositpaid);
    });

    await test.step('delete booking', async () => {
      const response = await bookingApi.deleteBooking(bookingId, token);

      expect(response.status()).toBe(StatusCodes.CREATED);
    });

    await test.step('verify booking is gone', async () => {
      const response = await bookingApi.getBooking(bookingId);

      expect(response.status()).toBe(StatusCodes.NOT_FOUND);
    });
  });

  test('rejects update or delete without a valid token', async ({
    bookingApi,
    createdBooking,
  }) => {
    const { bookingId, booking } = createdBooking;

    await test.step('PUT without token returns 403', async () => {
      const response = await bookingApi.updateBooking(bookingId, booking);

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
    });

    await test.step('PUT with invalid token returns 403', async () => {
      const response = await bookingApi.updateBooking(
        bookingId,
        booking,
        BOOKING_AUTH.INVALID_TOKEN,
      );

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
    });

    await test.step('DELETE without token returns 403', async () => {
      const response = await bookingApi.deleteBooking(bookingId);

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
    });

    await test.step('DELETE with invalid token returns 403', async () => {
      const response = await bookingApi.deleteBooking(
        bookingId,
        BOOKING_AUTH.INVALID_TOKEN,
      );

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
    });
  });

  test('returns not found or method not allowed for a missing booking id', async ({
    bookingApi,
  }) => {
    const { apiUsername, apiPassword } = getEnv();

    const tokenResponse = await bookingApi.createToken({
      username: apiUsername,
      password: apiPassword,
    });
    expect(tokenResponse.status()).toBe(StatusCodes.OK);
    const { token } = (await tokenResponse.json()) as AuthResponse;

    await test.step('GET missing booking returns 404', async () => {
      const response = await bookingApi.getBooking(BOOKING_IDS.NON_EXISTENT);

      expect(response.status()).toBe(StatusCodes.NOT_FOUND);
    });

    await test.step('DELETE missing booking returns 405', async () => {
      const response = await bookingApi.deleteBooking(
        BOOKING_IDS.NON_EXISTENT,
        token,
      );

      expect(response.status()).toBe(StatusCodes.METHOD_NOT_ALLOWED);
    });
  });

  test('rejects create booking with incomplete payload', async ({
    bookingApi,
  }) => {
    await test.step('missing firstname returns 500', async () => {
      const response = await bookingApi.createBooking({
        ...BOOKING_INVALID_CREATE.MISSING_FIRSTNAME,
      });

      expect(response.status()).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    await test.step('missing bookingdates returns 500', async () => {
      const response = await bookingApi.createBooking({
        ...BOOKING_INVALID_CREATE.MISSING_BOOKINGDATES,
      });

      expect(response.status()).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
    });
  });
});

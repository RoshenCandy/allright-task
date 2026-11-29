import { StatusCodes } from 'http-status-codes';
import type {
  BookingIdEntry,
  BookingPayload,
  BookingResponse as BookingResponseBody,
} from '../../src/api/booking.types';
import {
  BOOKING_INVALID_CREATE,
  BookingAuth,
  BookingCreate,
  BookingPatch,
  BookingResponse,
  BookingSearch,
  BookingUpdate,
  NON_EXISTENT_BOOKING_ID,
} from '../../src/data/booking';
import { test, expect } from '../../src/fixtures/booking.fixture';
import { createBookingData } from '../../src/helpers/booking.factory';

test.describe('Restful Booker API', () => {
  test('creates a booking and returns bookingid with payload', async ({
    bookingApi,
  }) => {
    const createPayload = createBookingData({
      firstname: BookingCreate.FIRSTNAME,
      lastname: BookingCreate.LASTNAME,
      additionalneeds: BookingCreate.ADDITIONAL_NEEDS,
    });

    const response = await bookingApi.createBooking(createPayload);

    expect(response.status()).toBe(StatusCodes.OK);
    const body = (await response.json()) as BookingResponseBody;

    expect(body.bookingid).toBeTruthy();
    expect(body.booking).toEqual(createPayload);
  });

  test(
    'finds a created booking by firstname and lastname query params',
    { tag: '@generated' },
    async ({ bookingApi }) => {
      const createPayload = createBookingData({
        firstname: BookingSearch.FIRSTNAME,
        lastname: BookingSearch.LASTNAME,
      });

      const createResponse = await bookingApi.createBooking(createPayload);
      expect(createResponse.status()).toBe(StatusCodes.OK);
      const created = (await createResponse.json()) as BookingResponseBody;

      const searchResponse = await bookingApi.getBookings({
        firstname: createPayload.firstname,
        lastname: createPayload.lastname,
      });

      expect(searchResponse.status()).toBe(StatusCodes.OK);
      const results = (await searchResponse.json()) as BookingIdEntry[];
      expect(results).toContainEqual({ bookingid: created.bookingid });
    },
  );

  test('retrieves an existing booking by id', async ({
    bookingApi,
    createdBooking,
  }) => {
    const { bookingId, booking } = createdBooking;

    const response = await bookingApi.getBooking(bookingId);

    expect(response.status()).toBe(StatusCodes.OK);
    const body = (await response.json()) as BookingPayload;
    expect(body).toEqual(booking);
  });

  test('fully updates an existing booking', async ({
    bookingApi,
    createdBooking,
    authToken,
  }) => {
    const { bookingId } = createdBooking;
    const updatePayload = createBookingData({
      firstname: BookingUpdate.FIRSTNAME,
      lastname: BookingUpdate.LASTNAME,
      depositpaid: false,
      additionalneeds: BookingUpdate.ADDITIONAL_NEEDS,
    });

    const response = await bookingApi.updateBooking(
      bookingId,
      updatePayload,
      authToken,
    );

    expect(response.status()).toBe(StatusCodes.OK);
    const body = (await response.json()) as BookingPayload;
    expect(body).toEqual(updatePayload);
  });

  test('partially updates an existing booking', async ({
    bookingApi,
    createdBooking,
    authToken,
  }) => {
    const { bookingId, booking } = createdBooking;
    const patchPayload = {
      firstname: BookingPatch.FIRSTNAME,
    };

    const response = await bookingApi.partialUpdateBooking(
      bookingId,
      patchPayload,
      authToken,
    );

    expect(response.status()).toBe(StatusCodes.OK);
    const body = (await response.json()) as BookingPayload;
    expect(body.firstname).toBe(patchPayload.firstname);
    expect(body.lastname).toBe(booking.lastname);
    expect(body.totalprice).toBe(booking.totalprice);
    expect(body.depositpaid).toBe(booking.depositpaid);
  });

  test('deletes an existing booking', async ({
    bookingApi,
    createdBooking,
    authToken,
  }) => {
    const { bookingId } = createdBooking;

    const deleteResponse = await bookingApi.deleteBooking(
      bookingId,
      authToken,
    );

    // Issue detected: DELETE returns 201 Created instead of 200 OK / 204 No Content.
    // See: ../../README.md#bug-delete-returns-201
    expect(deleteResponse.status()).toBe(StatusCodes.CREATED);
    expect(await deleteResponse.text()).toBe(BookingResponse.CREATED);

    const getResponse = await bookingApi.getBooking(bookingId);
    expect(getResponse.status()).toBe(StatusCodes.NOT_FOUND);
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
        BookingAuth.INVALID_TOKEN,
      );

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
    });

    await test.step('DELETE without token returns 403', async () => {
      const response = await bookingApi.deleteBooking(bookingId);

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
      expect(await response.text()).toBe(BookingResponse.FORBIDDEN);
    });

    await test.step('DELETE with invalid token returns 403', async () => {
      const response = await bookingApi.deleteBooking(
        bookingId,
        BookingAuth.INVALID_TOKEN,
      );

      expect(response.status()).toBe(StatusCodes.FORBIDDEN);
      expect(await response.text()).toBe(BookingResponse.FORBIDDEN);
    });
  });

  test('returns not found or method not allowed for a missing booking id', async ({
    bookingApi,
    authToken,
  }) => {
    await test.step('GET missing booking returns 404', async () => {
      const response = await bookingApi.getBooking(NON_EXISTENT_BOOKING_ID);

      expect(response.status()).toBe(StatusCodes.NOT_FOUND);
    });

    await test.step('DELETE missing booking returns 405', async () => {
      const response = await bookingApi.deleteBooking(
        NON_EXISTENT_BOOKING_ID,
        authToken,
      );

      // Issue detected: DELETE missing booking returns 405 instead of 404 Not Found.
      // See: ../../README.md#bug-delete-missing-returns-405
      expect(response.status()).toBe(StatusCodes.METHOD_NOT_ALLOWED);
      expect(await response.text()).toBe(BookingResponse.METHOD_NOT_ALLOWED);
    });
  });

  test('rejects create booking with incomplete payload', async ({
    bookingApi,
  }) => {
    await test.step('missing firstname returns 500', async () => {
      const response = await bookingApi.createBooking(
        BOOKING_INVALID_CREATE.MISSING_FIRSTNAME,
      );

      expect(response.status()).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(await response.text()).toBe(
        BookingResponse.INTERNAL_SERVER_ERROR,
      );
    });

    await test.step('missing bookingdates returns 500', async () => {
      const response = await bookingApi.createBooking(
        BOOKING_INVALID_CREATE.MISSING_BOOKINGDATES,
      );

      expect(response.status()).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(await response.text()).toBe(
        BookingResponse.INTERNAL_SERVER_ERROR,
      );
    });
  });
});

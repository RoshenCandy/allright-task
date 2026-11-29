import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BOOKING_INVALID_CREATE } from '../data/booking';
import type {
  AuthRequest,
  BookingFilterParams,
  BookingPayload,
  BookingResponse,
  PartialBookingPayload,
} from './booking.types';

type InvalidCreatePayload =
  (typeof BOOKING_INVALID_CREATE)[keyof typeof BOOKING_INVALID_CREATE];

/**
 * Thin Restful Booker client. Returns raw APIResponse so specs can assert
 * status with StatusCodes before calling .json().
 * Successful creates are tracked in {@link createdBookingIds} for fixture teardown.
 */
export class BookingApiClient {
  readonly createdBookingIds: number[] = [];

  constructor(private readonly request: APIRequestContext) { }

  async createToken(credentials: AuthRequest): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }

  async createBooking(
    payload: BookingPayload | InvalidCreatePayload,
  ): Promise<APIResponse> {
    const response = await this.request.post('/booking', {
      data: payload,
      headers: { Accept: 'application/json' },
    });

    if (response.ok()) {
      const body = (await response.json()) as BookingResponse;
      this.createdBookingIds.push(body.bookingid);
    }

    return response;
  }

  async getBooking(bookingId: number): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`, {
      headers: { Accept: 'application/json' },
    });
  }

  /**
   * Lists booking ids, optionally filtered by query params
   * (firstname, lastname, checkin, checkout).
   */
  async getBookings(params?: BookingFilterParams) {
    const searchParams = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([k, v]) => v !== undefined && searchParams.set(k, v));
    return this.request.get('/booking', { params: searchParams });
  }

  async updateBooking(
    bookingId: number,
    payload: BookingPayload,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.put(`/booking/${bookingId}`, {
      data: payload,
      headers: this.authHeaders(token),
    });
  }

  async partialUpdateBooking(
    bookingId: number,
    payload: PartialBookingPayload,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${bookingId}`, {
      data: payload,
      headers: this.authHeaders(token),
    });
  }

  async deleteBooking(
    bookingId: number,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.delete(`/booking/${bookingId}`, {
      headers: this.authHeaders(token, false),
    });
  }

  /**
   * Builds Accept/Cookie headers. Omits Cookie when token is undefined
   * (used for unauthorized negative cases).
   */
  private authHeaders(
    token?: string,
    includeAccept = true,
  ): Record<string, string> {
    const headers: Record<string, string> = {};
    if (includeAccept) {
      headers.Accept = 'application/json';
    }
    if (token !== undefined) {
      headers.Cookie = `token=${token}`;
    }
    return headers;
  }

  /**
   * Maps typed filter DTO to Playwright query params (index signature required).
   * Drops undefined optional fields so they are not serialized.
   */
  private toQueryParams(
    params?: BookingFilterParams,
  ): Record<string, string> | undefined {
    if (params === undefined) {
      return undefined;
    }

    return Object.fromEntries(
      Object.entries(params).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    );
  }
}

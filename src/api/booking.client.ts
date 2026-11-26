import type { APIRequestContext, APIResponse } from '@playwright/test';
import type {
  AuthRequest,
  BookingPayload,
  PartialBookingPayload,
} from './booking.types';

/**
 * Thin Restful Booker client. Returns raw APIResponse so specs can assert
 * status with StatusCodes before calling .json().
 */
export class BookingApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async createToken(credentials: AuthRequest): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }

  async createBooking(
    payload: BookingPayload | Record<string, unknown>,
  ): Promise<APIResponse> {
    return this.request.post('/booking', {
      data: payload,
      headers: { Accept: 'application/json' },
    });
  }

  async getBooking(bookingId: number): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`, {
      headers: { Accept: 'application/json' },
    });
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
}

export interface AuthRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface BookingPayload {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export interface BookingResponse {
  bookingid: number;
  booking: BookingPayload;
}

/** Single entry returned by GET /booking (optionally filtered). */
export interface BookingIdEntry {
  bookingid: number;
}

/** Query params for GET /booking filter/search. */
export interface BookingFilterParams {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
}

export interface PartialBookingPayload {
  firstname?: string;
  lastname?: string;
  totalprice?: number;
  depositpaid?: boolean;
  bookingdates?: Partial<BookingDates>;
  additionalneeds?: string;
}

import type { BookingPayload } from '../api/booking.types';
import { BookingGuest } from '../data/booking';

export type BookingFactoryOverrides = Partial<
  Omit<BookingPayload, 'bookingdates'>
> & {
  bookingdates?: Partial<BookingPayload['bookingdates']>;
};

const DEFAULT_TOTAL_PRICE = 150;

/**
 * Builds a valid Restful Booker payload with optional field overrides.
 */
export function createBookingData(
  overrides: BookingFactoryOverrides = {},
): BookingPayload {
  const today = new Date();
  const checkin = new Date(today);
  checkin.setUTCDate(checkin.getUTCDate() + 1);
  const checkout = new Date(today);
  checkout.setUTCDate(checkout.getUTCDate() + 3);

  const { bookingdates: bookingDatesOverride, ...rest } = overrides;

  return {
    firstname: BookingGuest.FIRSTNAME,
    lastname: BookingGuest.LASTNAME,
    totalprice: DEFAULT_TOTAL_PRICE,
    depositpaid: true,
    additionalneeds: BookingGuest.ADDITIONAL_NEEDS,
    ...rest,
    bookingdates: {
      checkin: formatDate(checkin),
      checkout: formatDate(checkout),
      ...bookingDatesOverride,
    },
  };
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

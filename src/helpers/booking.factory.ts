import { DateTime } from 'luxon';
import type { BookingPayload } from '../api/booking.types';
import { BookingGuest } from '../data/booking';

export type BookingFactoryOverrides = Partial<
  Omit<BookingPayload, 'bookingdates'>
> & {
  bookingdates?: Partial<BookingPayload['bookingdates']>;
};

const DEFAULT_TOTAL_PRICE = 150;
const BOOKING_DATE_FORMAT = 'yyyy-MM-dd';

/**
 * Builds a valid Restful Booker payload with optional field overrides.
 */
export function createBookingData(
  overrides: BookingFactoryOverrides = {},
): BookingPayload {
  const today = DateTime.utc().startOf('day');
  const { bookingdates: bookingDatesOverride, ...rest } = overrides;

  return {
    firstname: BookingGuest.FIRSTNAME,
    lastname: BookingGuest.LASTNAME,
    totalprice: DEFAULT_TOTAL_PRICE,
    depositpaid: true,
    additionalneeds: BookingGuest.ADDITIONAL_NEEDS,
    ...rest,
    bookingdates: {
      checkin: today.plus({ days: 1 }).toFormat(BOOKING_DATE_FORMAT),
      checkout: today.plus({ days: 3 }).toFormat(BOOKING_DATE_FORMAT),
      ...bookingDatesOverride,
    },
  };
}

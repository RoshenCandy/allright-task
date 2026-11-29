/** Default guest fields used by {@link createBookingData}. */
export enum BookingGuest {
  FIRSTNAME = 'John',
  LASTNAME = 'Doe',
  ADDITIONAL_NEEDS = 'Breakfast',
}

/** Create-booking string field overrides (happy path under test). */
export enum BookingCreate {
  FIRSTNAME = 'Alice',
  LASTNAME = 'Wonder',
  ADDITIONAL_NEEDS = 'Breakfast',
}

/** Unique guest names for filter/search by firstname + lastname. */
export enum BookingSearch {
  FIRSTNAME = 'UniqueSearchFn',
  LASTNAME = 'UniqueSearchLn',
}

/** Full-update string field overrides. */
export enum BookingUpdate {
  FIRSTNAME = 'Alicia',
  LASTNAME = 'Updated',
  ADDITIONAL_NEEDS = 'Late checkout',
}

/** Partial-update string field overrides. */
export enum BookingPatch {
  FIRSTNAME = 'Patched',
}

/**
 * Incomplete create payloads for negative contract cases.
 * Nested structures stay as typed objects (not enums).
 */
export const BOOKING_INVALID_CREATE = {
  MISSING_FIRSTNAME: {
    lastname: 'Doe',
    totalprice: 100,
    depositpaid: true,
    bookingdates: {
      checkin: '2026-12-01',
      checkout: '2026-12-05',
    },
  },
  MISSING_BOOKINGDATES: {
    firstname: 'Jane',
    lastname: 'Doe',
    totalprice: 100,
    depositpaid: true,
  },
} as const;

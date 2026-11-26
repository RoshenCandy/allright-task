export const BOOKING_CREATE = {
  FIRSTNAME: 'Alice',
  LASTNAME: 'Wonder',
  TOTALPRICE: 120,
  ADDITIONAL_NEEDS: 'Breakfast',
} as const;

export const BOOKING_UPDATE = {
  FIRSTNAME: 'Alicia',
  LASTNAME: 'Updated',
  TOTALPRICE: 250,
  ADDITIONAL_NEEDS: 'Late checkout',
} as const;

export const BOOKING_PATCH = {
  FIRSTNAME: 'Patched',
  TOTALPRICE: 321,
} as const;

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

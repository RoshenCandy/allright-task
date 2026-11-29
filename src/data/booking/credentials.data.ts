export type BookingAuthCredentials = {
  username: string;
  password: string;
};

/** Restful Booker auth credentials (public sandbox defaults). */
export const BookingCredentials: BookingAuthCredentials = {
  username: 'admin',
  password: 'password123',
};

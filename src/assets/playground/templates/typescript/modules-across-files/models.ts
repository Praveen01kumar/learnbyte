// Types only. TypeScript erases this file's exports at runtime, but the import is still checked.

export interface Movie {
  id: string;
  title: string;
  minutes: number;
}

export type SeatClass = 'standard' | 'premium' | 'recliner';

export interface Showing {
  movie: Movie;
  screen: number;
  startsAt: string;
  seatClass: SeatClass;
}

export interface Booking {
  showing: Showing;
  seats: string[];
}

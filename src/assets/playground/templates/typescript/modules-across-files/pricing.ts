import type { Booking, SeatClass, Showing } from './models';

export const DEFAULT_TAX_RATE = 0.18;

const BASE_PRICE: Record<SeatClass, number> = {
  standard: 150,
  premium: 220,
  recliner: 380,
};

// Evening shows cost 20% more. The check compares plain strings, which is fine for HH:MM.
export function seatPrice(showing: Showing): number {
  const evening = showing.startsAt >= '18:00';
  const base = BASE_PRICE[showing.seatClass];
  return evening ? base * 1.2 : base;
}

export function totalFor(booking: Booking, taxRate: number = DEFAULT_TAX_RATE): number {
  const subtotal = seatPrice(booking.showing) * booking.seats.length;
  return Math.round(subtotal * (1 + taxRate) * 100) / 100;
}

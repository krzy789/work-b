import type { Booking } from "@rezerwo/api-client";

/**
 * The room's confirmed booking with the earliest start that has not ended at `now` (epoch ms).
 * A booking in progress still counts; one ending exactly at `now` does not.
 */
export function nextBookingFor(roomId: string, bookings: Booking[], now: number): Booking | undefined {
  let next: Booking | undefined;
  for (const booking of bookings) {
    if (booking.roomId !== roomId || booking.status !== "confirmed" || Date.parse(booking.endsAt) <= now) continue;
    if (!next || Date.parse(booking.startsAt) < Date.parse(next.startsAt)) next = booking;
  }
  return next;
}

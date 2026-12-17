import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { nextBookingFor } from "../components/next-booking";

const now = Date.parse("2026-12-17T12:00:00Z");

function booking(id: string, startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id, roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: "Spotkanie", attendees: 2, status: "confirmed", ...overrides };
}

describe("nextBookingFor", () => {
  it("returns undefined when the room has no bookings", () => {
    expect(nextBookingFor("1", [], now)).toBeUndefined();
  });

  it("picks the earliest upcoming booking regardless of input order", () => {
    const later = booking("later", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z");
    const earliest = booking("earliest", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    const middle = booking("middle", "2026-12-18T13:00:00Z", "2026-12-18T14:00:00Z");
    expect(nextBookingFor("1", [later, middle, earliest], now)?.id).toBe("earliest");
  });

  it("compares instants, not strings with different offsets", () => {
    const offset = booking("offset", "2026-12-18T10:30:00+01:00", "2026-12-18T11:30:00+01:00"); // 09:30Z
    const utc = booking("utc", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z");
    expect(nextBookingFor("1", [utc, offset], now)?.id).toBe("offset");
  });

  it("skips an earlier cancelled booking", () => {
    const cancelled = booking("cancelled", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" });
    const confirmed = booking("confirmed", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z");
    expect(nextBookingFor("1", [cancelled, confirmed], now)?.id).toBe("confirmed");
  });

  it("keeps a booking that is in progress", () => {
    const ongoing = booking("ongoing", "2026-12-17T11:30:00Z", "2026-12-17T12:30:00Z");
    const upcoming = booking("upcoming", "2026-12-17T13:00:00Z", "2026-12-17T14:00:00Z");
    expect(nextBookingFor("1", [upcoming, ongoing], now)?.id).toBe("ongoing");
  });

  it("skips finished bookings, including one that ends exactly now", () => {
    const finished = booking("finished", "2026-11-23T09:00:00Z", "2026-11-23T10:00:00Z");
    const endsNow = booking("ends-now", "2026-12-17T11:00:00Z", "2026-12-17T12:00:00Z");
    expect(nextBookingFor("1", [finished, endsNow], now)).toBeUndefined();
  });

  it("counts a booking that starts exactly now", () => {
    const startsNow = booking("starts-now", "2026-12-17T12:00:00Z", "2026-12-17T13:00:00Z");
    expect(nextBookingFor("1", [startsNow], now)?.id).toBe("starts-now");
  });

  it("ignores bookings of other rooms", () => {
    const other = booking("other", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { roomId: "2", roomName: "Odra" });
    const own = booking("own", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z");
    expect(nextBookingFor("1", [other, own], now)?.id).toBe("own");
    expect(nextBookingFor("3", [other, own], now)).toBeUndefined();
  });
});

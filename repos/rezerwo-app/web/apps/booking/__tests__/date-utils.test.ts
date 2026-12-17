import { describe, expect, it } from "vitest";
import { formatBookingRange, formatBookingSlot, formatBookingTime, toOfficeDate } from "@rezerwo/date-utils";
describe("booking date utilities", () => {
  it("formats a booking time and range", () => {
    expect(formatBookingTime("2026-01-15T13:00:00.000Z")).toMatch(/13:00|14:00/);
    expect(formatBookingRange("2026-01-15T13:00:00.000Z", "2026-01-15T14:30:00.000Z")).toMatch(/13:00|14:00/);
  });
  it("converts a timestamp to the office calendar date", () => { expect(toOfficeDate("2026-01-15T23:30:00.000Z", "Europe/Warsaw")).toBe("2026-01-16"); });
  it("formats a booking slot in the office time zone", () => {
    expect(formatBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon")).toBe("18 gru, 10:00–11:00");
    expect(formatBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Warsaw")).toBe("18 gru, 11:00–12:00");
  });
  it("follows daylight saving time of the office", () => {
    expect(formatBookingSlot("2026-07-15T08:00:00Z", "2026-07-15T09:30:00Z", "Europe/Warsaw")).toBe("15 lip, 10:00–11:30");
    expect(formatBookingSlot("2026-07-15T08:00:00Z", "2026-07-15T09:30:00Z", "Europe/Lisbon")).toBe("15 lip, 09:00–10:30");
  });
  it("takes the day from the office time zone, not UTC", () => {
    expect(formatBookingSlot("2026-12-17T23:30:00Z", "2026-12-18T00:00:00Z", "Europe/Warsaw")).toBe("18 gru, 00:30–01:00");
    expect(formatBookingSlot("2026-12-17T23:30:00Z", "2026-12-18T00:00:00Z", "Europe/Lisbon")).toBe("17 gru, 23:30–00:00");
    expect(formatBookingSlot("2026-12-18T10:00:00+01:00", "2026-12-18T11:00:00+01:00", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
  });
});

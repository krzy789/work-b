import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Booking, Room } from "@rezerwo/api-client";
import AdminPage from "../components/AdminPage";

const rooms: Room[] = [
  { id: "1", name: "Wisła", office: "Warszawa", capacity: 12, equipment: ["projektor"], hourlyRateMinor: 12000, weeklyBookingCount: 0 },
  { id: "2", name: "Odra", office: "Warszawa", capacity: 8, equipment: null, hourlyRateMinor: 8000, weeklyBookingCount: 0 },
  { id: "3", name: "Warta", office: "Warszawa", capacity: 6, equipment: null, hourlyRateMinor: 6000, weeklyBookingCount: 0 },
  { id: "7", name: "Tejo", office: "Lizbona", capacity: 10, equipment: null, hourlyRateMinor: 10000, weeklyBookingCount: 0 },
  { id: "8", name: "Douro", office: "Lizbona", capacity: 6, equipment: null, hourlyRateMinor: 6000, weeklyBookingCount: 0 },
];

function booking(id: string, roomId: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed"): Booking {
  const room = rooms.find((item) => item.id === roomId)!;
  return { id, roomId, roomName: room.name, office: room.office, startsAt, endsAt, title: "Spotkanie", attendees: 2, status };
}

const bookings: Booking[] = [
  booking("w-cancelled", "1", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "cancelled"),
  booking("w-later", "1", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
  booking("o-ongoing", "2", "2026-12-17T11:30:00Z", "2026-12-17T12:30:00Z"),
  booking("o-next", "2", "2026-12-17T14:00:00Z", "2026-12-17T15:00:00Z"),
  booking("wa-past", "3", "2026-11-23T09:00:00Z", "2026-11-23T10:00:00Z"),
  booking("t-next", "7", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z"),
];

vi.mock("@rezerwo/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rezerwo/api-client")>()),
  getRooms: vi.fn(async () => rooms),
  getBookings: vi.fn(async () => bookings),
}));

function roomsTable() {
  const card = screen.getByRole("heading", { name: "Sale biura" }).closest("section")!;
  return within(card as HTMLElement).getByRole("table");
}

function nextBookingCell(roomName: string) {
  const row = within(roomsTable()).getByRole("row", { name: new RegExp(roomName) });
  return within(row).getAllByRole("cell").at(-1)!;
}

describe("admin rooms table", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-17T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("adds the next booking as the last column and keeps the others", async () => {
    render(<AdminPage />);
    await screen.findByText("Wisła", { selector: ".cell-room" });
    expect(within(roomsTable()).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
  });

  it("shows the next confirmed booking in office time or 'brak'", async () => {
    render(<AdminPage />);
    await screen.findByText("Wisła", { selector: ".cell-room" });
    expect(nextBookingCell("Wisła")).toHaveTextContent("19 gru, 12:00–13:00");
    expect(nextBookingCell("Odra")).toHaveTextContent("17 gru, 12:30–13:30");
    expect(nextBookingCell("Warta")).toHaveTextContent(/^brak$/);
  });

  it("uses the Lisbon time zone for Lisbon rooms and keeps the opening moment", async () => {
    render(<AdminPage />);
    await screen.findByText("Wisła", { selector: ".cell-room" });
    vi.setSystemTime(new Date("2026-12-20T12:00:00Z"));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nextBookingCell("Tejo")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nextBookingCell("Douro")).toHaveTextContent(/^brak$/);
  });
});

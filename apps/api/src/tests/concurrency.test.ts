import "dotenv/config";
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { events, bookings, defaultPricingRules } from "@repo/database";
import { createTestServices } from "../test/test-helpers";

const { db, bookingService } = createTestServices();

describe("Concurrent Bookings", () => {
  let eventId: string;

  beforeAll(async () => {
    const [event] = await db
      .insert(events)
      .values({
        name: "Concurrency Test Event",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        venue: "Test Arena",
        description: "Test event for concurrency",
        totalTickets: 10,
        bookedTickets: 9,
        basePrice: "50.00",
        currentPrice: "50.00",
        floorPrice: "40.00",
        ceilingPrice: "100.00",
        pricingRules: defaultPricingRules,
      })
      .returning();

    if (!event) throw new Error("Failed to create test event");
    eventId = event.id;
  });

  afterAll(async () => {
    if (eventId) {
      await db.delete(bookings).where(eq(bookings.eventId, eventId));
      await db.delete(events).where(eq(events.id, eventId));
    }
  });

  it("prevents overbooking of last ticket", async () => {
    const attempts = await Promise.allSettled([
      bookingService.createBooking(eventId, "user-a@test.com", 1),
      bookingService.createBooking(eventId, "user-b@test.com", 1),
    ]);

    const fulfilled = attempts.filter((r) => r.status === "fulfilled");
    const rejected = attempts.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, eventId));

    expect(event?.bookedTickets).toBe(10);
    expect(event?.totalTickets).toBe(10);
  });
});

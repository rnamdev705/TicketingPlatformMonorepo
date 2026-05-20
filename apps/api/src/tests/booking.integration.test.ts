import "dotenv/config";
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { events, bookings, defaultPricingRules } from "@repo/database";
import { createTestServices } from "../test/test-helpers";

const { db, bookingService, eventsService, pricingService } = createTestServices();

describe("Booking Flow Integration", () => {
  let eventId: string;

  beforeAll(async () => {
    const [event] = await db
      .insert(events)
      .values({
        name: "Integration Test Event",
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        venue: "Integration Hall",
        description: "Integration test",
        totalTickets: 50,
        bookedTickets: 0,
        basePrice: "100.00",
        currentPrice: "100.00",
        floorPrice: "80.00",
        ceilingPrice: "250.00",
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

  it("completes flow from price calculation to booking confirmation", async () => {
    const eventBefore = await eventsService.getEventById(eventId);
    expect(eventBefore).not.toBeNull();
    expect(eventBefore!.currentPrice).toBeGreaterThan(0);

    const quantity = 2;
    const result = await bookingService.createBooking(
      eventId,
      "integration@test.com",
      quantity,
    );

    expect(result.booking.quantity).toBe(quantity);
    expect(result.booking.pricePaid).toBe(
      Math.round(result.unitPrice * quantity * 100) / 100,
    );

    const eventAfter = await eventsService.getEventById(eventId);
    expect(eventAfter!.bookedTickets).toBe(quantity);
    expect(eventAfter!.ticketsRemaining).toBe(50 - quantity);

    const [rawEvent] = await db
      .select()
      .from(events)
      .where(eq(events.id, eventId));

    const breakdown = pricingService.getPriceBreakdown(rawEvent!, 1);
    expect(eventAfter!.currentPrice).toBe(breakdown.currentPrice);
  });
});

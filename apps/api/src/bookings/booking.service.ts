import { HttpStatus, Injectable } from "@nestjs/common";
import { and, eq, gte, sql } from "drizzle-orm";
import { bookings, events } from "@repo/database";
import { BookingException } from "../common/exceptions/booking.exception";
import { PricingService } from "../pricing/pricing.service";

@Injectable()
export class BookingService {
  constructor(private readonly pricingService: PricingService) {}

  private get db() {
    return this.pricingService.getDb();
  }

  async createBooking(eventId: string, userEmail: string, quantity: number) {
    if (!userEmail?.includes("@")) {
      throw new BookingException("Valid userEmail is required");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BookingException("Quantity must be a positive integer");
    }

    return this.db.transaction(async (tx) => {
      const [event] = await tx
        .select()
        .from(events)
        .where(eq(events.id, eventId))
        .for("update");

      if (!event) {
        throw new BookingException("Event not found", HttpStatus.NOT_FOUND);
      }

      const remaining = event.totalTickets - event.bookedTickets;
      if (quantity > remaining) {
        throw new BookingException(
          `Only ${remaining} ticket(s) remaining`,
          HttpStatus.CONFLICT,
        );
      }

      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const [hourResult] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(bookings)
        .where(
          and(eq(bookings.eventId, eventId), gte(bookings.createdAt, oneHourAgo)),
        );
      const bookingsLastHour = hourResult?.count ?? 0;
      const breakdown = this.pricingService.getPriceBreakdown(
        event,
        bookingsLastHour,
      );
      const unitPrice = breakdown.currentPrice;
      const totalPrice = Math.round(unitPrice * quantity * 100) / 100;

      const [booking] = await tx
        .insert(bookings)
        .values({
          eventId,
          userEmail,
          quantity,
          pricePaid: totalPrice.toFixed(2),
        })
        .returning();

      const newBookedCount = event.bookedTickets + quantity;
      const updatedBreakdown = this.pricingService.getPriceBreakdown(
        { ...event, bookedTickets: newBookedCount },
        bookingsLastHour + 1,
      );

      await tx
        .update(events)
        .set({
          bookedTickets: newBookedCount,
          currentPrice: updatedBreakdown.currentPrice.toFixed(2),
        })
        .where(eq(events.id, eventId));

      if (!booking) {
        throw new BookingException(
          "Failed to create booking",
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return {
        booking: {
          id: booking.id,
          eventId: booking.eventId,
          userEmail: booking.userEmail,
          quantity: booking.quantity,
          pricePaid: parseFloat(booking.pricePaid),
          createdAt: booking.createdAt.toISOString(),
        },
        unitPrice,
        currentPriceAfterBooking: updatedBreakdown.currentPrice,
      };
    });
  }

  async listBookings(eventId?: string, userEmail?: string) {
    const conditions = [];
    if (eventId) conditions.push(eq(bookings.eventId, eventId));
    if (userEmail) conditions.push(eq(bookings.userEmail, userEmail));

    const rows =
      conditions.length > 0
        ? await this.db
            .select()
            .from(bookings)
            .where(and(...conditions))
        : await this.db.select().from(bookings);

    return rows.map((b) => ({
      id: b.id,
      eventId: b.eventId,
      userEmail: b.userEmail,
      quantity: b.quantity,
      pricePaid: parseFloat(b.pricePaid),
      createdAt: b.createdAt.toISOString(),
    }));
  }
}

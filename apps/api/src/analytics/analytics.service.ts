import { Injectable } from "@nestjs/common";
import { eq, sql } from "drizzle-orm";
import { bookings, events } from "@repo/database";
import { EventsService } from "../events/events.service";
import { PricingService } from "../pricing/pricing.service";

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly pricingService: PricingService,
    private readonly eventsService: EventsService,
  ) {}

  async getEventAnalytics(eventId: string) {
    const event = await this.eventsService.getEventById(eventId);
    if (!event) return null;

    const db = this.pricingService.getDb();
    const [stats] = await db
      .select({
        totalSold: sql<number>`coalesce(sum(${bookings.quantity}), 0)::int`,
        revenue: sql<number>`coalesce(sum(${bookings.pricePaid}::numeric), 0)::float`,
        bookingCount: sql<number>`count(*)::int`,
      })
      .from(bookings)
      .where(eq(bookings.eventId, eventId));

    const totalSold = stats?.totalSold ?? 0;
    const revenue = stats?.revenue ?? 0;
    const averagePrice = totalSold > 0 ? revenue / totalSold : 0;

    return {
      eventId: event.id,
      eventName: event.name,
      totalSold,
      revenue: Math.round(revenue * 100) / 100,
      averagePrice: Math.round(averagePrice * 100) / 100,
      remaining: event.ticketsRemaining,
      currentPrice: event.currentPrice,
    };
  }

  async getSummary() {
    const db = this.pricingService.getDb();
    const allEvents = await db.select().from(events);
    const [bookingStats] = await db
      .select({
        totalBookings: sql<number>`count(*)::int`,
        totalTicketsSold: sql<number>`coalesce(sum(${bookings.quantity}), 0)::int`,
        totalRevenue: sql<number>`coalesce(sum(${bookings.pricePaid}::numeric), 0)::float`,
      })
      .from(bookings);

    const upcomingEvents = allEvents.filter((e) => e.date > new Date()).length;

    return {
      totalEvents: allEvents.length,
      upcomingEvents,
      totalBookings: bookingStats?.totalBookings ?? 0,
      totalTicketsSold: bookingStats?.totalTicketsSold ?? 0,
      totalRevenue: Math.round((bookingStats?.totalRevenue ?? 0) * 100) / 100,
    };
  }
}

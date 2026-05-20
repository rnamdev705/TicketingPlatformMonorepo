import { Inject, Injectable } from "@nestjs/common";
import { and, eq, gte, sql } from "drizzle-orm";
import {
  bookings,
  type Database,
  type Event,
  type PricingRulesConfig,
} from "@repo/database";
import {
  calculatePrice,
  parsePricingWeightsFromEnv,
  type PriceBreakdown,
} from "@repo/pricing";
import { DATABASE } from "../database/database.module";

@Injectable()
export class PricingService {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  private toNumber(value: string | number): number {
    return typeof value === "number" ? value : parseFloat(value);
  }

  async countBookingsLastHour(eventId: string): Promise<number> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const [result] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(bookings)
      .where(
        and(eq(bookings.eventId, eventId), gte(bookings.createdAt, oneHourAgo)),
      );
    return result?.count ?? 0;
  }

  getPriceBreakdown(
    event: Event,
    bookingsLastHour: number,
    now = new Date(),
  ): PriceBreakdown {
    return calculatePrice({
      basePrice: this.toNumber(event.basePrice),
      floorPrice: this.toNumber(event.floorPrice),
      ceilingPrice: this.toNumber(event.ceilingPrice),
      eventDate: event.date,
      now,
      totalTickets: event.totalTickets,
      bookedTickets: event.bookedTickets,
      bookingsLastHour,
      pricingRules: event.pricingRules as PricingRulesConfig,
      weights: parsePricingWeightsFromEnv(),
    });
  }

  async getEventWithPricing(event: Event) {
    const bookingsLastHour = await this.countBookingsLastHour(event.id);
    const breakdown = this.getPriceBreakdown(event, bookingsLastHour);
    const remaining = event.totalTickets - event.bookedTickets;

    return {
      ...this.serializeEvent(event),
      currentPrice: breakdown.currentPrice,
      ticketsRemaining: remaining,
      priceBreakdown: breakdown,
    };
  }

  serializeEvent(event: Event) {
    return {
      id: event.id,
      name: event.name,
      date: event.date.toISOString(),
      venue: event.venue,
      description: event.description,
      totalTickets: event.totalTickets,
      bookedTickets: event.bookedTickets,
      basePrice: this.toNumber(event.basePrice),
      currentPrice: this.toNumber(event.currentPrice),
      floorPrice: this.toNumber(event.floorPrice),
      ceilingPrice: this.toNumber(event.ceilingPrice),
      pricingRules: event.pricingRules,
      createdAt: event.createdAt.toISOString(),
    };
  }

  getDb() {
    return this.db;
  }
}

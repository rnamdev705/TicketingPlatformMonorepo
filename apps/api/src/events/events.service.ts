import { Inject, Injectable } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import {
  events,
  type Database,
  type NewEvent,
  type PricingRulesConfig,
} from "@repo/database";
import { PricingService } from "../pricing/pricing.service";
import { DATABASE } from "../database/database.module";

const defaultPricingRules: PricingRulesConfig = {
  time: {
    thresholds: [
      { daysUntilMax: 30, adjustment: 0 },
      { daysUntilMax: 7, adjustment: 0.2 },
      { daysUntilMax: 1, adjustment: 0.5 },
    ],
  },
  demand: {
    bookingsPerHourThreshold: 10,
    adjustment: 0.15,
  },
  inventory: {
    remainingPercentThreshold: 0.2,
    adjustment: 0.25,
  },
};

@Injectable()
export class EventsService {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    private readonly pricingService: PricingService,
  ) {}

  async listEvents() {
    const rows = await this.db
      .select()
      .from(events)
      .orderBy(desc(events.date));

    return Promise.all(rows.map((e) => this.pricingService.getEventWithPricing(e)));
  }

  async getEventById(id: string) {
    const [event] = await this.db.select().from(events).where(eq(events.id, id));
    if (!event) return null;
    return this.pricingService.getEventWithPricing(event);
  }

  async createEvent(data: {
    name: string;
    date: string;
    venue: string;
    description: string;
    totalTickets: number;
    basePrice: number;
    floorPrice: number;
    ceilingPrice: number;
    pricingRules?: PricingRulesConfig;
  }) {
    const basePriceStr = data.basePrice.toFixed(2);
    const insert: NewEvent = {
      name: data.name,
      date: new Date(data.date),
      venue: data.venue,
      description: data.description,
      totalTickets: data.totalTickets,
      bookedTickets: 0,
      basePrice: basePriceStr,
      currentPrice: basePriceStr,
      floorPrice: data.floorPrice.toFixed(2),
      ceilingPrice: data.ceilingPrice.toFixed(2),
      pricingRules: data.pricingRules ?? defaultPricingRules,
    };

    const [event] = await this.db.insert(events).values(insert).returning();
    if (!event) throw new Error("Failed to create event");
    return this.pricingService.getEventWithPricing(event);
  }
}

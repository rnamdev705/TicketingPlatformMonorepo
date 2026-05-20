import { createDb, type Database } from "@repo/database";
import { BookingService } from "../bookings/booking.service";
import { EventsService } from "../events/events.service";
import { PricingService } from "../pricing/pricing.service";

export function createTestDb(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required for tests");
  return createDb(url);
}

export function createTestServices(db: Database = createTestDb()) {
  const pricingService = new PricingService(db);
  const bookingService = new BookingService(pricingService);
  const eventsService = new EventsService(db, pricingService);
  return { db, pricingService, bookingService, eventsService };
}

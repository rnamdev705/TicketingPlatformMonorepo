import { createDb } from "./client.js";
import { bookings, events } from "./schema.js";
import { getSampleEvents } from "./seed-data.js";

export async function runSeed(connectionString?: string) {
  const url = connectionString ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required");
  }

  const db = createDb(url);
  await db.delete(bookings);
  await db.delete(events);
  return db.insert(events).values(getSampleEvents()).returning();
}

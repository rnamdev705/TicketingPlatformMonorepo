import "dotenv/config";
import { runSeed } from "./seed.js";

runSeed()
  .then((inserted) => {
    console.log(`Seeded ${inserted.length} events.`);
    for (const event of inserted) {
      console.log(`  - ${event.name} (${event.id})`);
    }
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });

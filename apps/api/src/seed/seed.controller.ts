import { Controller, Post } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { runSeed } from "@repo/database";
import { CacheService } from "../cache/cache.service";

@Controller("seed")
export class SeedController {
  constructor(
    private readonly config: ConfigService,
    private readonly cacheService: CacheService,
  ) {}

  @Post()
  async seed() {
    const databaseUrl = this.config.get<string>("databaseUrl");
    const events = await runSeed(databaseUrl);
    await this.cacheService.invalidateAllEventCaches();
    return {
      message: "Database seeded successfully",
      count: events.length,
    };
  }
}

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import appConfig from "./config/app.config";
import { AnalyticsModule } from "./analytics/analytics.module";
import { BookingsModule } from "./bookings/bookings.module";
import { CacheModule } from "./cache/cache.module";
import { DatabaseModule } from "./database/database.module";
import { EventsModule } from "./events/events.module";
import { HealthController } from "./health/health.controller";
import { SeedModule } from "./seed/seed.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
    }),
    DatabaseModule,
    CacheModule,
    EventsModule,
    BookingsModule,
    AnalyticsModule,
    SeedModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

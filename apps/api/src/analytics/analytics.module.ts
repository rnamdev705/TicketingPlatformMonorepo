import { Module } from "@nestjs/common";
import { EventsModule } from "../events/events.module";
import { PricingModule } from "../pricing/pricing.module";
import { AnalyticsController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";

@Module({
  imports: [PricingModule, EventsModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}

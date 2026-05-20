import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";

@Controller("analytics")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("events/:id")
  async getEventAnalytics(@Param("id") id: string) {
    const data = await this.analyticsService.getEventAnalytics(id);
    if (!data) {
      throw new NotFoundException({ error: "Event not found" });
    }
    return data;
  }

  @Get("summary")
  getSummary() {
    return this.analyticsService.getSummary();
  }
}

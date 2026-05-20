import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { PricingRulesConfig } from "@repo/database";
import type { Response } from "express";
import { CacheService } from "../cache/cache.service";
import { AdminApiKeyGuard } from "../common/guards/admin-api-key.guard";
import { EventsService } from "./events.service";

@Controller("events")
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly cacheService: CacheService,
  ) {}

  @Get()
  async list(@Res({ passthrough: true }) res: Response) {
    if (this.cacheService.isEnabled()) {
      const cached = await this.cacheService.getJson<
        Awaited<ReturnType<EventsService["listEvents"]>>
      >("events:list");
      if (cached) {
        res.set("x-cache", "HIT");
        return cached;
      }
    }

    const data = await this.eventsService.listEvents();
    await this.cacheService.setJson("events:list", data);
    res.set("x-cache", "MISS");
    return data;
  }

  @Get(":id")
  async getOne(
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cacheKey = `events:${id}`;
    if (this.cacheService.isEnabled()) {
      const cached = await this.cacheService.getJson<
        Awaited<ReturnType<EventsService["getEventById"]>>
      >(cacheKey);
      if (cached) {
        res.set("x-cache", "HIT");
        return cached;
      }
    }

    const event = await this.eventsService.getEventById(id);
    if (!event) {
      throw new NotFoundException({ error: "Event not found" });
    }

    await this.cacheService.setJson(cacheKey, event);
    res.set("x-cache", "MISS");
    return event;
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  async create(
    @Body()
    body: {
      name: string;
      date: string;
      venue: string;
      description: string;
      totalTickets: number;
      basePrice: number;
      floorPrice?: number;
      ceilingPrice?: number;
      pricingRules?: PricingRulesConfig;
    },
  ) {
    const {
      name,
      date,
      venue,
      description,
      totalTickets,
      basePrice,
      floorPrice,
      ceilingPrice,
      pricingRules,
    } = body;

    if (!name || !date || !venue || !description || !totalTickets || !basePrice) {
      throw new BadRequestException({ error: "Missing required fields" });
    }

    const event = await this.eventsService.createEvent({
      name,
      date,
      venue,
      description,
      totalTickets: Number(totalTickets),
      basePrice: Number(basePrice),
      floorPrice: Number(floorPrice ?? basePrice * 0.7),
      ceilingPrice: Number(ceilingPrice ?? basePrice * 2),
      pricingRules,
    });

    await this.cacheService.invalidateEventCaches(event.id);
    return event;
  }
}

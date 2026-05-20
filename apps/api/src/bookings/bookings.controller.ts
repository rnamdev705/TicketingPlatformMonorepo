import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
} from "@nestjs/common";
import { CacheService } from "../cache/cache.service";
import { BookingService } from "./booking.service";

@Controller("bookings")
export class BookingsController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly cacheService: CacheService,
  ) {}

  @Post()
  async create(
    @Body() body: { eventId: string; userEmail: string; quantity: number },
  ) {
    const { eventId, userEmail, quantity } = body;
    if (!eventId || !userEmail || quantity === undefined) {
      throw new BadRequestException({
        error: "eventId, userEmail, and quantity are required",
      });
    }
    const result = await this.bookingService.createBooking(
      eventId,
      userEmail,
      Number(quantity),
    );
    await this.cacheService.invalidateEventCaches(eventId);
    return result;
  }

  @Get()
  list(
    @Query("eventId") eventId?: string,
    @Query("userEmail") userEmail?: string,
  ) {
    return this.bookingService.listBookings(eventId, userEmail);
  }
}

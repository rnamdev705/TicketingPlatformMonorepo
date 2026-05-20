import { Module } from "@nestjs/common";
import { PricingModule } from "../pricing/pricing.module";
import { BookingService } from "./booking.service";
import { BookingsController } from "./bookings.controller";

@Module({
  imports: [PricingModule],
  controllers: [BookingsController],
  providers: [BookingService],
  exports: [BookingService],
})
export class BookingsModule {}

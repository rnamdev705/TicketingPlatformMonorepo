"use server";

import { redirect } from "next/navigation";
import { createBooking } from "../../../lib/api";

export type BookingFormState = {
  error?: string;
};

export async function bookTicketsAction(
  _prevState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const eventId = formData.get("eventId") as string;
  const userEmail = formData.get("userEmail") as string;
  const quantity = Number(formData.get("quantity"));

  if (!eventId || !userEmail || !quantity) {
    return { error: "All fields are required" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
    return { error: "Please enter a valid email address" };
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return { error: "Please select a valid ticket quantity" };
  }

  let result;
  try {
    result = await createBooking(eventId, userEmail, quantity);
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Booking failed",
    };
  }

  const params = new URLSearchParams({
    bookingId: result.booking.id,
    eventId,
    email: userEmail,
    quantity: String(quantity),
    pricePaid: String(result.booking.pricePaid),
    unitPrice: String(result.unitPrice),
    currentPrice: String(result.currentPriceAfterBooking),
  });

  redirect(`/bookings/success?${params.toString()}`);
}

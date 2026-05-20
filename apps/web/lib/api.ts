const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function handleApiResponse<T>(
  res: Response,
  fallbackError: string,
): Promise<T> {
  let data: unknown;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : fallbackError;
    throw new Error(message);
  }

  return data as T;
}

export type PriceBreakdown = {
  basePrice: number;
  adjustments: {
    time: { rate: number; weighted: number };
    demand: { rate: number; weighted: number };
    inventory: { rate: number; weighted: number };
  };
  totalAdjustmentRate: number;
  rawPrice: number;
  currentPrice: number;
};

export type Event = {
  id: string;
  name: string;
  date: string;
  venue: string;
  description: string;
  totalTickets: number;
  bookedTickets: number;
  basePrice: number;
  currentPrice: number;
  floorPrice: number;
  ceilingPrice: number;
  ticketsRemaining: number;
  priceBreakdown?: PriceBreakdown;
};

export type Booking = {
  id: string;
  eventId: string;
  userEmail: string;
  quantity: number;
  pricePaid: number;
  createdAt: string;
};

export type BookingResult = {
  booking: Booking;
  unitPrice: number;
  currentPriceAfterBooking: number;
};

export type EventAnalytics = {
  eventId: string;
  eventName: string;
  totalSold: number;
  revenue: number;
  averagePrice: number;
  remaining: number;
  currentPrice: number;
};

export type AnalyticsSummary = {
  totalEvents: number;
  upcomingEvents: number;
  totalBookings: number;
  totalTicketsSold: number;
  totalRevenue: number;
};

export async function fetchEvents(): Promise<Event[]> {
  const res = await fetch(`${API_URL}/events`, { next: { revalidate: 0 } });
  return handleApiResponse<Event[]>(res, "Failed to fetch events");
}

export async function fetchEvent(id: string): Promise<Event> {
  const res = await fetch(`${API_URL}/events/${id}`, { next: { revalidate: 0 } });
  return handleApiResponse<Event>(res, "Event not found");
}

export async function fetchEventAnalytics(id: string): Promise<EventAnalytics> {
  const res = await fetch(`${API_URL}/analytics/events/${id}`, {
    next: { revalidate: 0 },
  });
  return handleApiResponse<EventAnalytics>(res, "Failed to fetch event analytics");
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const res = await fetch(`${API_URL}/analytics/summary`, {
    next: { revalidate: 0 },
  });
  return handleApiResponse<AnalyticsSummary>(res, "Failed to fetch analytics summary");
}

export async function createBooking(
  eventId: string,
  userEmail: string,
  quantity: number,
): Promise<BookingResult> {
  const res = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventId, userEmail, quantity }),
  });
  return handleApiResponse<BookingResult>(res, "Booking failed");
}

export async function fetchBookingsByEmail(email: string): Promise<Booking[]> {
  const res = await fetch(
    `${API_URL}/bookings?userEmail=${encodeURIComponent(email)}`,
    { cache: "no-store" },
  );
  return handleApiResponse<Booking[]>(res, "Failed to fetch bookings");
}

export async function fetchEventsForBookings(
  bookings: Booking[],
): Promise<Map<string, Event>> {
  const map = new Map<string, Event>();
  await Promise.all(
    bookings.map(async (b) => {
      if (!map.has(b.eventId)) {
        const event = await fetchEvent(b.eventId);
        map.set(b.eventId, event);
      }
    }),
  );
  return map;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateStr));
}

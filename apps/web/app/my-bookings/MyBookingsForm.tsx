"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "../components/Alert";
import {
  fetchBookingsByEmail,
  fetchEventsForBookings,
  formatCurrency,
  formatDate,
  type Booking,
  type Event,
} from "../../lib/api";

export function MyBookingsForm() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<Map<string, Event>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    setSearched(true);
    try {
      const data = await fetchBookingsByEmail(email);
      setBookings(data);
      const eventMap = await fetchEventsForBookings(data);
      setEvents(eventMap);

      if (data.length === 0) {
        setSuccessMessage(null);
      } else {
        setSuccessMessage(
          `Found ${data.length} booking${data.length === 1 ? "" : "s"} for ${email}`,
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load bookings",
      );
      setBookings([]);
      setSuccessMessage(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="flex-1 px-3 py-2 rounded-md bg-slate-900/50 border border-slate-600 text-slate-100 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors"
        >
          {loading ? "Loading..." : "Search"}
        </button>
      </form>

      {error && (
        <Alert variant="error" title="Could not load bookings" className="mb-4">
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert variant="success" title="Bookings loaded" className="mb-4">
          {successMessage}
        </Alert>
      )}

      {searched && bookings.length === 0 && !error && (
        <Alert variant="info" className="mb-4">
          No bookings found for this email.
        </Alert>
      )}

      <ul className="space-y-4">
        {bookings.map((booking) => {
          const event = events.get(booking.eventId);
          const currentTotal = event
            ? event.currentPrice * booking.quantity
            : null;
          const diff =
            currentTotal !== null ? currentTotal - booking.pricePaid : null;

          return (
            <li
              key={booking.id}
              className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6"
            >
              <h2 className="text-lg text-slate-100 mb-1">
                {event?.name ?? "Event"}
              </h2>
              {event && (
                <p className="text-sm text-slate-500 mb-3">
                  {event.venue} · {formatDate(event.date)}
                </p>
              )}
              <div className="grid sm:grid-cols-2 gap-2 text-sm">
                <p className="text-slate-400">
                  Tickets: <span className="text-slate-200">{booking.quantity}</span>
                </p>
                <p className="text-slate-400">
                  Paid:{" "}
                  <span className="text-emerald-400">
                    {formatCurrency(booking.pricePaid)}
                  </span>
                </p>
                {currentTotal !== null && (
                  <>
                    <p className="text-slate-400">
                      Current total:{" "}
                      <span className="text-slate-200">
                        {formatCurrency(currentTotal)}
                      </span>
                    </p>
                    <p className="text-slate-400">
                      {diff! > 0 ? (
                        <span className="text-amber-400">
                          +{formatCurrency(diff!)} vs your price
                        </span>
                      ) : diff! < 0 ? (
                        <span className="text-emerald-400">
                          You saved {formatCurrency(Math.abs(diff!))}
                        </span>
                      ) : (
                        <span className="text-slate-500">Same as current price</span>
                      )}
                    </p>
                  </>
                )}
              </div>
              {event && (
                <Link
                  href={`/events/${event.id}`}
                  className="inline-block mt-4 text-sm text-emerald-400 hover:underline"
                >
                  View event →
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

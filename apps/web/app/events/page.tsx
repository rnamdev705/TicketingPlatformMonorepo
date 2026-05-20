import Link from "next/link";
import { Alert } from "../components/Alert";
import { Header } from "../components/Header";
import { fetchEvents, formatCurrency, formatDate, type Event } from "../../lib/api";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  let events: Event[] = [];
  let error: string | null = null;

  try {
    events = await fetchEvents();
  } catch {
    error = "Could not load events. Is the API running on port 3001?";
    events = [];
  }

  const upcoming = events
    .filter((e) => new Date(e.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-light text-slate-100 mb-2">
          Upcoming Events
        </h1>
        <p className="text-slate-400 mb-8">
          Prices update dynamically based on demand, inventory, and time.
        </p>

        {error && (
          <Alert variant="error" title="Could not load events" className="mb-6">
            {error}
          </Alert>
        )}

        {upcoming.length === 0 && !error ? (
          <p className="text-slate-400">No upcoming events. Run the seed script.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="group block bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 hover:bg-slate-800/60 hover:border-slate-600/50 transition-all"
              >
                <h2 className="text-lg font-medium text-slate-100 group-hover:text-white mb-2">
                  {event.name}
                </h2>
                <p className="text-sm text-slate-400 mb-1">{event.venue}</p>
                <p className="text-sm text-slate-500 mb-4">
                  {formatDate(event.date)}
                </p>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-light text-emerald-400">
                      {formatCurrency(event.currentPrice)}
                    </p>
                    <p className="text-xs text-slate-500">per ticket</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-300">
                      {event.ticketsRemaining} left
                    </p>
                    <p className="text-xs text-slate-500">
                      of {event.totalTickets}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

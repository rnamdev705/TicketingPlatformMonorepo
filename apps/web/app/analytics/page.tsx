import Link from "next/link";
import { Header } from "../components/Header";
import {
  fetchAnalyticsSummary,
  fetchEventAnalytics,
  fetchEvents,
  formatCurrency,
} from "../../lib/api";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [summary, events] = await Promise.all([
    fetchAnalyticsSummary().catch(() => null),
    fetchEvents().catch(() => []),
  ]);

  const eventAnalytics = await Promise.all(
    events.slice(0, 8).map(async (event) => {
      const data = await fetchEventAnalytics(event.id).catch(() => null);
      return { event, data };
    }),
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-light text-slate-100 mb-2">
          Analytics
        </h1>
        <p className="text-slate-400 mb-8">
          System summary and per-event booking metrics.
        </p>

        {summary ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card title="Total Events" value={String(summary.totalEvents)} />
            <Card title="Upcoming" value={String(summary.upcomingEvents)} />
            <Card title="Bookings" value={String(summary.totalBookings)} />
            <Card title="Revenue" value={formatCurrency(summary.totalRevenue)} />
          </div>
        ) : (
          <p className="text-red-300 mb-8">Could not load summary analytics.</p>
        )}

        <div className="space-y-3">
          {eventAnalytics.map(({ event, data }) => (
            <div
              key={event.id}
              className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-slate-100">{event.name}</h2>
                <Link
                  href={`/events/${event.id}`}
                  className="text-sm text-emerald-400 hover:underline"
                >
                  View event
                </Link>
              </div>
              {data ? (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                  <p className="text-slate-400">
                    Sold: <span className="text-slate-200">{data.totalSold}</span>
                  </p>
                  <p className="text-slate-400">
                    Remaining:{" "}
                    <span className="text-slate-200">{data.remaining}</span>
                  </p>
                  <p className="text-slate-400">
                    Revenue:{" "}
                    <span className="text-slate-200">
                      {formatCurrency(data.revenue)}
                    </span>
                  </p>
                  <p className="text-slate-400">
                    Avg:{" "}
                    <span className="text-slate-200">
                      {formatCurrency(data.averagePrice)}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-red-300 mt-2 text-sm">
                  Could not load analytics for this event.
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4">
      <p className="text-slate-400 text-sm">{title}</p>
      <p className="text-slate-100 text-2xl mt-1">{value}</p>
    </div>
  );
}

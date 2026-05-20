import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import { BookingForm } from "./BookingForm";
import { PricePoller } from "./PricePoller";
import {
  fetchEvent,
  fetchEventAnalytics,
  formatCurrency,
  formatDate,
} from "../../../lib/api";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;

  let event;
  let analytics = null;
  try {
    [event, analytics] = await Promise.all([
      fetchEvent(id),
      fetchEventAnalytics(id).catch(() => null),
    ]);
  } catch {
    notFound();
  }

  const breakdown = event.priceBreakdown;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <Link
          href="/events"
          className="text-sm text-slate-400 hover:text-slate-200 mb-6 inline-block"
        >
          ← Back to events
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h1 className="text-3xl font-light text-slate-100 mb-2">
              {event.name}
            </h1>
            <p className="text-slate-400 mb-1">{event.venue}</p>
            <p className="text-slate-500 text-sm mb-6">
              {formatDate(event.date)}
            </p>
            <p className="text-slate-300 leading-relaxed mb-6">
              {event.description}
            </p>
            <p className="text-sm text-slate-400">
              <span className="text-slate-200">{event.ticketsRemaining}</span>{" "}
              of {event.totalTickets} tickets remaining
            </p>

            {analytics && (
              <div className="mt-6 bg-slate-800/40 border border-slate-700/50 rounded-lg p-4">
                <h2 className="text-sm text-slate-300 mb-2">Event Analytics</h2>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p className="text-slate-400">
                    Sold: <span className="text-slate-200">{analytics.totalSold}</span>
                  </p>
                  <p className="text-slate-400">
                    Remaining:{" "}
                    <span className="text-slate-200">{analytics.remaining}</span>
                  </p>
                  <p className="text-slate-400">
                    Revenue:{" "}
                    <span className="text-slate-200">
                      {formatCurrency(analytics.revenue)}
                    </span>
                  </p>
                  <p className="text-slate-400">
                    Avg price:{" "}
                    <span className="text-slate-200">
                      {formatCurrency(analytics.averagePrice)}
                    </span>
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-6">
            <PricePoller eventId={id} initialPrice={event.currentPrice} />

            {breakdown && (
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
                <h2 className="text-lg font-medium text-slate-200 mb-4">
                  Price Breakdown
                </h2>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Base price</dt>
                    <dd className="text-slate-200">
                      {formatCurrency(breakdown.basePrice)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Time adjustment</dt>
                    <dd className="text-amber-400">
                      +{(breakdown.adjustments.time.weighted * 100).toFixed(0)}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Demand adjustment</dt>
                    <dd className="text-amber-400">
                      +{(breakdown.adjustments.demand.weighted * 100).toFixed(0)}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Inventory adjustment</dt>
                    <dd className="text-amber-400">
                      +{(breakdown.adjustments.inventory.weighted * 100).toFixed(0)}%
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-700 pt-2 mt-2">
                    <dt className="text-slate-300 font-medium">Current price</dt>
                    <dd className="text-emerald-400 text-lg">
                      {formatCurrency(breakdown.currentPrice)}
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-slate-500 mt-3">
                  Floor: {formatCurrency(event.floorPrice)} · Ceiling:{" "}
                  {formatCurrency(event.ceilingPrice)}
                </p>
              </div>
            )}

            <BookingForm
              eventId={id}
              maxQuantity={event.ticketsRemaining}
              unitPrice={event.currentPrice}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

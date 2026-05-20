import Link from "next/link";
import { Header } from "../../components/Header";
import { formatCurrency } from "../../../lib/api";

type Props = {
  searchParams: Promise<{
    bookingId?: string;
    eventId?: string;
    email?: string;
    quantity?: string;
    pricePaid?: string;
    unitPrice?: string;
    currentPrice?: string;
  }>;
};

export default async function BookingSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const pricePaid = parseFloat(params.pricePaid ?? "0");
  const currentPrice = parseFloat(params.currentPrice ?? "0");
  const quantity = parseInt(params.quantity ?? "1", 10);
  const savings = currentPrice * quantity - pricePaid;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="max-w-lg mx-auto px-4 sm:px-8 py-12">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-900/40 flex items-center justify-center text-3xl">
            ✓
          </div>
          <h1 className="text-3xl font-light text-slate-100 mb-2">
            Booking Confirmed
          </h1>
          <p className="text-slate-400">Your tickets are reserved.</p>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Booking ID</span>
            <span className="text-slate-200 font-mono text-xs">
              {params.bookingId}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Email</span>
            <span className="text-slate-200">{params.email}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Tickets</span>
            <span className="text-slate-200">{quantity}</span>
          </div>
          <div className="flex justify-between border-t border-slate-700 pt-4">
            <span className="text-slate-300">Price paid</span>
            <span className="text-emerald-400 text-xl font-medium">
              {formatCurrency(pricePaid)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Current price (now)</span>
            <span className="text-slate-200">
              {formatCurrency(currentPrice * quantity)} total
            </span>
          </div>
          {savings !== 0 && (
            <p className="text-xs text-slate-500">
              {savings > 0
                ? `You saved ${formatCurrency(savings)} vs current price`
                : `Current price is ${formatCurrency(Math.abs(savings))} lower than when you booked`}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <Link
            href={`/events/${params.eventId}`}
            className="flex-1 text-center py-3 rounded-md border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            View Event
          </Link>
          <Link
            href="/my-bookings"
            className="flex-1 text-center py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
          >
            My Bookings
          </Link>
        </div>
      </main>
    </div>
  );
}

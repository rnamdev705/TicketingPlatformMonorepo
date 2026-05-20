import Link from "next/link";
import { Header } from "../components/Header";
import { MyBookingsForm } from "./MyBookingsForm";

export default function MyBookingsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <h1 className="text-3xl font-light text-slate-100 mb-2">My Bookings</h1>
        <p className="text-slate-400 mb-8">
          Enter your email to see bookings and compare prices.
        </p>
        <MyBookingsForm />
        <p className="mt-6 text-sm text-slate-500">
          <Link href="/events" className="text-emerald-400 hover:underline">
            Browse events
          </Link>
        </p>
      </main>
    </div>
  );
}

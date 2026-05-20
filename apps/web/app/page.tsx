import Link from "next/link";
import { Header } from "./components/Header";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="max-w-5xl mx-auto px-8 py-16">
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="text-4xl font-light text-slate-100 tracking-tight">
              Dynamic Event Pricing
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
              Ticket prices adjust automatically based on time until the event,
              booking velocity, and remaining inventory.
            </p>
            <Link
              href="/events"
              className="inline-block mt-4 px-6 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

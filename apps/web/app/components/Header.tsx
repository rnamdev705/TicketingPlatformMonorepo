import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="text-xl sm:text-2xl font-light tracking-tight text-slate-100 hover:text-white transition-colors"
        >
          Ticketing
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6 text-sm">
          <Link
            href="/events"
            className="text-slate-400 hover:text-slate-100 transition-colors"
          >
            Events
          </Link>
          <Link
            href="/analytics"
            className="text-slate-400 hover:text-slate-100 transition-colors"
          >
            Analytics
          </Link>
          <Link
            href="/my-bookings"
            className="text-slate-400 hover:text-slate-100 transition-colors"
          >
            My Bookings
          </Link>
        </nav>
      </div>
    </header>
  );
}

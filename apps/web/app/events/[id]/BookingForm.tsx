"use client";

import { useActionState } from "react";
import { Alert } from "../../components/Alert";
import { bookTicketsAction, type BookingFormState } from "./actions";

type Props = {
  eventId: string;
  maxQuantity: number;
  unitPrice: number;
};

const initialState: BookingFormState = {};

export function BookingForm({ eventId, maxQuantity, unitPrice }: Props) {
  const [state, formAction, isPending] = useActionState(
    bookTicketsAction,
    initialState,
  );

  if (maxQuantity <= 0) {
    return (
      <div className="p-6 rounded-lg bg-slate-800/40 border border-slate-700/50 text-slate-400">
        Sold out
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 space-y-4"
    >
      <input type="hidden" name="eventId" value={eventId} />

      <h2 className="text-lg font-medium text-slate-200">Book Tickets</h2>

      <div>
        <label htmlFor="email" className="block text-sm text-slate-400 mb-1">
          Email
        </label>
        <input
          id="email"
          name="userEmail"
          type="email"
          required
          className="w-full px-3 py-2 rounded-md bg-slate-900/50 border border-slate-600 text-slate-100 focus:outline-none focus:border-emerald-500"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="quantity" className="block text-sm text-slate-400 mb-1">
          Quantity
        </label>
        <select
          id="quantity"
          name="quantity"
          defaultValue={1}
          className="w-full px-3 py-2 rounded-md bg-slate-900/50 border border-slate-600 text-slate-100 focus:outline-none focus:border-emerald-500"
        >
          {Array.from({ length: Math.min(maxQuantity, 10) }, (_, i) => i + 1).map(
            (n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ),
          )}
        </select>
      </div>

      <p className="text-slate-300 text-sm">
        Price updates at checkout based on current demand.
      </p>

      {state.error && (
        <Alert variant="error" title="Booking failed">
          {state.error}
        </Alert>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-colors"
      >
        {isPending ? "Booking..." : "Book Now"}
      </button>
    </form>
  );
}

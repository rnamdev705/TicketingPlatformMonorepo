"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "../../../lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type Props = {
  eventId: string;
  initialPrice: number;
};

export function PricePoller({ eventId, initialPrice }: Props) {
  const [price, setPrice] = useState(initialPrice);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  useEffect(() => {
    setPrice(initialPrice);
  }, [initialPrice]);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`${API_URL}/events/${eventId}`);
        if (res.ok) {
          const data = await res.json();
          setPrice(data.currentPrice);
          setUpdatedAt(new Date());
        }
      } catch {
        /* ignore poll errors */
      }
    };

    const interval = setInterval(poll, 30_000);
    return () => clearInterval(interval);
  }, [eventId]);

  return (
    <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-lg p-6">
      <p className="text-sm text-slate-400 mb-1">Current price</p>
      <p className="text-4xl font-light text-emerald-400">
        {formatCurrency(price)}
      </p>
      {updatedAt && (
        <p className="text-xs text-slate-500 mt-2">
          Updated {updatedAt.toLocaleTimeString()} · refreshes every 30s
        </p>
      )}
    </div>
  );
}

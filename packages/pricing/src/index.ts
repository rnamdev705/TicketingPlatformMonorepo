import type { PricingRulesConfig } from "@repo/database";

export type PricingWeights = {
  time: number;
  demand: number;
  inventory: number;
};

export type PricingInput = {
  basePrice: number;
  floorPrice: number;
  ceilingPrice: number;
  eventDate: Date;
  now?: Date;
  totalTickets: number;
  bookedTickets: number;
  bookingsLastHour: number;
  pricingRules: PricingRulesConfig;
  weights?: Partial<PricingWeights>;
};

export type PriceBreakdown = {
  basePrice: number;
  adjustments: {
    time: { rate: number; weighted: number };
    demand: { rate: number; weighted: number };
    inventory: { rate: number; weighted: number };
  };
  totalAdjustmentRate: number;
  rawPrice: number;
  currentPrice: number;
};

const DEFAULT_WEIGHTS: PricingWeights = {
  time: 1,
  demand: 1,
  inventory: 1,
};

export function parsePricingWeightsFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): PricingWeights {
  return {
    time: parseFloat(env.PRICING_WEIGHT_TIME ?? "1"),
    demand: parseFloat(env.PRICING_WEIGHT_DEMAND ?? "1"),
    inventory: parseFloat(env.PRICING_WEIGHT_INVENTORY ?? "1"),
  };
}

export function calculateTimeAdjustment(
  eventDate: Date,
  now: Date,
  rules: PricingRulesConfig["time"],
): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysUntil = Math.max(0, (eventDate.getTime() - now.getTime()) / msPerDay);

  const sorted = [...rules.thresholds].sort(
    (a, b) => a.daysUntilMax - b.daysUntilMax,
  );

  for (const threshold of sorted) {
    if (daysUntil <= threshold.daysUntilMax) {
      return threshold.adjustment;
    }
  }

  return 0;
}

export function calculateDemandAdjustment(
  bookingsLastHour: number,
  rules: PricingRulesConfig["demand"],
): number {
  if (bookingsLastHour > rules.bookingsPerHourThreshold) {
    return rules.adjustment;
  }
  return 0;
}

export function calculateInventoryAdjustment(
  totalTickets: number,
  bookedTickets: number,
  rules: PricingRulesConfig["inventory"],
): number {
  if (totalTickets <= 0) return 0;
  const remaining = totalTickets - bookedTickets;
  const remainingPercent = remaining / totalTickets;
  if (remainingPercent < rules.remainingPercentThreshold) {
    return rules.adjustment;
  }
  return 0;
}

export function clampPrice(
  price: number,
  floorPrice: number,
  ceilingPrice: number,
): number {
  return Math.min(ceilingPrice, Math.max(floorPrice, price));
}

export function calculatePrice(input: PricingInput): PriceBreakdown {
  const now = input.now ?? new Date();
  const weights: PricingWeights = {
    ...DEFAULT_WEIGHTS,
    ...input.weights,
  };

  const timeRate = calculateTimeAdjustment(
    input.eventDate,
    now,
    input.pricingRules.time,
  );
  const demandRate = calculateDemandAdjustment(
    input.bookingsLastHour,
    input.pricingRules.demand,
  );
  const inventoryRate = calculateInventoryAdjustment(
    input.totalTickets,
    input.bookedTickets,
    input.pricingRules.inventory,
  );

  const weightedTime = timeRate * weights.time;
  const weightedDemand = demandRate * weights.demand;
  const weightedInventory = inventoryRate * weights.inventory;
  const totalAdjustmentRate = weightedTime + weightedDemand + weightedInventory;

  const rawPrice = input.basePrice * (1 + totalAdjustmentRate);
  const currentPrice = clampPrice(
    roundCurrency(rawPrice),
    input.floorPrice,
    input.ceilingPrice,
  );

  return {
    basePrice: input.basePrice,
    adjustments: {
      time: { rate: timeRate, weighted: weightedTime },
      demand: { rate: demandRate, weighted: weightedDemand },
      inventory: { rate: inventoryRate, weighted: weightedInventory },
    },
    totalAdjustmentRate,
    rawPrice: roundCurrency(rawPrice),
    currentPrice,
  };
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

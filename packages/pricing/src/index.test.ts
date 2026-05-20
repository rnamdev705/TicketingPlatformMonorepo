import { describe, expect, it } from "vitest";
import type { PricingRulesConfig } from "@repo/database";
import {
  calculateDemandAdjustment,
  calculateInventoryAdjustment,
  calculatePrice,
  calculateTimeAdjustment,
  clampPrice,
} from "./index.js";

const rules: PricingRulesConfig = {
  time: {
    thresholds: [
      { daysUntilMax: 30, adjustment: 0 },
      { daysUntilMax: 7, adjustment: 0.2 },
      { daysUntilMax: 1, adjustment: 0.5 },
    ],
  },
  demand: {
    bookingsPerHourThreshold: 10,
    adjustment: 0.15,
  },
  inventory: {
    remainingPercentThreshold: 0.2,
    adjustment: 0.25,
  },
};

const baseInput = {
  basePrice: 100,
  floorPrice: 80,
  ceilingPrice: 200,
  totalTickets: 100,
  bookedTickets: 50,
  bookingsLastHour: 0,
  pricingRules: rules,
  weights: { time: 1, demand: 1, inventory: 1 },
};

describe("Time-Based Rule", () => {
  const now = new Date("2026-05-20T12:00:00Z");

  it("applies no adjustment for events 30+ days out", () => {
    const eventDate = new Date("2026-07-01T12:00:00Z");
    expect(
      calculateTimeAdjustment(eventDate, now, rules.time),
    ).toBe(0);
  });

  it("applies +20% for events within 7 days", () => {
    const eventDate = new Date("2026-05-25T12:00:00Z");
    expect(
      calculateTimeAdjustment(eventDate, now, rules.time),
    ).toBe(0.2);
  });

  it("applies +50% for events tomorrow", () => {
    const eventDate = new Date("2026-05-21T12:00:00Z");
    expect(
      calculateTimeAdjustment(eventDate, now, rules.time),
    ).toBe(0.5);
  });
});

describe("Demand-Based Rule", () => {
  it("applies no adjustment when bookings are below threshold", () => {
    expect(calculateDemandAdjustment(10, rules.demand)).toBe(0);
  });

  it("applies +15% when bookings exceed threshold", () => {
    expect(calculateDemandAdjustment(11, rules.demand)).toBe(0.15);
  });
});

describe("Inventory-Based Rule", () => {
  it("applies no adjustment when plenty of tickets remain", () => {
    expect(calculateInventoryAdjustment(100, 50, rules.inventory)).toBe(0);
  });

  it("applies +25% when less than 20% remain", () => {
    expect(calculateInventoryAdjustment(100, 85, rules.inventory)).toBe(0.25);
  });
});

describe("Combined Rules", () => {
  const now = new Date("2026-05-20T12:00:00Z");

  it("combines weighted adjustments: base × (1 + sum)", () => {
    const result = calculatePrice({
      ...baseInput,
      eventDate: new Date("2026-05-21T12:00:00Z"),
      bookedTickets: 85,
      bookingsLastHour: 15,
      now,
    });

    // time 0.5 + demand 0.15 + inventory 0.25 = 0.9
    expect(result.totalAdjustmentRate).toBe(0.9);
    expect(result.currentPrice).toBe(190);
  });

  it("respects configurable weights", () => {
    const result = calculatePrice({
      ...baseInput,
      eventDate: new Date("2026-05-21T12:00:00Z"),
      bookedTickets: 85,
      bookingsLastHour: 15,
      now,
      weights: { time: 0.5, demand: 0.5, inventory: 0.5 },
    });

    // 0.5*0.5 + 0.5*0.15 + 0.5*0.25 = 0.45
    expect(result.totalAdjustmentRate).toBe(0.45);
    expect(result.currentPrice).toBe(145);
  });
});

describe("Floor and Ceiling", () => {
  it("clamps price to floor", () => {
    expect(clampPrice(50, 80, 200)).toBe(80);
  });

  it("clamps price to ceiling", () => {
    expect(clampPrice(250, 80, 200)).toBe(200);
  });

  it("applies floor in calculatePrice", () => {
    const result = calculatePrice({
      ...baseInput,
      basePrice: 50,
      floorPrice: 80,
      ceilingPrice: 200,
      eventDate: new Date("2026-07-01T12:00:00Z"),
      now: new Date("2026-05-20T12:00:00Z"),
    });
    expect(result.currentPrice).toBe(80);
  });

  it("applies ceiling in calculatePrice", () => {
    const result = calculatePrice({
      ...baseInput,
      basePrice: 100,
      floorPrice: 80,
      ceilingPrice: 120,
      eventDate: new Date("2026-05-21T12:00:00Z"),
      bookedTickets: 85,
      bookingsLastHour: 15,
      now: new Date("2026-05-20T12:00:00Z"),
    });
    expect(result.currentPrice).toBe(120);
  });
});

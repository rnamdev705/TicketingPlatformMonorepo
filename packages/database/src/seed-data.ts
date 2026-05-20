import type { PricingRulesConfig } from "./schema.js";

export const defaultPricingRules: PricingRulesConfig = {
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

export function getSampleEvents() {
  const now = new Date();
  return [
    {
      name: "Summer Music Festival",
      date: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
      venue: "Central Park Arena",
      description:
        "A day of live music featuring indie and electronic artists.",
      totalTickets: 500,
      bookedTickets: 120,
      basePrice: "75.00",
      currentPrice: "75.00",
      floorPrice: "50.00",
      ceilingPrice: "150.00",
      pricingRules: defaultPricingRules,
    },
    {
      name: "Tech Conference 2026",
      date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      venue: "Convention Center Hall A",
      description:
        "Keynotes and workshops on AI, cloud, and developer tools.",
      totalTickets: 300,
      bookedTickets: 250,
      basePrice: "199.00",
      currentPrice: "199.00",
      floorPrice: "149.00",
      ceilingPrice: "399.00",
      pricingRules: defaultPricingRules,
    },
    {
      name: "Comedy Night Live",
      date: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
      venue: "Downtown Theater",
      description: "Stand-up showcase with rising comedians.",
      totalTickets: 150,
      bookedTickets: 140,
      basePrice: "45.00",
      currentPrice: "45.00",
      floorPrice: "35.00",
      ceilingPrice: "90.00",
      pricingRules: defaultPricingRules,
    },
    {
      name: "Food & Wine Expo",
      date: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
      venue: "Waterfront Pavilion",
      description: "Tastings from local chefs and wineries.",
      totalTickets: 200,
      bookedTickets: 30,
      basePrice: "55.00",
      currentPrice: "55.00",
      floorPrice: "40.00",
      ceilingPrice: "110.00",
      pricingRules: defaultPricingRules,
    },
    {
      name: "Startup Pitch Night",
      date: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      venue: "Innovation Hub",
      description:
        "Early-stage founders pitch to investors and mentors.",
      totalTickets: 100,
      bookedTickets: 95,
      basePrice: "25.00",
      currentPrice: "25.00",
      floorPrice: "15.00",
      ceilingPrice: "60.00",
      pricingRules: defaultPricingRules,
    },
  ];
}

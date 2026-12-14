import { PricingRule } from '../models/types';

export const initialPricingRules: PricingRule[] = [
  {
    category: 'Hatchback',
    perKmRate: 11,
    minKmPerDay: 250,
    oneWayMultiplier: 1.0,
    roundTripPerKmRate: 10.5,
    driverAllowancePerDay: 300,
    nightAllowance: 250,
    extraKmRate: 12,
    tollTaxesText: 'Toll tax, state border tax, and parking charges are extra as per actual receipts.',
    localPackages: [
      { id: 'hatch-4h-40k', hours: 4, includedKm: 40, price: 1199, extraHourRate: 150, extraKmRate: 12 },
      { id: 'hatch-8h-80k', hours: 8, includedKm: 80, price: 1999, extraHourRate: 150, extraKmRate: 12 },
      { id: 'hatch-12h-120k', hours: 12, includedKm: 120, price: 2799, extraHourRate: 150, extraKmRate: 12 },
    ]
  },
  {
    category: 'Sedan',
    perKmRate: 13,
    minKmPerDay: 250,
    oneWayMultiplier: 1.0,
    roundTripPerKmRate: 12.5,
    driverAllowancePerDay: 350,
    nightAllowance: 250,
    extraKmRate: 14,
    tollTaxesText: 'Toll tax, state border tax, and parking charges are extra as per actual receipts.',
    localPackages: [
      { id: 'sedan-4h-40k', hours: 4, includedKm: 40, price: 1399, extraHourRate: 180, extraKmRate: 14 },
      { id: 'sedan-8h-80k', hours: 8, includedKm: 80, price: 2399, extraHourRate: 180, extraKmRate: 14 },
      { id: 'sedan-12h-120k', hours: 12, includedKm: 120, price: 3299, extraHourRate: 180, extraKmRate: 14 },
    ]
  },
  {
    category: 'SUV',
    perKmRate: 18,
    minKmPerDay: 300,
    oneWayMultiplier: 1.0,
    roundTripPerKmRate: 17,
    driverAllowancePerDay: 400,
    nightAllowance: 300,
    extraKmRate: 19,
    tollTaxesText: 'Toll tax, state border tax, and parking charges are extra as per actual receipts.',
    localPackages: [
      { id: 'suv-4h-40k', hours: 4, includedKm: 40, price: 2199, extraHourRate: 250, extraKmRate: 19 },
      { id: 'suv-8h-80k', hours: 8, includedKm: 80, price: 3599, extraHourRate: 250, extraKmRate: 19 },
      { id: 'suv-12h-120k', hours: 12, includedKm: 120, price: 4899, extraHourRate: 250, extraKmRate: 19 },
    ]
  }
];

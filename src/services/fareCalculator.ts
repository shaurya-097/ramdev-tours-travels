import {
  VehicleCategory,
  TripType,
  FareCalculationInput,
  FareCalculationBreakdown,
  PricingRule,
  Car
} from '../models/types';

export const calculateEstimatedFare = (
  input: FareCalculationInput,
  pricingRules: PricingRule[],
  cars: Car[] = []
): FareCalculationBreakdown => {
  const {
    tripType,
    vehicleCategory,
    distanceKm = 0,
    daysCount = 1,
    isNightTravel = false,
    localPackageHours = 8,
    specificCarId
  } = input;

  // 1. Resolve selected vehicle if specific car selected
  const selectedCar = specificCarId ? cars.find((c) => c.id === specificCarId) : undefined;
  const effectiveCategory: VehicleCategory = selectedCar ? selectedCar.category : (vehicleCategory || 'Sedan');

  // 2. Find pricing rule from database rules
  const activeRules = Array.isArray(pricingRules) ? pricingRules : [];
  const rule =
    activeRules.find((r) => r.category === effectiveCategory && r.isActive !== false) ||
    activeRules.find((r) => r.category === effectiveCategory);

  if (!rule) {
    return {
      baseFare: 0,
      ratePerKm: 0,
      billableDistanceKm: 0,
      driverAllowance: 0,
      nightCharges: 0,
      estimatedTotal: 0,
      minKmApplied: false,
      packageDetails: '',
      disclaimer: 'Pricing tariff currently unavailable for this vehicle category.'
    };
  }

  // 3. Resolve rates accounting for database column variations
  const perKmRate = Number(rule.perKmRate || rule.oneWayRate || 13);
  const roundTripRate = Number(rule.roundTripPerKmRate || rule.roundTripRate || (perKmRate > 1 ? perKmRate - 0.5 : perKmRate));
  const minKmPerDay = Number(rule.minKmPerDay || rule.minimumKm || (effectiveCategory === 'SUV' ? 300 : 250));
  const driverAllowancePerDay = Number(rule.driverAllowancePerDay || rule.driverAllowance || (effectiveCategory === 'SUV' ? 400 : 350));
  const nightAllowance = Number(rule.nightAllowance || 250);

  // If specific car has a custom per-km rate, use it; otherwise use category tariff
  const baseKmRate = selectedCar && selectedCar.perKmRate ? Number(selectedCar.perKmRate) : (
    tripType === 'roundtrip' ? roundTripRate : perKmRate
  );

  let baseFare = 0;
  let billableDistanceKm = 0;
  let driverAllowance = 0;
  let nightCharges = 0;
  let minKmApplied = false;
  let packageDetails = '';

  const safeDistance = Math.max(Number(distanceKm) || 0, 0);
  const safeDays = Math.max(Number(daysCount) || 1, 1);

  if (tripType === 'local') {
    const packages = Array.isArray(rule.localPackages) ? rule.localPackages : [];
    const pkg = packages.find((p) => p.hours === localPackageHours) || packages[0];

    if (!pkg) {
      return {
        baseFare: 0,
        ratePerKm: baseKmRate,
        billableDistanceKm: 0,
        driverAllowance: 0,
        nightCharges: 0,
        estimatedTotal: 0,
        minKmApplied: false,
        packageDetails: 'Local package tariff currently unavailable.',
        disclaimer: rule.tollTaxesText || 'Toll tax, state border tax, and parking charges are extra as per actual receipts.'
      };
    }

    baseFare = pkg.price;
    billableDistanceKm = pkg.includedKm;
    driverAllowance = 0;
    packageDetails = `${pkg.hours} Hours / ${pkg.includedKm} Kms Package`;
  } else if (tripType === 'roundtrip') {
    const totalActualKm = safeDistance * 2;
    const minRequiredKm = minKmPerDay * safeDays;

    if (totalActualKm < minRequiredKm) {
      billableDistanceKm = minRequiredKm;
      minKmApplied = true;
    } else {
      billableDistanceKm = totalActualKm;
    }

    baseFare = Math.round(billableDistanceKm * baseKmRate);
    driverAllowance = driverAllowancePerDay * safeDays;
  } else {
    // One-way drop
    const minRequiredKm = minKmPerDay;
    if (safeDistance < minRequiredKm) {
      billableDistanceKm = minRequiredKm;
      minKmApplied = true;
    } else {
      billableDistanceKm = safeDistance;
    }

    baseFare = Math.round(billableDistanceKm * baseKmRate);
    driverAllowance = 0;
  }

  if (isNightTravel) {
    nightCharges = nightAllowance;
  }

  const estimatedTotal = Math.round(baseFare + driverAllowance + nightCharges);

  return {
    baseFare: Math.round(baseFare),
    ratePerKm: baseKmRate,
    billableDistanceKm,
    driverAllowance,
    nightCharges,
    estimatedTotal,
    minKmApplied,
    packageDetails,
    disclaimer: rule.tollTaxesText || 'Toll tax, state border tax, and parking charges are extra as per actual receipts.'
  };
};

export const POPULAR_ROUTES = [
  { from: 'Ahmedabad', to: 'Udaipur', distance: 260, tag: 'Interstate' },
  { from: 'Ahmedabad', to: 'Surat', distance: 270, tag: 'Popular' },
  { from: 'Ahmedabad', to: 'Vadodara', distance: 110, tag: 'Express' },
  { from: 'Ahmedabad', to: 'Statue of Unity (Kevadia)', distance: 200, tag: 'Tour' },
  { from: 'Ahmedabad', to: 'Somnath Temple', distance: 410, tag: 'Pilgrimage' },
  { from: 'Ahmedabad', to: 'Dwarka Temple', distance: 440, tag: 'Pilgrimage' },
  { from: 'Ahmedabad', to: 'Mount Abu', distance: 225, tag: 'Hill Station' },
  { from: 'Ahmedabad', to: 'Rajkot', distance: 215, tag: 'Commercial' },
  { from: 'Ahmedabad', to: 'Mumbai (Borivali)', distance: 520, tag: 'Long Distance' }
];

export const calculateFare = calculateEstimatedFare;

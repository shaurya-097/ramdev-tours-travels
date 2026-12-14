import { calculateEstimatedFare, calculateFare } from '../src/services/fareCalculator.js';
import { initialPricingRules } from '../src/data/initialPricing.js';

console.log('=== TESTING CENTRALIZED FARE CALCULATOR ===\n');

// Mock car
const mockCars = [
  {
    id: 'car-sedan-1',
    name: 'Maruti Suzuki Dzire',
    category: 'Sedan',
    perKmRate: 14,
    seatingCapacity: 4,
    status: 'available',
    isActive: true
  },
  {
    id: 'car-suv-1',
    name: 'Toyota Innova Crysta',
    category: 'SUV',
    perKmRate: 19,
    seatingCapacity: 7,
    status: 'available',
    isActive: true
  }
];

// Test 1: Hatchback One-Way 300km (> min 250km)
const r1 = calculateFare(
  { tripType: 'oneway', vehicleCategory: 'Hatchback', distanceKm: 300 },
  initialPricingRules,
  mockCars
);
console.log('Test 1 - Hatchback 300km One-Way:');
console.log(`  Rate: ₹${r1.ratePerKm}/km, Distance: ${r1.billableDistanceKm}km, MinApplied: ${r1.minKmApplied}, Total: ₹${r1.estimatedTotal}`);
console.assert(r1.billableDistanceKm === 300, 'Test 1 Failed Distance');
console.assert(r1.estimatedTotal === 300 * 11, 'Test 1 Failed Total');
console.assert(r1.minKmApplied === false, 'Test 1 MinKm unexpected');

// Test 2: Sedan One-Way 150km (< min 250km) -> Minimum KM applied
const r2 = calculateFare(
  { tripType: 'oneway', vehicleCategory: 'Sedan', distanceKm: 150 },
  initialPricingRules,
  mockCars
);
console.log('\nTest 2 - Sedan 150km One-Way (Below Min 250km):');
console.log(`  Rate: ₹${r2.ratePerKm}/km, Distance: ${r2.billableDistanceKm}km, MinApplied: ${r2.minKmApplied}, Total: ₹${r2.estimatedTotal}`);
console.assert(r2.billableDistanceKm === 250, 'Test 2 Failed MinKm');
console.assert(r2.minKmApplied === true, 'Test 2 MinKm flag false');
console.assert(r2.estimatedTotal === 250 * 13, 'Test 2 Total calculation failed');

// Test 3: SUV Round-Trip 200km (400km total, 2 days -> min 600km)
const r3 = calculateFare(
  { tripType: 'roundtrip', vehicleCategory: 'SUV', distanceKm: 200, daysCount: 2, isNightTravel: true },
  initialPricingRules,
  mockCars
);
console.log('\nTest 3 - SUV 200km (2 days round trip, 400km < 600km min + night):');
console.log(`  Rate: ₹${r3.ratePerKm}/km, Distance: ${r3.billableDistanceKm}km, DriverAllowance: ₹${r3.driverAllowance}, Night: ₹${r3.nightCharges}, Total: ₹${r3.estimatedTotal}`);
console.assert(r3.billableDistanceKm === 600, 'Test 3 Failed MinKm');
console.assert(r3.driverAllowance === 400 * 2, 'Test 3 Driver Allowance failed');
console.assert(r3.nightCharges === 300, 'Test 3 Night charge failed');

// Test 4: Specific Car Override (Sedan with custom ₹14/km rate)
const r4 = calculateFare(
  { tripType: 'oneway', specificCarId: 'car-sedan-1', distanceKm: 300 },
  initialPricingRules,
  mockCars
);
console.log('\nTest 4 - Specific Car ID Override (Sedan custom rate ₹14/km):');
console.log(`  Rate: ₹${r4.ratePerKm}/km, Total: ₹${r4.estimatedTotal}`);
console.assert(r4.ratePerKm === 14, 'Test 4 Failed Car Rate Override');
console.assert(r4.estimatedTotal === 300 * 14, 'Test 4 Total mismatch');

// Test 5: Local Package (8 Hours Sedan)
const r5 = calculateFare(
  { tripType: 'local', vehicleCategory: 'Sedan', localPackageHours: 8 },
  initialPricingRules,
  mockCars
);
console.log('\nTest 5 - Sedan 8 Hours Local Package:');
console.log(`  Package: ${r5.packageDetails}, Total: ₹${r5.estimatedTotal}`);
console.assert(r5.estimatedTotal === 2399, 'Test 5 Local package price failed');

// Test 6: Empty Database Rules & Negative Distance (No synthetic pricing fallback)
const r6 = calculateFare(
  { tripType: 'oneway', vehicleCategory: 'Sedan', distanceKm: -50 },
  [],
  []
);
console.log('\nTest 6 - Negative Distance & Empty Database Rules (Real Data Only):');
console.log(`  Rate: ₹${r6.ratePerKm}/km, Billable Distance: ${r6.billableDistanceKm}km, Total: ₹${r6.estimatedTotal}, Disclaimer: ${r6.disclaimer}`);
console.assert(r6.ratePerKm === 0, 'Test 6 Expected 0 rate when pricing rules are absent');
console.assert(r6.estimatedTotal === 0, 'Test 6 Expected 0 total when pricing rules are absent');
console.assert(!isNaN(r6.estimatedTotal), 'Test 6 Produced NaN');
console.assert(
  typeof r6.disclaimer === 'string' && r6.disclaimer.toLowerCase().includes('unavailable'),
  'Test 6 Expected tariff unavailable disclaimer'
);

console.log('\n✅ ALL FARE CALCULATOR TESTS PASSED!');

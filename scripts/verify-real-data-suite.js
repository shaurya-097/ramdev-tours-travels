import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`❌ FAIL: ${testName} ${details ? '(' + details + ')' : ''}`);
    failedTests++;
  }
}

// Logic implementations under test
const isValidUUID = (id) => {
  if (typeof id !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id.trim());
};

function runPhase4Verification() {
  console.log('================================================================================');
  console.log('RAMDEV TOURS & TRAVELS — PHASE 4: REAL DATA ONLY & SYNCHRONIZATION AUDIT SUITE');
  console.log('================================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. UUID Validation & Mock ID Rejection Logic
  // ---------------------------------------------------------------------------
  console.log('--- 1. UUID VALIDATION & SYNTHETIC ID REJECTION ---');
  const validUUID = 'a8ab37ed-1b0f-4688-b9fb-b0f0a5513a84';
  const validUUID2 = '00000000-0000-0000-0000-000000000000';
  const invalidUUIDs = [
    'car-1',
    'car-sedan-1',
    'bk-102',
    'cust-5',
    'drv-9',
    'rev-1',
    'inq-1',
    '12345',
    'mock-uuid',
    'undefined',
    '',
    'a8ab37ed-1b0f-4688-b9fb'
  ];

  assert(isValidUUID(validUUID) === true, 'Valid RFC 4122 UUID is accepted');
  assert(isValidUUID(validUUID2) === true, 'Standard nil UUID is accepted');
  for (const inv of invalidUUIDs) {
    assert(isValidUUID(inv) === false, `Synthetic/invalid ID "${inv}" is rejected`);
  }

  // ---------------------------------------------------------------------------
  // 2. StorageService Mock Seeding Removal
  // ---------------------------------------------------------------------------
  console.log('\n--- 2. StorageService MOCK SEEDING & LOCAL STORAGE ISOLATION ---');
  const storageFiles = [
    path.join(rootDir, 'src', 'services', 'storageService.ts'),
    path.join(rootDir, 'admin', 'src', 'services', 'storageService.ts')
  ];

  for (const sf of storageFiles) {
    const rel = path.relative(rootDir, sf);
    const content = fs.readFileSync(sf, 'utf8');

    assert(
      content.includes('static getCars(): Car[] {\n    return [];\n  }') ||
      content.includes('static getCars(): Car[] {\r\n    return [];\r\n  }'),
      `${rel}: getCars() returns empty array without mock data`
    );
    assert(
      content.includes('static getBookings(): Booking[] {\n    return [];\n  }') ||
      content.includes('static getBookings(): Booking[] {\r\n    return [];\r\n  }'),
      `${rel}: getBookings() returns empty array without mock data`
    );
    assert(
      content.includes('static getDrivers(): Driver[] {\n    return [];\n  }') ||
      content.includes('static getDrivers(): Driver[] {\r\n    return [];\r\n  }'),
      `${rel}: getDrivers() returns empty array without mock data`
    );
    assert(
      content.includes('static getCustomers(): Customer[] {\n    return [];\n  }') ||
      content.includes('static getCustomers(): Customer[] {\r\n    return [];\r\n  }'),
      `${rel}: getCustomers() returns empty array without mock data`
    );
    assert(
      content.includes('static getPricingRules(): PricingRule[] {\n    return [];\n  }') ||
      content.includes('static getPricingRules(): PricingRule[] {\r\n    return [];\r\n  }'),
      `${rel}: getPricingRules() returns empty array without mock data`
    );
    assert(
      content.includes('static getReviews(): Review[] {\n    return [];\n  }') ||
      content.includes('static getReviews(): Review[] {\r\n    return [];\r\n  }'),
      `${rel}: getReviews() returns empty array without mock data`
    );
    assert(
      content.includes('static getInquiries(): ContactInquiry[] {\n    return [];\n  }') ||
      content.includes('static getInquiries(): ContactInquiry[] {\r\n    return [];\r\n  }'),
      `${rel}: getInquiries() returns empty array without mock data`
    );
    assert(
      content.includes("user.id === 'usr-admin-1'"),
      `${rel}: getAuthUser() explicitly rejects synthetic 'usr-admin-1' session`
    );
  }

  // ---------------------------------------------------------------------------
  // 3. AuthContext Demo Fallback Removal
  // ---------------------------------------------------------------------------
  console.log('\n--- 3. AuthContext DEMO AUTHENTICATION & AUTOFILL REMOVAL ---');
  const authFiles = [
    path.join(rootDir, 'src', 'context', 'AuthContext.tsx'),
    path.join(rootDir, 'admin', 'src', 'context', 'AuthContext.tsx')
  ];

  for (const af of authFiles) {
    const rel = path.relative(rootDir, af);
    const content = fs.readFileSync(af, 'utf8');

    assert(!content.includes('usr-admin-1'), `${rel}: Synthetic usr-admin-1 user eliminated`);
    assert(!content.includes('admin123'), `${rel}: Hardcoded demo password 'admin123' eliminated`);
    assert(
      content.includes("return { authorized: false, error: 'Supabase authentication is not configured.' };"),
      `${rel}: verifyAdminUser rejects unconfigured Supabase gracefully`
    );
    assert(
      content.includes("const errMsg = 'Authentication service is not configured.';"),
      `${rel}: login rejects unconfigured Supabase gracefully`
    );
  }

  // ---------------------------------------------------------------------------
  // 4. AdminLoginPage Autofill Elimination
  // ---------------------------------------------------------------------------
  console.log('\n--- 4. AdminLoginPage DEMO AUTOFILL BUTTON REMOVAL ---');
  const loginFiles = [
    path.join(rootDir, 'src', 'pages', 'admin', 'AdminLoginPage.tsx'),
    path.join(rootDir, 'admin', 'src', 'pages', 'admin', 'AdminLoginPage.tsx')
  ];

  for (const lf of loginFiles) {
    const rel = path.relative(rootDir, lf);
    const content = fs.readFileSync(lf, 'utf8');

    assert(!content.includes('Autofill: admin@ramdevtravels.com'), `${rel}: Demo autofill button removed`);
    assert(!content.includes('admin123'), `${rel}: Demo password removed from login page`);
    assert(content.includes('placeholder="admin@example.com"'), `${rel}: Generic email placeholder used`);
  }

  // ---------------------------------------------------------------------------
  // 5. Pre-Mutation UUID Validation in SupabaseService
  // ---------------------------------------------------------------------------
  console.log('\n--- 5. SupabaseService PRE-MUTATION UUID VALIDATION ---');
  const serviceFiles = [
    path.join(rootDir, 'src', 'services', 'supabaseService.ts'),
    path.join(rootDir, 'admin', 'src', 'services', 'supabaseService.ts')
  ];

  for (const sf of serviceFiles) {
    const rel = path.relative(rootDir, sf);
    const content = fs.readFileSync(sf, 'utf8');

    // Car mutations
    assert(
      content.includes("if (car.id && !isValidUUID(car.id)) {\n      return { success: false, error: 'Invalid vehicle identifier: Must be a valid UUID for updates.' };") ||
      content.includes("if (car.id && !isValidUUID(car.id)) {\r\n      return { success: false, error: 'Invalid vehicle identifier: Must be a valid UUID for updates.' };"),
      `${rel}: saveCar validates UUID before database update`
    );
    assert(
      content.includes("if (!isValidUUID(id)) {\n      return { success: false, error: 'Invalid vehicle identifier.' };") ||
      content.includes("if (!isValidUUID(id)) {\r\n      return { success: false, error: 'Invalid vehicle identifier.' };"),
      `${rel}: deleteCar validates UUID before database delete`
    );

    // Customer mutations
    assert(
      content.includes("if (customer.id && !isValidUUID(customer.id)) {\n      return { success: false, error: 'Invalid customer identifier: Must be a valid UUID for updates.' };") ||
      content.includes("if (customer.id && !isValidUUID(customer.id)) {\r\n      return { success: false, error: 'Invalid customer identifier: Must be a valid UUID for updates.' };"),
      `${rel}: saveCustomer validates UUID before database update`
    );
    assert(
      content.includes("if (!isValidUUID(id)) {\n      return { success: false, error: 'Invalid customer identifier. Cannot delete non-UUID customer record.' };") ||
      content.includes("if (!isValidUUID(id)) {\r\n      return { success: false, error: 'Invalid customer identifier. Cannot delete non-UUID customer record.' };"),
      `${rel}: deleteCustomer validates UUID before database delete`
    );

    // Driver mutations
    assert(
      content.includes("if (driver.id && !isValidUUID(driver.id)) {\n      return { success: false, error: 'Invalid chauffeur identifier: Must be a valid UUID for updates.' };") ||
      content.includes("if (driver.id && !isValidUUID(driver.id)) {\r\n      return { success: false, error: 'Invalid chauffeur identifier: Must be a valid UUID for updates.' };"),
      `${rel}: saveDriver validates UUID before database update`
    );
    assert(
      content.includes("if (!isValidUUID(id)) {\n      return { success: false, error: 'Invalid chauffeur identifier.' };") ||
      content.includes("if (!isValidUUID(id)) {\r\n      return { success: false, error: 'Invalid chauffeur identifier.' };"),
      `${rel}: deleteDriver validates UUID before database delete`
    );

    // Booking mutations
    assert(
      content.includes("if (!isValidUUID(booking.id)) {\n      return { success: false, error: 'Invalid booking identifier.' };") ||
      content.includes("if (!isValidUUID(booking.id)) {\r\n      return { success: false, error: 'Invalid booking identifier.' };"),
      `${rel}: updateBooking validates UUID before database update`
    );
    assert(
      content.includes("if (id && !isValidUUID(id) && (!bookingNumber || !bookingNumber.trim())) {\n      return { success: false, error: 'Invalid booking identifier: Must be a valid UUID.' };") ||
      content.includes("if (id && !isValidUUID(id) && (!bookingNumber || !bookingNumber.trim())) {\r\n      return { success: false, error: 'Invalid booking identifier: Must be a valid UUID.' };"),
      `${rel}: deleteBooking validates UUID before database delete`
    );

    // Pricing mutations
    assert(
      content.includes("if (r.id && !isValidUUID(r.id)) {\n        return { success: false, error: `Invalid pricing rule identifier for ${r.category}: Must be a valid UUID.` };") ||
      content.includes("if (r.id && !isValidUUID(r.id)) {\r\n        return { success: false, error: `Invalid pricing rule identifier for ${r.category}: Must be a valid UUID.` };"),
      `${rel}: savePricingRules validates UUIDs before database mutations`
    );

    // Review mutations
    assert(
      content.includes("if (rev.id && !isValidUUID(rev.id)) {\n      return { success: false, error: 'Invalid review identifier: Must be a valid UUID for updates.' };") ||
      content.includes("if (rev.id && !isValidUUID(rev.id)) {\r\n      return { success: false, error: 'Invalid review identifier: Must be a valid UUID for updates.' };"),
      `${rel}: saveReview validates UUID before database update`
    );
    assert(
      content.includes("if (!isValidUUID(id)) {\n      return { success: false, error: 'Invalid review identifier.' };") ||
      content.includes("if (!isValidUUID(id)) {\r\n      return { success: false, error: 'Invalid review identifier.' };"),
      `${rel}: deleteReview validates UUID before database delete`
    );

    // Settings mutations
    assert(
      content.includes("if (settings.id && !isValidUUID(settings.id)) {\n      return { success: false, error: 'Invalid settings identifier: Must be a valid UUID.' };") ||
      content.includes("if (settings.id && !isValidUUID(settings.id)) {\r\n      return { success: false, error: 'Invalid settings identifier: Must be a valid UUID.' };"),
      `${rel}: saveSettings validates UUID before database mutation`
    );

    // Hardcoded UUID removal
    assert(
      !content.includes("'a8ab37ed-1b0f-4688-b9fb-b0f0a5513a84'"),
      `${rel}: Hardcoded settings UUID 'a8ab37ed...' eliminated from settings mapper`
    );
    assert(
      content.includes("id: row.id || '',"),
      `${rel}: Settings mapper uses empty string fallback for ID, not hardcoded synthetic UUID`
    );
  }

  // ---------------------------------------------------------------------------
  // 6. DataContext Privacy & Realtime Isolation
  // ---------------------------------------------------------------------------
  console.log('\n--- 6. DataContext PRIVACY & EMPTY STATE ENFORCEMENT ---');
  const dataContextFiles = [
    path.join(rootDir, 'src', 'context', 'DataContext.tsx'),
    path.join(rootDir, 'admin', 'src', 'context', 'DataContext.tsx')
  ];

  for (const df of dataContextFiles) {
    const rel = path.relative(rootDir, df);
    const content = fs.readFileSync(df, 'utf8');

    assert(
      content.includes("const [cars, setCars] = useState<Car[]>([]);"),
      `${rel}: cars initializes with empty array (no StorageService prefill)`
    );
    assert(
      content.includes("const [bookings, setBookings] = useState<Booking[]>([]);"),
      `${rel}: bookings initializes with empty array`
    );
    assert(
      content.includes("const [drivers, setDrivers] = useState<Driver[]>([]);"),
      `${rel}: drivers initializes with empty array`
    );
    assert(
      content.includes("const [customers, setCustomers] = useState<Customer[]>([]);"),
      `${rel}: customers initializes with empty array`
    );
    assert(
      content.includes("const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);"),
      `${rel}: pricingRules initializes with empty array`
    );
    assert(
      content.includes("const [reviews, setReviews] = useState<Review[]>([]);"),
      `${rel}: reviews initializes with empty array`
    );
    assert(
      content.includes("const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);"),
      `${rel}: inquiries initializes with empty array`
    );
    assert(
      content.includes("if (isAdminAuthorized) {"),
      `${rel}: DataContext restricts private queries and private channels behind isAdminAuthorized check`
    );
  }

  // ---------------------------------------------------------------------------
  // 7. CarDetailPage Missing Vehicle Fallback Removal
  // ---------------------------------------------------------------------------
  console.log('\n--- 7. CarDetailPage MISSING CAR FALLBACK REMOVAL ---');
  const carDetailPath = path.join(rootDir, 'src', 'pages', 'customer', 'CarDetailPage.tsx');
  const carDetailContent = fs.readFileSync(carDetailPath, 'utf8');

  assert(
    !carDetailContent.includes('|| cars[0]'),
    'CarDetailPage: Missing car fallback "|| cars[0]" removed'
  );
  assert(
    carDetailContent.includes('const car = cars.find((c) => c.id === id);'),
    'CarDetailPage: Looks up specific vehicle by ID only'
  );
  assert(
    carDetailContent.includes('if (isLoadingData) {'),
    'CarDetailPage: Explicit loading state present'
  );
  assert(
    carDetailContent.includes('<h2 style={{ color: \'var(--secondary)\', marginBottom: \'0.5rem\' }}>Vehicle Not Found</h2>'),
    'CarDetailPage: Explicit not-found state rendered when car missing'
  );

  // ---------------------------------------------------------------------------
  // 8. FareCalculator & AdminPricingPage Mock Removal
  // ---------------------------------------------------------------------------
  console.log('\n--- 8. FARE ENGINE & PRICING TARIFF MOCK REMOVAL ---');
  const fareCalcFiles = [
    path.join(rootDir, 'src', 'services', 'fareCalculator.ts'),
    path.join(rootDir, 'admin', 'src', 'services', 'fareCalculator.ts')
  ];

  for (const ff of fareCalcFiles) {
    const rel = path.relative(rootDir, ff);
    const content = fs.readFileSync(ff, 'utf8');

    assert(
      !content.includes('initialPricingRules'),
      `${rel}: initialPricingRules fallback completely removed`
    );
    assert(
      content.includes("disclaimer: 'Pricing tariff currently unavailable for this vehicle category.'"),
      `${rel}: Returns 0 fare and unavailable disclaimer when database pricing rules are empty`
    );
  }

  const pricingPageFiles = [
    path.join(rootDir, 'src', 'pages', 'admin', 'AdminPricingPage.tsx'),
    path.join(rootDir, 'admin', 'src', 'pages', 'admin', 'AdminPricingPage.tsx')
  ];

  for (const pf of pricingPageFiles) {
    const rel = path.relative(rootDir, pf);
    const content = fs.readFileSync(pf, 'utf8');

    assert(
      !content.includes('initialPricingRules'),
      `${rel}: initialPricingRules removed from page`
    );
    assert(
      content.includes('Discard unsaved changes and reload pricing from database?'),
      `${rel}: Reset button reloads real saved database state, does not overwrite with mock data`
    );
    assert(
      content.includes('No Pricing Rules Found'),
      `${rel}: Explicit empty state rendered when table has no rules`
    );
  }

  // ---------------------------------------------------------------------------
  // 9. Mock Data Files Cleaned
  // ---------------------------------------------------------------------------
  console.log('\n--- 9. mockData.ts PURGED OF MOCK RECORDS ---');
  const mockFiles = [
    path.join(rootDir, 'src', 'data', 'mockData.ts'),
    path.join(rootDir, 'admin', 'src', 'data', 'mockData.ts')
  ];

  for (const mf of mockFiles) {
    const rel = path.relative(rootDir, mf);
    const content = fs.readFileSync(mf, 'utf8');

    assert(!content.includes('car-1'), `${rel}: No mock car-1`);
    assert(!content.includes('bk-1'), `${rel}: No mock bk-1`);
    assert(!content.includes('drv-1'), `${rel}: No mock drv-1`);
    assert(!content.includes('cust-1'), `${rel}: No mock cust-1`);
    assert(!content.includes('rev-1'), `${rel}: No mock rev-1`);
    assert(!content.includes('inq-1'), `${rel}: No mock inq-1`);
    assert(!content.includes('a8ab37ed'), `${rel}: No hardcoded UUID in mockData`);
  }

  console.log('\n================================================================================');
  console.log(`TOTAL CHECKS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
  console.log('================================================================================');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runPhase4Verification();


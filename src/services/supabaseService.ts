import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  Car,
  VehicleCategory,
  FuelType,
  TransmissionType,
  CarStatus,
  Booking,
  BookingStatus,
  TripType,
  Driver,
  Customer,
  PricingRule,
  LocalPackagePricing,
  Review,
  ContactInquiry,
  WebsiteSettings
} from '../models/types';
import { StorageService, defaultCleanSettings } from './storageService';
import { isValidUUID } from '../utils/validators';

// ==============================================================================
// MAPPER UTILITIES (PostgreSQL snake_case <-> TypeScript camelCase)
// ==============================================================================

export const mapCarFromDb = (row: any): Car => {
  const images = row.image_url
    ? [row.image_url]
    : Array.isArray(row.images) && row.images.length > 0
    ? row.images
    : ['/images/sedan-dzire.jpg'];

  let features: string[] = [];
  if (Array.isArray(row.features)) {
    features = row.features;
  } else if (typeof row.features === 'string') {
    try {
      const parsed = JSON.parse(row.features);
      features = Array.isArray(parsed) ? parsed : [row.features];
    } catch {
      features = row.features.split(',').map((f: string) => f.trim()).filter(Boolean);
    }
  }

  const status: CarStatus = (row.availability_status || row.status || (row.is_active === false ? 'inactive' : 'available')) as CarStatus;

  return {
    id: row.id,
    name: row.name || 'Fleet Vehicle',
    brand: row.brand || '',
    model: row.model || '',
    category: (row.category || 'Sedan') as VehicleCategory,
    registrationNumber: row.registration_number || '',
    seatingCapacity: Number(row.seats ?? row.seating_capacity ?? 4),
    luggageCapacity: Number(row.luggage_capacity ?? 3),
    fuelType: (row.fuel_type || 'Petrol') as FuelType,
    transmission: (row.transmission || 'Manual') as TransmissionType,
    ac: row.ac !== false,
    features: features.length > 0 ? features : ['Air Conditioning', 'Sanitized Cabin', 'FastTag Enabled'],
    images,
    imageUrl: row.image_url || images[0],
    perKmRate: Number(row.per_km_rate ?? 13),
    minKm: Number(row.minimum_km ?? row.min_km ?? 250),
    status,
    isActive: row.is_active !== false && status !== 'inactive',
    rating: Number(row.rating || 4.9),
    tripsCompleted: Number(row.trips_completed || 0),
    description: row.description || '',
    popular: Boolean(row.popular),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

export const mapCarToDb = (car: Car) => {
  const imageUrl = (car.images && car.images[0]) || car.imageUrl || '/images/sedan-dzire.jpg';
  const availabilityStatus = car.status || 'available';
  const isActive = car.isActive !== undefined ? car.isActive : availabilityStatus !== 'inactive';

  return {
    name: car.name.trim(),
    brand: (car.brand || '').trim(),
    model: (car.model || '').trim(),
    category: car.category,
    registration_number: car.registrationNumber.trim().toUpperCase(),
    seats: Number(car.seatingCapacity) || 4,
    luggage_capacity: Number(car.luggageCapacity) || 3,
    fuel_type: car.fuelType,
    transmission: car.transmission,
    ac: car.ac !== false,
    features: Array.isArray(car.features) ? car.features : [],
    image_url: imageUrl,
    per_km_rate: Number(car.perKmRate),
    minimum_km: Number(car.minKm),
    availability_status: availabilityStatus,
    is_active: isActive,
    updated_at: new Date().toISOString()
  };
};

export const mapBookingFromDb = (row: any): Booking => {
  // Status mapping
  let bookingStatus: BookingStatus = 'New';
  const dbStatus = String(row.status || row.booking_status || '').toLowerCase();
  if (dbStatus === 'contacted') bookingStatus = 'Contacted';
  else if (dbStatus === 'confirmed') bookingStatus = 'Confirmed';
  else if (dbStatus === 'in_progress' || dbStatus === 'in progress') bookingStatus = 'In Progress';
  else if (dbStatus === 'completed') bookingStatus = 'Completed';
  else if (dbStatus === 'cancelled') bookingStatus = 'Cancelled';
  else if (dbStatus === 'pending') bookingStatus = 'Pending';
  else if (dbStatus === 'rejected') bookingStatus = 'Rejected';
  else bookingStatus = 'New';

  // Trip type mapping
  let tripType: TripType = 'oneway';
  const dbTripType = String(row.trip_type || '').toLowerCase();
  if (dbTripType === 'round_trip' || dbTripType === 'roundtrip') tripType = 'roundtrip';
  else if (dbTripType === 'local') tripType = 'local';
  else tripType = 'oneway';

  // Resolving customer info from joined relation or fields
  const customerName = row.customers?.full_name || row.customer_name || 'Guest Traveler';
  const mobileNumber = row.customers?.phone || row.mobile_number || '';
  const whatsappNumber = row.customers?.whatsapp || row.whatsapp_number || mobileNumber;
  const email = row.customers?.email || row.email || undefined;

  // Resolving vehicle category
  const vehicleCategory: VehicleCategory = (row.cars?.category || row.vehicle_category || 'Sedan') as VehicleCategory;
  const bookingRef = row.booking_reference || row.booking_number || `RAM-${(row.id || '').substring(0, 8).toUpperCase()}`;

  return {
    id: row.id,
    bookingNumber: bookingRef,
    customerId: row.customer_id || undefined,
    customerName,
    mobileNumber,
    whatsappNumber,
    email,
    pickupLocation: row.pickup_location || '',
    dropLocation: row.drop_location || '',
    tripStartDate: row.pickup_date || row.trip_start_date || '',
    tripStartTime: row.pickup_time || row.trip_start_time || '',
    returnDate: row.return_date || undefined,
    returnTime: row.return_time || undefined,
    passengers: Number(row.passenger_count ?? row.passengers ?? 1),
    vehicleCategory,
    specificCarId: row.car_id || row.specific_car_id || undefined,
    tripType,
    localPackageHours: row.local_package_hours ? Number(row.local_package_hours) : undefined,
    estimatedDistance: Number(row.estimated_distance || 0),
    estimatedFare: Number(row.fare_estimate ?? row.estimated_fare ?? 0),
    finalFare: row.final_fare != null ? Number(row.final_fare) : undefined,
    baseFare: Number(row.base_fare || row.fare_estimate || 0),
    driverAllowance: Number(row.driver_allowance || 0),
    nightCharges: Number(row.night_charges || 0),
    additionalCharges: Number(row.additional_charges || 0),
    tollNote: row.toll_note || 'Tolls & state taxes extra as per actuals',
    bookingStatus,
    adminNotes: row.notes || row.admin_notes || '',
    assignedDriverId: row.driver_id || row.assigned_driver_id || undefined,
    assignedCarId: row.car_id || row.assigned_car_id || undefined,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || row.created_at || new Date().toISOString()
  };
};

export const mapBookingToDb = (b: Partial<Booking>, customerId?: string) => {
  let dbStatus = 'new';
  const st = (b.bookingStatus || 'New').toLowerCase();
  if (st === 'contacted') dbStatus = 'contacted';
  else if (st === 'confirmed') dbStatus = 'confirmed';
  else if (st === 'in progress' || st === 'in_progress') dbStatus = 'in_progress';
  else if (st === 'completed') dbStatus = 'completed';
  else if (st === 'cancelled' || st === 'rejected') dbStatus = 'cancelled';
  else dbStatus = 'new';

  let dbTripType = 'one_way';
  if (b.tripType === 'roundtrip') dbTripType = 'round_trip';
  else if (b.tripType === 'local') dbTripType = 'local';
  else dbTripType = 'one_way';

  return {
    ...(b.bookingNumber ? { booking_reference: b.bookingNumber } : {}),
    customer_id: isValidUUID(customerId) ? customerId : isValidUUID(b.customerId) ? b.customerId : null,
    car_id: isValidUUID(b.assignedCarId) ? b.assignedCarId : isValidUUID(b.specificCarId) ? b.specificCarId : null,
    driver_id: isValidUUID(b.assignedDriverId) ? b.assignedDriverId : null,
    trip_type: dbTripType,
    pickup_location: (b.pickupLocation || '').trim(),
    drop_location: (b.dropLocation || '').trim(),
    pickup_date: b.tripStartDate,
    pickup_time: b.tripStartTime,
    return_date: b.returnDate || null,
    return_time: b.returnTime || null,
    passenger_count: Number(b.passengers || 1),
    notes: b.adminNotes ? b.adminNotes.trim() : null,
    fare_estimate: Number(b.estimatedFare || 0),
    ...(b.finalFare !== undefined ? { final_fare: Number(b.finalFare) } : {}),
    status: dbStatus,
    updated_at: new Date().toISOString()
  };
};

export const mapDriverFromDb = (row: any): Driver => {
  let status: Driver['status'] = 'available';
  const rawStatus = String(row.status || '').toLowerCase();
  if (rawStatus === 'assigned' || rawStatus === 'on_trip') status = 'assigned';
  else if (rawStatus === 'offline' || rawStatus === 'off_duty') status = 'offline';
  else if (rawStatus === 'inactive') status = 'inactive';
  else status = 'available';

  return {
    id: row.id,
    name: row.full_name || row.name || 'RAMDEV Chauffeur',
    fullName: row.full_name || row.name || 'RAMDEV Chauffeur',
    phone: row.phone || '',
    licenseNumber: row.license_number || '',
    status,
    notes: row.notes || undefined,
    experienceYears: Number(row.experience_years || 5),
    rating: Number(row.rating || 4.9),
    totalTrips: Number(row.total_trips || 0),
    assignedCarId: row.assigned_car_id || undefined,
    photoUrl: row.photo_url || undefined,
    joinedDate: row.joined_date || row.created_at,
    address: row.address || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

export const mapDriverToDb = (d: Partial<Driver>) => {
  let status = 'available';
  const rawStatus = String(d.status || '').toLowerCase();
  if (rawStatus === 'assigned' || rawStatus === 'on_trip') status = 'assigned';
  else if (rawStatus === 'offline' || rawStatus === 'off_duty') status = 'offline';
  else if (rawStatus === 'inactive') status = 'inactive';
  else status = 'available';

  return {
    full_name: (d.fullName || d.name || '').trim(),
    phone: (d.phone || '').trim(),
    license_number: (d.licenseNumber || '').trim().toUpperCase(),
    status,
    notes: d.notes ? d.notes.trim() : null,
    updated_at: new Date().toISOString()
  };
};

export const mapCustomerFromDb = (row: any): Customer => ({
  id: row.id,
  name: row.full_name || row.name || 'Valued Customer',
  fullName: row.full_name || row.name || 'Valued Customer',
  phone: row.phone || '',
  whatsapp: row.whatsapp || row.phone || '',
  email: row.email || undefined,
  address: row.address || undefined,
  city: row.address || row.city || 'Ahmedabad',
  authUserId: row.auth_user_id || undefined,
  totalTrips: Number(row.total_trips || 1),
  totalSpent: Number(row.total_spent || 0),
  lastBookingDate: row.last_booking_date || undefined,
  rating: Number(row.rating || 5.0),
  notes: row.notes || undefined,
  status: (row.status || 'active') as 'active' | 'vip' | 'blocked',
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

export const mapCustomerToDb = (c: Partial<Customer>) => ({
  full_name: (c.fullName || c.name || '').trim(),
  phone: (c.phone || '').trim(),
  whatsapp: (c.whatsapp || c.phone || '').trim(),
  email: c.email ? c.email.trim() : null,
  address: c.address ? c.address.trim() : null,
  auth_user_id: c.authUserId || null,
  updated_at: new Date().toISOString()
});

export const mapPricingRuleFromDb = (row: any): PricingRule => {
  const perKmRate = Number(row.per_km_rate ?? row.one_way_rate ?? 13);
  const minKm = Number(row.minimum_km ?? row.min_km_per_day ?? 250);
  const driverAllowance = Number(row.driver_allowance ?? row.driver_allowance_per_day ?? 350);
  const roundTripRate = Number(row.round_trip_rate ?? row.round_trip_per_km_rate ?? (perKmRate > 1 ? perKmRate - 0.5 : perKmRate));
  const extraKmRate = Number(row.extra_km_rate ?? perKmRate);
  const localPackageBase = Number(row.local_package_rate ?? perKmRate * 160);

  let localPackages: LocalPackagePricing[] = [];
  if (Array.isArray(row.local_packages) && row.local_packages.length > 0) {
    localPackages = row.local_packages;
  } else {
    const category = row.category || 'Sedan';
    const base4 = Math.round(localPackageBase > 0 ? localPackageBase * 0.55 : perKmRate * 90);
    const base8 = Math.round(localPackageBase > 0 ? localPackageBase : perKmRate * 160);
    const base12 = Math.round(localPackageBase > 0 ? localPackageBase * 1.4 : perKmRate * 225);

    localPackages = [
      { id: `${category.toLowerCase()}-4h-40k`, hours: 4, includedKm: 40, price: base4, extraHourRate: 150, extraKmRate: extraKmRate },
      { id: `${category.toLowerCase()}-8h-80k`, hours: 8, includedKm: 80, price: base8, extraHourRate: 180, extraKmRate: extraKmRate },
      { id: `${category.toLowerCase()}-12h-120k`, hours: 12, includedKm: 120, price: base12, extraHourRate: 200, extraKmRate: extraKmRate },
    ];
  }

  return {
    id: row.id,
    category: row.category as VehicleCategory,
    perKmRate,
    minimumKm: minKm,
    minKmPerDay: minKm,
    oneWayRate: Number(row.one_way_rate ?? perKmRate),
    oneWayMultiplier: Number(row.one_way_multiplier || 1.0),
    roundTripRate,
    roundTripPerKmRate: roundTripRate,
    driverAllowance,
    driverAllowancePerDay: driverAllowance,
    nightAllowance: Number(row.night_allowance ?? row.night_charges ?? 250),
    extraKmRate,
    localPackageRate: Number(row.local_package_rate ?? localPackages[1]?.price ?? 2000),
    localPackages,
    tollTaxesText: row.toll_taxes_text || 'Toll tax, state border tax, and parking charges are extra as per actual receipts.',
    isActive: row.is_active !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

export const mapPricingRuleToDb = (r: PricingRule) => {
  const perKmRate = Number(r.perKmRate || r.oneWayRate || 13);
  const minKm = Number(r.minKmPerDay || r.minimumKm || 250);
  const driverAllowance = Number(r.driverAllowancePerDay || r.driverAllowance || 350);
  const roundTripRate = Number(r.roundTripPerKmRate || r.roundTripRate || perKmRate);
  const extraKmRate = Number(r.extraKmRate || perKmRate);
  const localPackageRate = Number(r.localPackageRate || r.localPackages?.[1]?.price || 2000);

  return {
    category: r.category,
    per_km_rate: perKmRate,
    minimum_km: minKm,
    driver_allowance: driverAllowance,
    extra_km_rate: extraKmRate,
    one_way_rate: perKmRate,
    round_trip_rate: roundTripRate,
    local_package_rate: localPackageRate,
    is_active: r.isActive !== false,
    updated_at: new Date().toISOString()
  };
};

export const mapReviewFromDb = (row: any): Review => {
  const status: 'pending' | 'approved' | 'rejected' =
    row.status === 'approved' || row.status === 'rejected' || row.status === 'pending'
      ? row.status
      : row.approved === false
      ? 'pending'
      : 'approved';

  const isApproved = status === 'approved' || row.approved === true;
  const customerName = row.customers?.full_name || row.customer_name || 'Valued Traveler';
  const city = row.customers?.address || row.city || 'Ahmedabad, Gujarat';

  let tripRoute = row.trip_route || 'Intercity Tour';
  if (row.bookings) {
    const pLoc = row.bookings.pickup_location || 'Ahmedabad';
    const dLoc = row.bookings.drop_location || 'Gujarat';
    tripRoute = `${pLoc} to ${dLoc}`;
  }

  const vehicleUsed = row.bookings?.cars?.name || row.vehicle_used || 'Toyota Innova Crysta';
  const bookingReference = row.bookings?.booking_reference || undefined;
  const date = row.created_at ? row.created_at.split('T')[0] : (row.date || new Date().toISOString().split('T')[0]);

  return {
    id: row.id,
    customerId: row.customer_id || undefined,
    bookingId: row.booking_id || undefined,
    customerName,
    city,
    rating: Math.min(5, Math.max(1, Math.round(Number(row.rating || 5)))),
    comment: row.comment || '',
    tripRoute,
    vehicleUsed,
    date,
    approved: isApproved,
    status,
    bookingReference,
    avatarUrl: row.avatar_url || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

export const mapReviewToDb = (rev: Partial<Review>) => {
  const status = rev.status || (rev.approved ? 'approved' : 'pending');
  return {
    customer_id: rev.customerId && rev.customerId.length > 20 && !rev.customerId.startsWith('cust-') ? rev.customerId : null,
    booking_id: rev.bookingId && rev.bookingId.length > 20 && !rev.bookingId.startsWith('bk-') ? rev.bookingId : null,
    rating: Math.min(5, Math.max(1, Math.round(Number(rev.rating || 5)))),
    comment: (rev.comment || '').trim(),
    status,
    updated_at: new Date().toISOString()
  };
};

export const mapInquiryFromDb = (row: any): ContactInquiry => ({
  id: row.id,
  name: row.name || 'Anonymous Traveler',
  phone: row.phone || '',
  email: row.email || '',
  subject: row.subject || 'Website Inquiry',
  message: row.message || '',
  status: (row.status || 'new') as 'new' | 'contacted' | 'resolved' | 'closed',
  createdAt: row.created_at || new Date().toISOString(),
  updatedAt: row.updated_at
});

export const mapInquiryToDb = (inq: Partial<ContactInquiry>) => ({
  name: (inq.name || '').trim(),
  phone: (inq.phone || '').trim(),
  email: inq.email ? inq.email.trim() : null,
  subject: (inq.subject || 'Outstation Cab Inquiry').trim(),
  message: (inq.message || '').trim(),
  status: inq.status || 'new',
  updated_at: new Date().toISOString()
});

export const mapSettingsFromDb = (row: any): WebsiteSettings => {
  const phone = row.phone || row.phone_primary || row.phonePrimary || '';
  const whatsapp = row.whatsapp || row.whatsapp_number || row.whatsappNumber || '';
  const email = row.email || '';
  const address = row.address || '';
  const mapsUrl = row.maps_url || row.google_maps_url || row.googleMapsUrl || '';

  let businessHours = '24 Hours / 7 Days a Week (Round the Clock Support)';
  if (row.business_hours || row.working_hours) {
    const rawHours = row.business_hours || row.working_hours;
    if (typeof rawHours === 'string' && rawHours.trim().length > 0) {
      businessHours = rawHours;
    } else if (typeof rawHours === 'object' && Object.keys(rawHours).length > 0) {
      businessHours = rawHours.text || JSON.stringify(rawHours);
    }
  }

  let socialLinks: any = {};
  if (row.social_links) {
    socialLinks = typeof row.social_links === 'string' ? JSON.parse(row.social_links || '{}') : row.social_links;
  }

  const phoneSecondary =
    row.phone_secondary ||
    row.phoneSecondary ||
    socialLinks.phoneSecondary ||
    socialLinks.phone_secondary ||
    '';

  const tagline = row.tagline || socialLinks.tagline || 'Premium Outstation & Local Car Rental Service';
  const whatsappDefaultMessage = row.whatsapp_default_message || socialLinks.whatsappDefaultMessage || 'Hello RAMDEV Tours & Travels, I would like to inquire about booking a cab.';
  const heroHeadline = row.hero_headline || socialLinks.heroHeadline || 'Premium Cab Rentals & Intercity Tours Across Gujarat & Beyond';
  const heroSubheadline = row.hero_subheadline || socialLinks.heroSubheadline || 'Reliable Hatchbacks, Sedans & Luxury SUVs at transparent per-km rates.';
  const aboutStory = row.about_story || socialLinks.aboutStory || 'Founded in Ahmedabad, RAMDEV Tours & Travels provides 24x7 verified chauffeur-driven car rentals across Gujarat and all-India outstation destinations.';
  const metaTitle = row.meta_title || socialLinks.metaTitle || 'RAMDEV Tours & Travels | Best Outstation & Local Taxi Service in Ahmedabad';
  const metaDescription = row.meta_description || socialLinks.metaDescription || 'Book sanitized Hatchback, Sedan, and SUV cabs for one-way drops, roundtrips, and holiday tours.';

  return {
    id: row.id || '',
    businessName: row.business_name || 'RAMDEV Tours & Travels',
    phone,
    whatsapp,
    email,
    address,
    mapsUrl,
    businessHours,
    socialLinks,
    logoUrl: row.logo_url || '/images/logo.png',
    updatedAt: row.updated_at,

    // Backwards compatibility & UI aliases
    phonePrimary: phone,
    phoneSecondary,
    whatsappNumber: whatsapp,
    googleMapsUrl: mapsUrl,
    workingHours: typeof businessHours === 'string' ? businessHours : '24 Hours / 7 Days a Week',
    tagline,
    whatsappDefaultMessage,
    socialFacebook: socialLinks.facebook || row.social_facebook || '',
    socialInstagram: socialLinks.instagram || row.social_instagram || '',
    socialTwitter: socialLinks.twitter || row.social_twitter || '',
    socialYoutube: socialLinks.youtube || row.social_youtube || '',
    heroHeadline,
    heroSubheadline,
    aboutStory,
    metaTitle,
    metaDescription,
    currencySymbol: row.currency_symbol || '₹',
    enableInstantWhatsappBooking: row.enable_instant_whatsapp_booking ?? true,
    allowAdvanceBookingsOnly: row.allow_advance_bookings_only ?? false,
    disclaimerText: row.disclaimer_text || 'Toll taxes, state border permits, and parking charges extra as per actual receipts.'
  };
};

export const mapSettingsToDb = (s: Partial<WebsiteSettings>) => {
  const phone = s.phone || s.phonePrimary || '';
  const whatsapp = s.whatsapp || s.whatsappNumber || '';
  const email = s.email || '';
  const address = s.address || '';
  const mapsUrl = s.mapsUrl || s.googleMapsUrl || '';

  let socialLinks: any = {};
  if (s.socialLinks && typeof s.socialLinks === 'object') {
    socialLinks = { ...s.socialLinks };
  } else if (typeof s.socialLinks === 'string') {
    try {
      socialLinks = JSON.parse(s.socialLinks);
    } catch {
      socialLinks = {};
    }
  }

  // Preserve social channels
  socialLinks.facebook = s.socialFacebook !== undefined ? s.socialFacebook : (socialLinks.facebook || '');
  socialLinks.instagram = s.socialInstagram !== undefined ? s.socialInstagram : (socialLinks.instagram || '');
  socialLinks.twitter = s.socialTwitter !== undefined ? s.socialTwitter : (socialLinks.twitter || '');
  socialLinks.youtube = s.socialYoutube !== undefined ? s.socialYoutube : (socialLinks.youtube || '');

  // Secondary helpline & brand/SEO attributes in social_links JSON for seamless persistence
  if (s.phoneSecondary !== undefined) {
    socialLinks.phoneSecondary = s.phoneSecondary;
    socialLinks.phone_secondary = s.phoneSecondary;
  }
  if (s.tagline !== undefined) socialLinks.tagline = s.tagline;
  if (s.whatsappDefaultMessage !== undefined) socialLinks.whatsappDefaultMessage = s.whatsappDefaultMessage;
  if (s.heroHeadline !== undefined) socialLinks.heroHeadline = s.heroHeadline;
  if (s.heroSubheadline !== undefined) socialLinks.heroSubheadline = s.heroSubheadline;
  if (s.aboutStory !== undefined) socialLinks.aboutStory = s.aboutStory;
  if (s.metaTitle !== undefined) socialLinks.metaTitle = s.metaTitle;
  if (s.metaDescription !== undefined) socialLinks.metaDescription = s.metaDescription;

  return {
    business_name: (s.businessName || 'RAMDEV Tours & Travels').trim(),
    phone: phone.trim(),
    whatsapp: whatsapp.trim(),
    email: email.trim(),
    address: address.trim(),
    maps_url: mapsUrl.trim(),
    business_hours: typeof s.businessHours === 'string' ? s.businessHours : s.workingHours || '24 Hours / 7 Days a Week',
    social_links: socialLinks,
    logo_url: s.logoUrl || null,
    updated_at: new Date().toISOString()
  };
};

// ==============================================================================
// ASYNCHRONOUS SUPABASE SERVICE CLASS
// ==============================================================================

export class SupabaseService {
  // Cars
  static async getCars(): Promise<Car[]> {
    if (!isSupabaseConfigured()) {
      return [];
    }
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .order('per_km_rate', { ascending: true });

      if (error) {
        console.error('Supabase getCars error:', error.message);
        throw new Error(error.message);
      }

      if (Array.isArray(data)) {
        return data.map(mapCarFromDb);
      }
      return [];
    } catch (err: any) {
      console.error('Supabase getCars exception:', err?.message);
      throw err;
    }
  }

  static async getCarById(id: string): Promise<Car | null> {
    if (!isValidUUID(id)) return null;
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) return null;
      return mapCarFromDb(data);
    } catch {
      return null;
    }
  }

  static async saveCar(car: Car): Promise<{ success: boolean; data?: Car; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Database connection not configured.' };
    }
    if (car.id && !isValidUUID(car.id)) {
      return { success: false, error: 'Invalid vehicle identifier: Must be a valid UUID for updates.' };
    }

    try {
      const payload = mapCarToDb(car);
      const isExisting = isValidUUID(car.id);

      if (isExisting) {
        const { data, error } = await supabase
          .from('cars')
          .update(payload)
          .eq('id', car.id)
          .select()
          .single();

        if (error) {
          if (error.code === '23505') {
            return { success: false, error: `A vehicle with registration number "${car.registrationNumber}" already exists in the fleet.` };
          }
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to update fleet vehicles.' };
          }
          return { success: false, error: error.message };
        }

        const saved = data ? mapCarFromDb(data) : car;
        return { success: true, data: saved };
      } else {
        const { data, error } = await supabase
          .from('cars')
          .insert([payload])
          .select()
          .single();

        if (error) {
          if (error.code === '23505') {
            return { success: false, error: `A vehicle with registration number "${car.registrationNumber}" already exists in the fleet.` };
          }
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to add fleet vehicles.' };
          }
          return { success: false, error: error.message };
        }

        const saved = data ? mapCarFromDb(data) : car;
        return { success: true, data: saved };
      }
    } catch (e: any) {
      console.error('Supabase saveCar error:', e);
      return { success: false, error: e?.message || 'Failed to save vehicle to Supabase database.' };
    }
  }

  static async deleteCar(id: string): Promise<{ success: boolean; deactivated?: boolean; message?: string; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid vehicle identifier.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };

    try {
      const { error } = await supabase.from('cars').delete().eq('id', id);

      if (error) {
        // If referenced by foreign keys (e.g. bookings or drivers), deactivate safely
        if (
          error.code === '23503' ||
          error.message.toLowerCase().includes('violates foreign key') ||
          error.message.toLowerCase().includes('referenced')
        ) {
          const { error: deactErr } = await supabase
            .from('cars')
            .update({ availability_status: 'inactive', is_active: false, updated_at: new Date().toISOString() })
            .eq('id', id);

          if (deactErr) {
            return { success: false, error: `Could not deactivate vehicle: ${deactErr.message}` };
          }

          return {
            success: true,
            deactivated: true,
            message: 'Vehicle is linked to existing bookings or driver records. It has been safely deactivated and hidden from public booking instead of hard-deleted.'
          };
        }

        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to delete fleet vehicles.' };
        }

        return { success: false, error: error.message };
      }

      return { success: true, deactivated: false, message: 'Vehicle permanently removed from fleet.' };
    } catch (e: any) {
      console.error('Supabase deleteCar error:', e);
      return { success: false, error: e?.message || 'Failed to delete vehicle.' };
    }
  }

  static async updateCarStatus(id: string, status: CarStatus): Promise<{ success: boolean; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid vehicle identifier.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    try {
      const { error } = await supabase
        .from('cars')
        .update({
          availability_status: status,
          is_active: status !== 'inactive',
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to update vehicle availability.' };
    }
  }

  // Customers
  static async getCustomers(): Promise<Customer[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getCustomers error:', error.message);
        throw new Error(error.message);
      }
      if (Array.isArray(data)) {
        return data.map(mapCustomerFromDb);
      }
      return [];
    } catch (e: any) {
      console.error('Supabase getCustomers exception:', e?.message);
      throw e;
    }
  }

  static async getCustomerById(id: string): Promise<Customer | null> {
    if (!isValidUUID(id)) return null;
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) return null;
      return mapCustomerFromDb(data);
    } catch {
      return null;
    }
  }

  static async saveCustomer(customer: Customer): Promise<{ success: boolean; data?: Customer; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    if (customer.id && !isValidUUID(customer.id)) {
      return { success: false, error: 'Invalid customer identifier: Must be a valid UUID for updates.' };
    }
    try {
      const cleanPhone = customer.phone.replace(/\D/g, '').slice(-10);
      const payload = mapCustomerToDb(customer);
      const isExisting = isValidUUID(customer.id);

      // Duplicate phone conflict check
      let dupQuery = supabase.from('customers').select('id, full_name, phone').eq('phone', cleanPhone);
      if (isExisting) {
        dupQuery = dupQuery.neq('id', customer.id);
      }
      const { data: duplicates } = await dupQuery;
      if (Array.isArray(duplicates) && duplicates.length > 0) {
        return {
          success: false,
          error: `Another customer "${duplicates[0].full_name}" is already registered with mobile number "${cleanPhone}".`
        };
      }

      if (isExisting) {
        const { data, error } = await supabase
          .from('customers')
          .update(payload)
          .eq('id', customer.id)
          .select()
          .single();

        if (error) {
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to update customer profiles.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapCustomerFromDb(data) : customer };
      } else {
        const { data, error } = await supabase
          .from('customers')
          .insert([payload])
          .select()
          .single();

        if (error) {
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to create customer profiles.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapCustomerFromDb(data) : customer };
      }
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to save customer profile.' };
    }
  }

  static async deleteCustomer(id: string): Promise<{ success: boolean; message?: string; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid customer identifier. Cannot delete non-UUID customer record.' };
    }
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Database connection not configured.' };
    }
    try {
      // Check if bookings reference this customer
      const { data: referencedBookings } = await supabase
        .from('bookings')
        .select('id, booking_reference')
        .eq('customer_id', id)
        .limit(5);

      if (Array.isArray(referencedBookings) && referencedBookings.length > 0) {
        return {
          success: false,
          error: `Customer is linked to ${referencedBookings.length} booking record(s) (e.g. #${referencedBookings[0].booking_reference}). Customer cannot be deleted to preserve audit and financial records.`
        };
      }

      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) {
        if (error.code === '23503' || error.message.toLowerCase().includes('violates foreign key')) {
          return {
            success: false,
            error: 'Customer is linked to existing booking reservations and cannot be deleted.'
          };
        }
        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to remove customer records.' };
        }
        return { success: false, error: error.message };
      }

      return { success: true, message: 'Customer record deleted successfully.' };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to delete customer.' };
    }
  }

  static async getCustomerBookingHistory(customerId: string): Promise<Booking[]> {
    if (!isSupabaseConfigured()) {
      const all = StorageService.getBookings();
      return all.filter((b) => b.customerId === customerId);
    }
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, customers(*), cars(*), drivers(*)')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });

      if (error || !data) return [];
      return data.map(mapBookingFromDb);
    } catch {
      return [];
    }
  }

  static async findOrCreateCustomer(customer: {
    fullName: string;
    phone: string;
    whatsapp?: string;
    email?: string;
    address?: string;
  }): Promise<{ id?: string; customer?: Customer; error?: string }> {
    if (!isSupabaseConfigured()) return {};
    try {
      const cleanPhone = customer.phone.replace(/\D/g, '').slice(-10);
      if (!cleanPhone) return {};

      // 1. Check if customer already exists by phone
      const { data: existing, error: findErr } = await supabase
        .from('customers')
        .select('*')
        .ilike('phone', `%${cleanPhone}%`)
        .limit(1);

      if (!findErr && Array.isArray(existing) && existing.length > 0) {
        const found = mapCustomerFromDb(existing[0]);
        return { id: found.id, customer: found };
      }

      // 2. If not found, insert new customer
      const payload = {
        full_name: customer.fullName.trim(),
        phone: cleanPhone,
        whatsapp: (customer.whatsapp || customer.phone).replace(/\D/g, '').slice(-10) || cleanPhone,
        email: customer.email ? customer.email.trim() : null,
        address: customer.address ? customer.address.trim() : null
      };

      const { data: inserted, error: insertErr } = await supabase
        .from('customers')
        .insert([payload])
        .select('*')
        .single();

      if (insertErr || !inserted) {
        console.warn('Supabase customer insert notice:', insertErr?.message);
        return {};
      }

      const created = mapCustomerFromDb(inserted);
      return { id: created.id, customer: created };
    } catch (e: any) {
      console.warn('Supabase findOrCreateCustomer error:', e?.message);
      return {};
    }
  }

  // Bookings
  static async getBookings(): Promise<Booking[]> {
    if (!isSupabaseConfigured()) {
      return [];
    }
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, customers(*), cars(*), drivers(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getBookings error:', error.message);
        throw new Error(error.message);
      }

      if (Array.isArray(data)) {
        return data.map(mapBookingFromDb);
      }
      return [];
    } catch (err: any) {
      console.error('Supabase getBookings exception:', err?.message);
      throw err;
    }
  }

  static async getBookingById(id: string): Promise<Booking | null> {
    if (!isValidUUID(id)) return null;
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, customers(*), cars(*), drivers(*)')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) return null;
      return mapBookingFromDb(data);
    } catch {
      return null;
    }
  }

  static async createBooking(
    booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Booking> {
    if (!isSupabaseConfigured()) {
      throw new Error('Database connection not configured.');
    }

    try {
      // 1. Find or create customer record in public.customers
      let customerId = booking.customerId;
      if (!customerId && booking.mobileNumber) {
        const custResult = await this.findOrCreateCustomer({
          fullName: booking.customerName,
          phone: booking.mobileNumber,
          whatsapp: booking.whatsappNumber,
          email: booking.email,
          address: booking.pickupLocation
        });
        customerId = custResult.id;
      }

      // 2. Prepare payload for public.bookings
      const dbPayload = mapBookingToDb(booking, customerId);

      // Ensure booking reference is present if generated
      if (!dbPayload.booking_reference && booking.bookingNumber) {
        dbPayload.booking_reference = booking.bookingNumber;
      }

      const { data, error } = await supabase
        .from('bookings')
        .insert([dbPayload])
        .select('*, customers(*), cars(*), drivers(*)')
        .single();

      if (error || !data) {
        console.error('Supabase createBooking error:', error?.message);
        throw new Error(error?.message || 'Failed to create booking in database.');
      }

      return mapBookingFromDb(data);
    } catch (e: any) {
      console.error('Supabase createBooking exception:', e?.message);
      throw e;
    }
  }

  static async updateBooking(booking: Booking): Promise<{ success: boolean; data?: Booking; error?: string }> {
    if (!isValidUUID(booking.id)) {
      return { success: false, error: 'Invalid booking identifier.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };

    try {
      const dbPayload = mapBookingToDb(booking, booking.customerId);

      const { data, error } = await supabase
        .from('bookings')
        .update(dbPayload)
        .eq('id', booking.id)
        .select('*, customers(*), cars(*), drivers(*)')
        .single();

      if (error) {
        console.error('Supabase updateBooking error:', error.message);
        return { success: false, error: error.message };
      }

      const updated = data ? mapBookingFromDb(data) : booking;
      return { success: true, data: updated };
    } catch (e: any) {
      console.error('Supabase updateBooking error:', e);
      return { success: false, error: e?.message || 'Failed to update booking in database.' };
    }
  }

  static async deleteBooking(id: string, bookingNumber?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    if (id && !isValidUUID(id) && (!bookingNumber || !bookingNumber.trim())) {
      return { success: false, error: 'Invalid booking identifier: Must be a valid UUID.' };
    }

    try {
      let query = supabase.from('bookings').delete();
      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (bookingNumber && bookingNumber.trim()) {
        query = query.eq('booking_reference', bookingNumber.trim().toUpperCase());
      } else {
        return { success: false, error: 'Invalid booking identifier.' };
      }

      const { error } = await query;
      if (error) {
        console.error('Supabase deleteBooking notice:', error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (e: any) {
      console.error('Supabase deleteBooking error:', e);
      return { success: false, error: e?.message || 'Failed to delete booking.' };
    }
  }

  static async trackBooking(bookingNumber: string, mobileNumber: string): Promise<Booking | null> {
    const cleanRef = bookingNumber.trim().toUpperCase();
    const cleanMobile = mobileNumber.replace(/\D/g, '').slice(-10);

    if (!cleanRef || !cleanMobile) return null;
    if (!isSupabaseConfigured()) return null;

    try {
      // 1. Query matching booking by reference
      const { data, error } = await supabase
        .from('bookings')
        .select('*, customers(*), cars(*), drivers(*)')
        .ilike('booking_reference', cleanRef)
        .limit(5);

      if (error || !data || data.length === 0) {
        return null;
      }

      // 2. Secure phone verification: match against customer's phone or booking notes
      const matchingRow = data.find((row: any) => {
        const custPhone = String(row.customers?.phone || '').replace(/\D/g, '').slice(-10);
        const custWhatsapp = String(row.customers?.whatsapp || '').replace(/\D/g, '').slice(-10);
        const notes = String(row.notes || '');
        return (
          (custPhone && custPhone === cleanMobile) ||
          (custWhatsapp && custWhatsapp === cleanMobile) ||
          notes.includes(cleanMobile)
        );
      });

      if (matchingRow) {
        return mapBookingFromDb(matchingRow);
      }

      return null;
    } catch (err) {
      console.error('Supabase trackBooking exception:', err);
      return null;
    }
  }

  // Drivers
  static async getDrivers(): Promise<Driver[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('drivers')
        .select('*')
        .order('full_name', { ascending: true });

      if (error) {
        console.error('Supabase getDrivers error:', error.message);
        throw new Error(error.message);
      }
      if (Array.isArray(data)) {
        return data.map(mapDriverFromDb);
      }
      return [];
    } catch (e: any) {
      console.error('Supabase getDrivers exception:', e?.message);
      throw e;
    }
  }

  static async getDriverById(id: string): Promise<Driver | null> {
    if (!isValidUUID(id)) return null;
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase
        .from('drivers')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) return null;
      return mapDriverFromDb(data);
    } catch {
      return null;
    }
  }

  static async saveDriver(driver: Driver): Promise<{ success: boolean; data?: Driver; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    if (driver.id && !isValidUUID(driver.id)) {
      return { success: false, error: 'Invalid chauffeur identifier: Must be a valid UUID for updates.' };
    }
    try {
      const payload = mapDriverToDb(driver);
      const isExisting = isValidUUID(driver.id);

      if (isExisting) {
        const { data, error } = await supabase
          .from('drivers')
          .update(payload)
          .eq('id', driver.id)
          .select()
          .single();

        if (error) {
          if (error.code === '23505') {
            return { success: false, error: `A driver with license number "${driver.licenseNumber}" or phone "${driver.phone}" already exists.` };
          }
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to update chauffeur records.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapDriverFromDb(data) : driver };
      } else {
        const { data, error } = await supabase
          .from('drivers')
          .insert([payload])
          .select()
          .single();

        if (error) {
          if (error.code === '23505') {
            return { success: false, error: `A driver with license number "${driver.licenseNumber}" or phone "${driver.phone}" already exists.` };
          }
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to add chauffeurs.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapDriverFromDb(data) : driver };
      }
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to save chauffeur to database.' };
    }
  }

  static async deleteDriver(id: string): Promise<{ success: boolean; deactivated?: boolean; message?: string; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid chauffeur identifier.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    try {
      const { error } = await supabase.from('drivers').delete().eq('id', id);
      if (error) {
        if (
          error.code === '23503' ||
          error.message.toLowerCase().includes('violates foreign key') ||
          error.message.toLowerCase().includes('referenced')
        ) {
          const { error: deactErr } = await supabase
            .from('drivers')
            .update({ status: 'inactive', updated_at: new Date().toISOString() })
            .eq('id', id);

          if (deactErr) {
            return { success: false, error: `Could not deactivate driver: ${deactErr.message}` };
          }

          return {
            success: true,
            deactivated: true,
            message: 'Driver is linked to existing booking reservations. Status was safely changed to INACTIVE instead of deleting.'
          };
        }
        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to remove chauffeurs.' };
        }
        return { success: false, error: error.message };
      }
      return { success: true, deactivated: false, message: 'Chauffeur record deleted.' };
    } catch (e: any) {
      console.error('Supabase deleteDriver error:', e);
      return { success: false, error: e?.message || 'Failed to delete driver.' };
    }
  }

  // Pricing
  static async getPricingRules(): Promise<PricingRule[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('pricing_rules')
        .select('*')
        .order('per_km_rate', { ascending: true });

      if (error) {
        console.error('Supabase getPricingRules error:', error.message);
        throw new Error(error.message);
      }
      if (Array.isArray(data)) {
        return data.map(mapPricingRuleFromDb);
      }
      return [];
    } catch (e: any) {
      console.error('Supabase getPricingRules exception:', e?.message);
      throw e;
    }
  }

  static async savePricingRules(rules: PricingRule[]): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    for (const r of rules) {
      if (r.id && !isValidUUID(r.id)) {
        return { success: false, error: `Invalid pricing rule identifier for ${r.category}: Must be a valid UUID.` };
      }
    }
    try {
      for (const r of rules) {
        const payload = mapPricingRuleToDb(r);
        const isExisting = isValidUUID(r.id);

        if (isExisting) {
          const { error: upErr } = await supabase
            .from('pricing_rules')
            .update(payload)
            .eq('id', r.id);

          if (upErr) {
            console.error(`Supabase update pricing for ${r.category} error:`, upErr.message);
            return { success: false, error: upErr.message };
          }
        } else {
          const existing = await supabase.from('pricing_rules').select('id').eq('category', r.category).limit(1);
          if (existing.data && existing.data.length > 0) {
            const { error: upErr } = await supabase
              .from('pricing_rules')
              .update(payload)
              .eq('id', existing.data[0].id);

            if (upErr) {
              console.error(`Supabase update pricing for ${r.category} error:`, upErr.message);
              return { success: false, error: upErr.message };
            }
          } else {
            const { error: insErr } = await supabase
              .from('pricing_rules')
              .insert([payload]);

            if (insErr) {
              console.error(`Supabase insert pricing for ${r.category} error:`, insErr.message);
              return { success: false, error: insErr.message };
            }
          }
        }
      }
      return { success: true };
    } catch (e: any) {
      console.error('Supabase savePricingRules error:', e);
      return { success: false, error: e?.message || 'Failed to save pricing rules to database.' };
    }
  }

  // Reviews
  static async getReviews(): Promise<Review[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, customers(*), bookings(*, cars(*))')
        .order('created_at', { ascending: false });

      if (error) {
        // Fallback query without joins if any relation error occurs
        const { data: rawData, error: rawErr } = await supabase
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false });

        if (rawErr) {
          console.error('Supabase getReviews error:', rawErr.message);
          throw new Error(rawErr.message);
        }
        return Array.isArray(rawData) ? rawData.map(mapReviewFromDb) : [];
      }
      if (Array.isArray(data)) {
        return data.map(mapReviewFromDb);
      }
      return [];
    } catch (err: any) {
      console.error('Supabase getReviews exception:', err?.message);
      throw err;
    }
  }

  static async getApprovedReviews(): Promise<Review[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, customers(full_name, address), bookings(pickup_location, drop_location, cars(name))')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (error || !data) {
        const { data: rawApproved, error: rawErr } = await supabase
          .from('reviews')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false });
        if (rawErr) {
          console.error('Supabase getApprovedReviews error:', rawErr.message);
          throw new Error(rawErr.message);
        }
        return Array.isArray(rawApproved) ? rawApproved.map(mapReviewFromDb) : [];
      }
      return data.map(mapReviewFromDb);
    } catch (err: any) {
      console.error('Supabase getApprovedReviews exception:', err?.message);
      throw err;
    }
  }

  static async getReviewById(id: string): Promise<Review | null> {
    if (!isValidUUID(id)) return null;
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, customers(*), bookings(*, cars(*))')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) return null;
      return mapReviewFromDb(data);
    } catch {
      return null;
    }
  }

  static async saveReview(rev: Review): Promise<{ success: boolean; data?: Review; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    if (rev.id && !isValidUUID(rev.id)) {
      return { success: false, error: 'Invalid review identifier: Must be a valid UUID for updates.' };
    }
    try {
      const isExisting = isValidUUID(rev.id);
      const payload = mapReviewToDb(rev);

      // Validate rating
      if (!payload.rating || payload.rating < 1 || payload.rating > 5) {
        return { success: false, error: 'Rating must be an integer between 1 and 5 stars.' };
      }

      // Validate comment
      if (!payload.comment || payload.comment.length < 5) {
        return { success: false, error: 'Written review comment must be at least 5 characters.' };
      }

      // Check duplicate review if customerId and bookingId are specified
      if (!isExisting && payload.customer_id && payload.booking_id) {
        const { data: existingRevs } = await supabase
          .from('reviews')
          .select('id')
          .eq('customer_id', payload.customer_id)
          .eq('booking_id', payload.booking_id)
          .limit(1);

        if (Array.isArray(existingRevs) && existingRevs.length > 0) {
          return {
            success: false,
            error: 'A review has already been submitted for this specific booking reservation.'
          };
        }
      }

      if (isExisting) {
        const { data, error } = await supabase
          .from('reviews')
          .update(payload)
          .eq('id', rev.id)
          .select('*, customers(*), bookings(*, cars(*))')
          .single();

        if (error) {
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to moderate reviews.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapReviewFromDb(data) : rev };
      } else {
        const { data, error } = await supabase
          .from('reviews')
          .insert([payload])
          .select('*, customers(*), bookings(*, cars(*))')
          .single();

        if (error) {
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to submit reviews.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapReviewFromDb(data) : rev };
      }
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to save review.' };
    }
  }

  static async updateReviewStatus(id: string, status: 'pending' | 'approved' | 'rejected'): Promise<{ success: boolean; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid review identifier.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) {
        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to change review status.' };
        }
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to update review status.' };
    }
  }

  static async deleteReview(id: string): Promise<{ success: boolean; message?: string; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid review identifier.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) {
        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to delete reviews.' };
        }
        return { success: false, error: error.message };
      }
      return { success: true, message: 'Review record deleted.' };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to delete review.' };
    }
  }

  static async submitCustomerReview(input: {
    customerName: string;
    phone?: string;
    bookingReference?: string;
    rating: number;
    comment: string;
  }): Promise<{ success: boolean; error?: string; message?: string }> {
    const trimmedName = (input.customerName || '').trim();
    const trimmedComment = (input.comment || '').trim();
    const ratingNum = Math.min(5, Math.max(1, Math.round(Number(input.rating || 5))));

    if (!trimmedName || trimmedName.length < 2) {
      return { success: false, error: 'Please enter your name (at least 2 characters).' };
    }
    if (!trimmedComment || trimmedComment.length < 5) {
      return { success: false, error: 'Please write a review of at least 5 characters.' };
    }

    let customerId: string | undefined;
    let bookingId: string | undefined;

    if (isSupabaseConfigured()) {
      try {
        // 1. Resolve customer if phone is provided
        if (input.phone) {
          const cleanPhone = input.phone.replace(/\D/g, '').slice(-10);
          if (cleanPhone) {
            const { data: custData } = await supabase
              .from('customers')
              .select('id')
              .ilike('phone', `%${cleanPhone}%`)
              .limit(1);

            if (Array.isArray(custData) && custData.length > 0) {
              customerId = custData[0].id;
            }
          }
        }

        // 2. Resolve and validate booking if bookingReference provided
        if (input.bookingReference) {
          const cleanRef = input.bookingReference.trim().toUpperCase();
          const { data: bkData } = await supabase
            .from('bookings')
            .select('id, customer_id')
            .ilike('booking_reference', `%${cleanRef}%`)
            .limit(1);

          if (Array.isArray(bkData) && bkData.length > 0) {
            bookingId = bkData[0].id;
            // Validate booking ownership
            if (customerId && bkData[0].customer_id && bkData[0].customer_id !== customerId) {
              return {
                success: false,
                error: 'The provided booking reference does not match your customer profile.'
              };
            }
            if (!customerId && bkData[0].customer_id) {
              customerId = bkData[0].customer_id;
            }
          }
        }

        // 3. Duplicate check
        if (customerId && bookingId) {
          const { data: existingRev } = await supabase
            .from('reviews')
            .select('id')
            .eq('customer_id', customerId)
            .eq('booking_id', bookingId)
            .limit(1);

          if (Array.isArray(existingRev) && existingRev.length > 0) {
            return {
              success: false,
              error: 'You have already submitted a review for this booking reservation.'
            };
          }
        }
      } catch (err: any) {
        console.warn('Customer review verification notice:', err?.message);
      }
    }

    const reviewObj: Review = {
      id: '',
      customerId,
      bookingId,
      customerName: trimmedName,
      city: 'Ahmedabad, Gujarat',
      rating: ratingNum,
      comment: trimmedComment,
      tripRoute: 'Intercity Cab Ride',
      vehicleUsed: 'Sanitized Cab',
      date: new Date().toISOString().split('T')[0],
      approved: false,
      status: 'pending',
      bookingReference: input.bookingReference?.trim().toUpperCase()
    };

    const res = await this.saveReview(reviewObj);
    if (!res.success && res.error) {
      return { success: false, error: res.error };
    }

    return {
      success: true,
      message: 'Thank you for your feedback! Your review has been submitted and will appear on our website after moderation approval.'
    };
  }

  // Inquiries
  static async getInquiries(): Promise<ContactInquiry[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('contact_inquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getInquiries error:', error.message);
        throw new Error(error.message);
      }
      if (Array.isArray(data)) {
        return data.map(mapInquiryFromDb);
      }
      return [];
    } catch (e: any) {
      console.error('Supabase getInquiries exception:', e?.message);
      throw e;
    }
  }

  static async getContactInquiryById(id: string): Promise<ContactInquiry | null> {
    if (!isValidUUID(id)) return null;
    if (!isSupabaseConfigured()) return null;
    try {
      const { data, error } = await supabase
        .from('contact_inquiries')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) return null;
      return mapInquiryFromDb(data);
    } catch {
      return null;
    }
  }

  static async saveInquiry(inq: Omit<ContactInquiry, 'id' | 'createdAt'>): Promise<ContactInquiry> {
    if (!isSupabaseConfigured()) {
      throw new Error('Database connection not configured.');
    }
    try {
      const payload = mapInquiryToDb(inq);
      const { data, error } = await supabase
        .from('contact_inquiries')
        .insert([payload])
        .select('*')
        .single();

      if (error || !data) {
        console.error('Supabase saveInquiry error:', error?.message);
        throw new Error(error?.message || 'Failed to submit contact inquiry.');
      }
      return mapInquiryFromDb(data);
    } catch (e: any) {
      console.error('Supabase saveInquiry exception:', e?.message);
      throw e;
    }
  }

  static async updateContactInquiryStatus(id: string, status: 'new' | 'contacted' | 'resolved' | 'closed'): Promise<{ success: boolean; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid inquiry identifier. Cannot update non-UUID inquiry record.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    try {
      const { error } = await supabase
        .from('contact_inquiries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) {
        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to update inquiry status.' };
        }
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to update inquiry status.' };
    }
  }

  static async deleteContactInquiry(id: string): Promise<{ success: boolean; message?: string; error?: string }> {
    if (!isValidUUID(id)) {
      return { success: false, error: 'Invalid inquiry identifier. Cannot delete non-UUID inquiry record.' };
    }
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    try {
      const { error } = await supabase.from('contact_inquiries').delete().eq('id', id);
      if (error) {
        if (error.code === '42501') {
          return { success: false, error: 'Permission denied: Administrator privileges required to delete inquiries.' };
        }
        return { success: false, error: error.message };
      }
      return { success: true, message: 'Inquiry deleted successfully.' };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to delete inquiry.' };
    }
  }

  // Settings
  static async getSettings(): Promise<WebsiteSettings> {
    if (!isSupabaseConfigured()) return defaultCleanSettings;
    try {
      const { data, error } = await supabase
        .from('website_settings')
        .select('*')
        .limit(1);

      if (error) {
        console.error('Supabase getSettings error:', error.message);
        throw new Error(error.message);
      }
      if (data && data.length > 0) {
        return mapSettingsFromDb(data[0]);
      }
      return defaultCleanSettings;
    } catch (e: any) {
      console.error('Supabase getSettings exception:', e?.message);
      throw e;
    }
  }

  static async saveSettings(settings: WebsiteSettings): Promise<{ success: boolean; data?: WebsiteSettings; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: 'Database connection not configured.' };
    if (settings.id && !isValidUUID(settings.id)) {
      return { success: false, error: 'Invalid settings identifier: Must be a valid UUID.' };
    }
    try {
      const payload = mapSettingsToDb(settings);

      // Check if existing row exists
      const { data: existingRows } = await supabase
        .from('website_settings')
        .select('id')
        .limit(1);

      const targetId = isValidUUID(settings.id) ? settings.id : (existingRows && existingRows[0] ? existingRows[0].id : null);

      if (targetId) {
        const { data, error } = await supabase
          .from('website_settings')
          .update(payload)
          .eq('id', targetId)
          .select()
          .single();

        if (error) {
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to update business settings.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapSettingsFromDb(data) : settings };
      } else {
        const { data, error } = await supabase
          .from('website_settings')
          .insert([payload])
          .select()
          .single();

        if (error) {
          if (error.code === '42501') {
            return { success: false, error: 'Permission denied: Administrator privileges required to save business settings.' };
          }
          return { success: false, error: error.message };
        }
        return { success: true, data: data ? mapSettingsFromDb(data) : settings };
      }
    } catch (e: any) {
      console.error('Supabase saveSettings error:', e);
      return { success: false, error: e?.message || 'Failed to save settings.' };
    }
  }
}


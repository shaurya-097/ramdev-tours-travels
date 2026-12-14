export type VehicleCategory = 'Hatchback' | 'Sedan' | 'SUV';
export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Electric' | 'Hybrid';
export type TransmissionType = 'Manual' | 'Automatic';
export type CarStatus = 'available' | 'booked' | 'maintenance' | 'inactive';

export interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: VehicleCategory;
  registrationNumber: string;
  seatingCapacity: number;
  luggageCapacity: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  ac: boolean;
  features: string[];
  images: string[];
  imageUrl?: string;
  perKmRate: number;
  minKm: number;
  status: CarStatus;
  isActive?: boolean;
  rating?: number;
  tripsCompleted?: number;
  description?: string;
  popular?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type TripType = 'oneway' | 'roundtrip' | 'local';

export type BookingStatus =
  | 'New'
  | 'Contacted'
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected';

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId?: string;
  customerName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email?: string;
  pickupLocation: string;
  dropLocation: string;
  tripStartDate: string;
  tripStartTime: string;
  returnDate?: string;
  returnTime?: string;
  passengers: number;
  vehicleCategory: VehicleCategory;
  specificCarId?: string;
  tripType: TripType;
  localPackageHours?: number;
  estimatedDistance: number;
  estimatedFare: number;
  finalFare?: number;
  baseFare: number;
  driverAllowance: number;
  nightCharges: number;
  additionalCharges: number;
  tollNote?: string;
  bookingStatus: BookingStatus;
  adminNotes: string;
  assignedDriverId?: string;
  assignedCarId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  fullName?: string;
  phone: string;
  whatsapp: string;
  email?: string;
  address?: string;
  city?: string;
  authUserId?: string;
  totalTrips?: number;
  totalSpent?: number;
  lastBookingDate?: string;
  rating?: number;
  notes?: string;
  status?: 'active' | 'blocked' | 'vip';
  createdAt?: string;
  updatedAt?: string;
}

export interface Driver {
  id: string;
  name: string;
  fullName?: string;
  phone: string;
  licenseNumber: string;
  experienceYears?: number;
  rating?: number;
  totalTrips?: number;
  status: 'available' | 'assigned' | 'offline' | 'inactive' | 'on_trip' | 'off_duty';
  notes?: string;
  assignedCarId?: string;
  photoUrl?: string;
  joinedDate?: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LocalPackagePricing {
  id: string;
  hours: number;
  includedKm: number;
  price: number;
  extraHourRate: number;
  extraKmRate: number;
}

export interface PricingRule {
  id?: string;
  category: VehicleCategory;
  perKmRate: number;
  minimumKm?: number;
  minKmPerDay: number;
  oneWayRate?: number;
  oneWayMultiplier: number;
  roundTripRate?: number;
  roundTripPerKmRate: number;
  driverAllowance?: number;
  driverAllowancePerDay: number;
  nightAllowance: number;
  extraKmRate: number;
  localPackageRate?: number;
  localPackages: LocalPackagePricing[];
  tollTaxesText: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  id: string;
  customerId?: string;
  bookingId?: string;
  customerName: string;
  city?: string;
  rating: number;
  comment: string;
  tripRoute?: string;
  vehicleUsed?: string;
  date?: string;
  approved: boolean;
  status?: 'pending' | 'approved' | 'rejected';
  bookingReference?: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt?: string;
}

export interface WebsiteSettings {
  id?: string;
  businessName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapsUrl: string;
  businessHours: string | Record<string, any>;
  socialLinks: string | Record<string, any>;
  logoUrl?: string;
  updatedAt?: string;

  // Backwards compatibility & UI aliases
  tagline?: string;
  phonePrimary?: string;
  phoneSecondary?: string;
  whatsappNumber?: string;
  googleMapsUrl?: string;
  workingHours?: string;
  whatsappDefaultMessage?: string;
  socialFacebook?: string;
  socialInstagram?: string;
  socialTwitter?: string;
  socialYoutube?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  aboutStory?: string;
  metaTitle?: string;
  metaDescription?: string;
  currencySymbol?: string;
  enableInstantWhatsappBooking?: boolean;
  allowAdvanceBookingsOnly?: boolean;
  disclaimerText?: string;
}

export type AdminRole = 'admin' | 'manager';

export interface AdminUserRecord {
  user_id: string;
  full_name: string;
  role: AdminRole | string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: AdminRole | string;
  avatar?: string;
  isActive?: boolean;
}

export interface FareCalculationInput {
  tripType: TripType;
  vehicleCategory: VehicleCategory;
  distanceKm: number;
  daysCount?: number;
  isNightTravel?: boolean;
  localPackageHours?: number;
  specificCarId?: string;
}

export interface FareCalculationBreakdown {
  baseFare: number;
  ratePerKm: number;
  billableDistanceKm: number;
  driverAllowance: number;
  nightCharges: number;
  estimatedTotal: number;
  minKmApplied: boolean;
  packageDetails?: string;
  disclaimer: string;
}

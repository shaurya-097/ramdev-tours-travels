import {
  Car,
  Booking,
  Driver,
  Customer,
  PricingRule,
  Review,
  ContactInquiry,
  WebsiteSettings,
  User
} from '../models/types';
import { isValidUUID } from '../utils/validators';

export const defaultCleanSettings: WebsiteSettings = {
  id: '',
  businessName: 'RAMDEV Tours & Travels',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  mapsUrl: '',
  businessHours: '24 Hours / 7 Days a Week',
  socialLinks: {},
  tagline: 'Premium Outstation & Local Car Rental Service'
};

const KEYS = {
  CARS: 'ramdev_cars_v1',
  BOOKINGS: 'ramdev_bookings_v1',
  DRIVERS: 'ramdev_drivers_v1',
  CUSTOMERS: 'ramdev_customers_v1',
  PRICING: 'ramdev_pricing_v1',
  REVIEWS: 'ramdev_reviews_v1',
  INQUIRIES: 'ramdev_inquiries_v1',
  SETTINGS: 'ramdev_settings_v1',
  AUTH_USER: 'ramdev_auth_user_v1'
};

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaultValue;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return defaultValue;
  }
}

export class StorageService {
  static init(): void {
    // Purge legacy mock/demo records and local overrides so they cannot conflict with Supabase
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const purgeKeys = [
        KEYS.CARS,
        KEYS.DRIVERS,
        KEYS.CUSTOMERS,
        KEYS.BOOKINGS,
        KEYS.PRICING,
        KEYS.REVIEWS,
        KEYS.INQUIRIES,
        KEYS.SETTINGS,
        'ramdev_custom_supabase_url',
        'ramdev_custom_supabase_key'
      ];
      for (const k of purgeKeys) {
        localStorage.removeItem(k);
      }

      // Purge any synthetic demo admin user session
      const authRaw = localStorage.getItem(KEYS.AUTH_USER);
      if (authRaw && (authRaw.includes('usr-admin-1') || authRaw.includes('admin@ramdevtravels.com'))) {
        localStorage.removeItem(KEYS.AUTH_USER);
      }
    } catch {
      // Ignore in non-browser environments
    }
  }

  // Cars - Real Supabase data only; returns empty array when not in database
  static getCars(): Car[] {
    return [];
  }

  static getCarById(_id: string): Car | undefined {
    return undefined;
  }

  static saveCar(_car: Car): void {
    // Supabase is the single source of truth; no local storage overrides
  }

  static deleteCar(_id: string): void {
    // Supabase is the single source of truth; no local storage overrides
  }

  // Bookings - Real Supabase data only
  static getBookings(): Booking[] {
    return [];
  }

  static getBookingById(_id: string): Booking | undefined {
    return undefined;
  }

  static createBooking(booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Booking {
    return {
      ...booking,
      id: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  static saveBooking(_booking: Booking): void {
    // Supabase is the single source of truth
  }

  static updateBooking(_booking: Booking): void {
    // Supabase is the single source of truth
  }

  static deleteBooking(_id: string): void {
    // Supabase is the single source of truth
  }

  static trackBooking(_bookingNumber: string, _mobileNumber: string): Booking | null {
    return null;
  }

  // Drivers - Real Supabase data only
  static getDrivers(): Driver[] {
    return [];
  }

  static saveDriver(_driver: Driver): void {
    // Supabase is the single source of truth
  }

  static deleteDriver(_id: string): void {
    // Supabase is the single source of truth
  }

  // Customers - Real Supabase data only
  static getCustomers(): Customer[] {
    return [];
  }

  static saveCustomer(_customer: Customer): void {
    // Supabase is the single source of truth
  }

  static deleteCustomer(_id: string): void {
    // Supabase is the single source of truth
  }

  // Pricing - Real Supabase data only
  static getPricingRules(): PricingRule[] {
    return [];
  }

  static savePricingRules(_rules: PricingRule[]): void {
    // Supabase is the single source of truth
  }

  // Reviews - Real Supabase data only
  static getReviews(): Review[] {
    return [];
  }

  static saveReview(_review: Review): void {
    // Supabase is the single source of truth
  }

  static deleteReview(_id: string): void {
    // Supabase is the single source of truth
  }

  static updateReviewStatus(_id: string, _status: 'pending' | 'approved' | 'rejected'): void {
    // Supabase is the single source of truth
  }

  // Inquiries - Real Supabase data only
  static getInquiries(): ContactInquiry[] {
    return [];
  }

  static saveInquiry(inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>): ContactInquiry {
    return {
      ...inquiry,
      id: '',
      createdAt: new Date().toISOString()
    };
  }

  static deleteInquiry(_id: string): void {
    // Supabase is the single source of truth
  }

  static updateInquiryStatus(_id: string, _status: 'new' | 'contacted' | 'resolved' | 'closed'): void {
    // Supabase is the single source of truth
  }

  // Settings - Real Supabase data only
  static getSettings(): WebsiteSettings {
    return defaultCleanSettings;
  }

  static saveSettings(_settings: WebsiteSettings): void {
    // Supabase is the single source of truth
  }

  // Auth User - Validated Supabase session only
  static getAuthUser(): User | null {
    const user = getFromStorage<User | null>(KEYS.AUTH_USER, null);
    if (!user || user.id === 'usr-admin-1' || !isValidUUID(user.id)) {
      return null;
    }
    return user;
  }

  static setAuthUser(user: User | null): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (user && isValidUUID(user.id)) {
      try {
        localStorage.setItem(KEYS.AUTH_USER, JSON.stringify(user));
      } catch (e) {
        console.error('Error saving auth user to localStorage:', e);
      }
    } else {
      localStorage.removeItem(KEYS.AUTH_USER);
    }
  }

  static resetToDefault(): void {
    this.init();
  }
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Car,
  CarStatus,
  Booking,
  Driver,
  Customer,
  PricingRule,
  Review,
  ContactInquiry,
  WebsiteSettings
} from '../models/types';
import {
  SupabaseService,
  mapBookingFromDb,
  mapInquiryFromDb
} from '../services/supabaseService';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { StorageService, defaultCleanSettings } from '../services/storageService';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface DataContextType {
  cars: Car[];
  bookings: Booking[];
  drivers: Driver[];
  customers: Customer[];
  pricingRules: PricingRule[];
  reviews: Review[];
  inquiries: ContactInquiry[];
  settings: WebsiteSettings;
  toasts: ToastMessage[];
  isLoadingData: boolean;
  isRealtimeConnected: boolean;
  dataError: string | null;

  // Actions
  addToast: (type: 'success' | 'error' | 'info', message: string) => void;
  removeToast: (id: string) => void;

  // Cars
  saveCar: (car: Car) => Promise<{ success: boolean; data?: Car; error?: string }>;
  deleteCar: (id: string) => Promise<{ success: boolean; deactivated?: boolean; message?: string; error?: string }>;
  updateCarStatus: (id: string, status: CarStatus) => Promise<{ success: boolean; error?: string }>;

  // Bookings
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Booking>;
  updateBooking: (booking: Booking) => Promise<void>;
  deleteBooking: (id: string, bookingNumber?: string) => Promise<void>;
  trackBooking: (bookingNumber: string, mobileNumber: string) => Promise<Booking | null>;

  // Drivers
  saveDriver: (driver: Driver) => Promise<{ success: boolean; data?: Driver; error?: string }>;
  deleteDriver: (id: string) => Promise<{ success: boolean; deactivated?: boolean; message?: string; error?: string }>;

  // Customers
  saveCustomer: (customer: Customer) => Promise<{ success: boolean; data?: Customer; error?: string }>;
  deleteCustomer: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  getCustomerBookingHistory: (customerId: string) => Promise<Booking[]>;

  // Pricing
  savePricingRules: (rules: PricingRule[]) => Promise<void>;

  // Reviews
  saveReview: (review: Review) => Promise<{ success: boolean; data?: Review; error?: string }>;
  updateReviewStatus: (id: string, status: 'pending' | 'approved' | 'rejected') => Promise<{ success: boolean; error?: string }>;
  deleteReview: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  submitCustomerReview: (input: {
    customerName: string;
    phone?: string;
    bookingReference?: string;
    rating: number;
    comment: string;
  }) => Promise<{ success: boolean; error?: string; message?: string }>;

  // Inquiries
  createInquiry: (inq: Omit<ContactInquiry, 'id' | 'createdAt'>) => Promise<ContactInquiry>;
  updateInquiry: (inq: ContactInquiry) => Promise<void>;
  updateContactInquiryStatus: (id: string, status: 'new' | 'contacted' | 'resolved' | 'closed') => Promise<{ success: boolean; error?: string }>;
  deleteContactInquiry: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>;

  // Settings
  saveSettings: (settings: WebsiteSettings) => Promise<{ success: boolean; data?: WebsiteSettings; error?: string }>;

  // Refresh & Reset
  refreshData: () => Promise<void>;
  resetData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdminAuthorized } = useAuth();

  // All entities initialize with pure empty arrays — no localStorage mock seeding
  const [cars, setCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings>(defaultCleanSettings);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadAll = async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      if (isAdminAuthorized) {
        // Authenticated Admin: Load both public and private operations
        const results = await Promise.allSettled([
          SupabaseService.getCars(),
          SupabaseService.getBookings(),
          SupabaseService.getDrivers(),
          SupabaseService.getCustomers(),
          SupabaseService.getPricingRules(),
          SupabaseService.getReviews(),
          SupabaseService.getInquiries(),
          SupabaseService.getSettings()
        ]);

        const labels = ['cars', 'bookings', 'drivers', 'customers', 'pricing_rules', 'reviews', 'contact_inquiries', 'website_settings'];
        const failedLabels: string[] = [];
        let firstErrorMsg = '';

        results.forEach((res, idx) => {
          if (res.status === 'rejected') {
            const reason = res.reason?.message || 'Query failed';
            failedLabels.push(labels[idx]);
            if (!firstErrorMsg) firstErrorMsg = reason;
            console.error(`Supabase admin ${labels[idx]} load error:`, reason);
          }
        });

        setCars(results[0].status === 'fulfilled' ? results[0].value : []);
        setBookings(results[1].status === 'fulfilled' ? results[1].value : []);
        setDrivers(results[2].status === 'fulfilled' ? results[2].value : []);
        setCustomers(results[3].status === 'fulfilled' ? results[3].value : []);
        setPricingRules(results[4].status === 'fulfilled' ? results[4].value : []);
        setReviews(results[5].status === 'fulfilled' ? results[5].value : []);
        setInquiries(results[6].status === 'fulfilled' ? results[6].value : []);
        setSettings(results[7].status === 'fulfilled' ? results[7].value : defaultCleanSettings);

        if (failedLabels.length > 0) {
          const isFetchError = firstErrorMsg.toLowerCase().includes('fetch');
          const displayMsg = isFetchError
            ? "Unable to connect to Supabase ('Failed to fetch'). The configured project URL is unreachable."
            : `Failed to load ${failedLabels.join(', ')}: ${firstErrorMsg}`;
          setDataError(displayMsg);
          addToast('error', displayMsg);
        }
      } else {
        // Public Customer: Only load public cars, pricing, settings, and approved reviews
        const results = await Promise.allSettled([
          SupabaseService.getCars(),
          SupabaseService.getPricingRules(),
          SupabaseService.getApprovedReviews(),
          SupabaseService.getSettings()
        ]);

        const labels = ['cars', 'pricing_rules', 'reviews', 'website_settings'];
        let hasFailure = false;

        results.forEach((res, idx) => {
          if (res.status === 'rejected') {
            hasFailure = true;
            console.error(`Supabase public ${labels[idx]} load error:`, res.reason?.message || res.reason);
          }
        });

        setCars(results[0].status === 'fulfilled' ? results[0].value : []);
        setPricingRules(results[1].status === 'fulfilled' ? results[1].value : []);
        setReviews(results[2].status === 'fulfilled' ? results[2].value : []);
        setSettings(results[3].status === 'fulfilled' ? results[3].value : defaultCleanSettings);
        // Explicit empty states for private admin entities
        setBookings([]);
        setDrivers([]);
        setCustomers([]);
        setInquiries([]);

        if (hasFailure) {
          // Do not expose raw database schema/error details to public visitors
          setDataError('Unable to load live service data at the moment. Please try again later.');
        }
      }
    } catch (err: any) {
      const msg = err?.message || 'Database query error';
      console.error('Supabase data load error:', msg);
      if (isAdminAuthorized) {
        const isFetchError = msg.toLowerCase().includes('fetch');
        const displayMsg = isFetchError
          ? "Unable to connect to Supabase ('Failed to fetch'). The configured project URL is unreachable. Please verify VITE_SUPABASE_URL in .env.local."
          : msg;
        setDataError(displayMsg);
        addToast('error', `Failed to load data: ${displayMsg}`);
      } else {
        setDataError('Unable to load live service data at the moment. Please try again later.');
      }
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    // Purge any legacy mock records from localStorage on mount
    StorageService.init();
    loadAll();

    // Setup Supabase Realtime Channels
    if (isSupabaseConfigured()) {
      const channel = supabase.channel('ramdev-global-realtime');

      // 1. Cars Fleet Realtime Updates (Public)
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cars' },
        async () => {
          try {
            const updatedCars = await SupabaseService.getCars();
            setCars(updatedCars);
          } catch (err: any) {
            console.error('Realtime cars refresh error:', err?.message);
          }
        }
      );

      // 2. Pricing Rules Realtime Updates (Public)
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pricing_rules' },
        async () => {
          try {
            const updatedPricing = await SupabaseService.getPricingRules();
            setPricingRules(updatedPricing);
          } catch (err: any) {
            console.error('Realtime pricing refresh error:', err?.message);
          }
        }
      );

      // 3. Website Settings Realtime Updates (Public)
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'website_settings' },
        async () => {
          try {
            const updatedSettings = await SupabaseService.getSettings();
            setSettings(updatedSettings);
          } catch (err: any) {
            console.error('Realtime settings refresh error:', err?.message);
          }
        }
      );

      // 4. Reviews Realtime Updates
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        async () => {
          try {
            if (isAdminAuthorized) {
              const updatedReviews = await SupabaseService.getReviews();
              setReviews(updatedReviews);
            } else {
              const updatedReviews = await SupabaseService.getApprovedReviews();
              setReviews(updatedReviews);
            }
          } catch (err: any) {
            console.error('Realtime reviews refresh error:', err?.message);
          }
        }
      );

      // 5-8. Private Channels: ONLY active when administrator is authorized
      if (isAdminAuthorized) {
        channel
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'bookings' },
            (payload) => {
              const newBooking = mapBookingFromDb(payload.new);
              setBookings((prev) => {
                if (prev.some((b) => b.bookingNumber === newBooking.bookingNumber)) return prev;
                return [newBooking, ...prev];
              });
              addToast('info', `🔔 New Booking Alert: #${newBooking.bookingNumber} from ${newBooking.customerName}`);
            }
          )
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'bookings' },
            (payload) => {
              const updated = mapBookingFromDb(payload.new);
              setBookings((prev) =>
                prev.map((b) => (b.bookingNumber === updated.bookingNumber ? updated : b))
              );
            }
          )
          .on(
            'postgres_changes',
            { event: 'DELETE', schema: 'public', table: 'bookings' },
            (payload) => {
              if (payload.old?.id) {
                setBookings((prev) => prev.filter((b) => b.id !== payload.old.id));
              }
            }
          )
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'contact_inquiries' },
            (payload) => {
              const newInq = mapInquiryFromDb(payload.new);
              setInquiries((prev) => {
                if (prev.some((i) => i.id === newInq.id)) return prev;
                return [newInq, ...prev];
              });
              addToast('info', `📩 New Website Inquiry from ${newInq.name}`);
            }
          )
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'contact_inquiries' },
            (payload) => {
              const updatedInq = mapInquiryFromDb(payload.new);
              setInquiries((prev) =>
                prev.map((i) => (i.id === updatedInq.id ? updatedInq : i))
              );
            }
          )
          .on(
            'postgres_changes',
            { event: 'DELETE', schema: 'public', table: 'contact_inquiries' },
            (payload) => {
              if (payload.old?.id) {
                setInquiries((prev) => prev.filter((i) => i.id !== payload.old.id));
              }
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'drivers' },
            async () => {
              try {
                const updatedDrivers = await SupabaseService.getDrivers();
                setDrivers(updatedDrivers);
              } catch (err: any) {
                console.error('Realtime drivers refresh error:', err?.message);
              }
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'customers' },
            async () => {
              try {
                const updatedCustomers = await SupabaseService.getCustomers();
                setCustomers(updatedCustomers);
              } catch (err: any) {
                console.error('Realtime customers refresh error:', err?.message);
              }
            }
          );
      }

      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtimeConnected(true);
        }
      });

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isAdminAuthorized]);

  // Cars
  const saveCar = async (car: Car): Promise<{ success: boolean; data?: Car; error?: string }> => {
    const result = await SupabaseService.saveCar(car);
    if (result.success) {
      const updated = await SupabaseService.getCars();
      setCars(updated);
      addToast('success', `Vehicle "${car.name}" saved to fleet successfully.`);
    } else {
      addToast('error', result.error || 'Failed to save vehicle.');
    }
    return result;
  };

  const deleteCar = async (id: string): Promise<{ success: boolean; deactivated?: boolean; message?: string; error?: string }> => {
    const result = await SupabaseService.deleteCar(id);
    if (result.success) {
      const updated = await SupabaseService.getCars();
      setCars(updated);
      addToast(result.deactivated ? 'info' : 'success', result.message || 'Vehicle removed from fleet.');
    } else {
      addToast('error', result.error || 'Failed to remove vehicle.');
    }
    return result;
  };

  const updateCarStatus = async (id: string, status: CarStatus): Promise<{ success: boolean; error?: string }> => {
    // Optimistic UI update
    setCars((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status, isActive: status !== 'inactive' } : c
      )
    );
    const result = await SupabaseService.updateCarStatus(id, status);
    if (result.success) {
      addToast('success', `Vehicle status updated to ${status.toUpperCase()}.`);
    } else {
      // Revert on error
      const fresh = await SupabaseService.getCars();
      setCars(fresh);
      addToast('error', result.error || 'Failed to update vehicle status.');
    }
    return result;
  };

  // Bookings
  const createBooking = async (
    bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Booking> => {
    const newBooking = await SupabaseService.createBooking(bookingData);
    setBookings((prev) => {
      if (prev.some((b) => b.bookingNumber === newBooking.bookingNumber)) return prev;
      return [newBooking, ...prev];
    });
    addToast('success', `Booking request #${newBooking.bookingNumber} submitted successfully!`);
    return newBooking;
  };

  const updateBooking = async (booking: Booking) => {
    const res = await SupabaseService.updateBooking(booking);
    if (res.success) {
      setBookings((prev) =>
        prev.map((b) => (b.bookingNumber === booking.bookingNumber ? booking : b))
      );
      addToast('success', `Booking #${booking.bookingNumber} updated to ${booking.bookingStatus}.`);
    } else {
      addToast('error', res.error || 'Failed to update booking.');
    }
  };

  const deleteBooking = async (id: string, bookingNumber?: string) => {
    const res = await SupabaseService.deleteBooking(id, bookingNumber);
    if (res.success) {
      setBookings((prev) => prev.filter((b) => b.id !== id && b.bookingNumber !== bookingNumber));
      addToast('info', 'Booking record deleted.');
    } else {
      addToast('error', res.error || 'Failed to delete booking.');
    }
  };

  const trackBooking = async (bookingNumber: string, mobileNumber: string): Promise<Booking | null> => {
    return SupabaseService.trackBooking(bookingNumber, mobileNumber);
  };

  // Drivers
  const saveDriver = async (driver: Driver): Promise<{ success: boolean; data?: Driver; error?: string }> => {
    const result = await SupabaseService.saveDriver(driver);
    if (result.success) {
      const updated = await SupabaseService.getDrivers();
      setDrivers(updated);
      addToast('success', `Chauffeur "${driver.name}" saved successfully.`);
    } else {
      addToast('error', result.error || 'Failed to save chauffeur details.');
    }
    return result;
  };

  const deleteDriver = async (id: string): Promise<{ success: boolean; deactivated?: boolean; message?: string; error?: string }> => {
    const result = await SupabaseService.deleteDriver(id);
    if (result.success) {
      const updated = await SupabaseService.getDrivers();
      setDrivers(updated);
      addToast(result.deactivated ? 'info' : 'success', result.message || 'Chauffeur record deleted.');
    } else {
      addToast('error', result.error || 'Failed to delete driver.');
    }
    return result;
  };

  // Customers
  const saveCustomer = async (customer: Customer): Promise<{ success: boolean; data?: Customer; error?: string }> => {
    const result = await SupabaseService.saveCustomer(customer);
    if (result.success) {
      const updated = await SupabaseService.getCustomers();
      setCustomers(updated);
      addToast('success', `Customer profile "${customer.fullName || customer.name}" saved.`);
    } else {
      addToast('error', result.error || 'Failed to save customer.');
    }
    return result;
  };

  const deleteCustomer = async (id: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    const result = await SupabaseService.deleteCustomer(id);
    if (result.success) {
      const updated = await SupabaseService.getCustomers();
      setCustomers(updated);
      addToast('success', result.message || 'Customer profile deleted.');
    } else {
      addToast('error', result.error || 'Failed to delete customer.');
    }
    return result;
  };

  const getCustomerBookingHistory = async (customerId: string): Promise<Booking[]> => {
    return SupabaseService.getCustomerBookingHistory(customerId);
  };

  // Pricing
  const savePricingRules = async (rules: PricingRule[]) => {
    const res = await SupabaseService.savePricingRules(rules);
    if (res.success) {
      const updated = await SupabaseService.getPricingRules();
      setPricingRules(updated);
      addToast('success', 'Pricing configuration updated in database.');
    } else {
      addToast('error', res.error || 'Failed to save pricing configuration.');
    }
  };

  // Reviews
  const saveReview = async (review: Review): Promise<{ success: boolean; data?: Review; error?: string }> => {
    const result = await SupabaseService.saveReview(review);
    if (result.success) {
      const updated = await SupabaseService.getReviews();
      setReviews(updated);
      addToast('success', `Testimonial from "${review.customerName}" saved successfully.`);
    } else {
      addToast('error', result.error || 'Failed to save review.');
    }
    return result;
  };

  const updateReviewStatus = async (id: string, status: 'pending' | 'approved' | 'rejected'): Promise<{ success: boolean; error?: string }> => {
    // Optimistic UI update
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status, approved: status === 'approved' } : r
      )
    );
    const result = await SupabaseService.updateReviewStatus(id, status);
    if (result.success) {
      const label = status === 'approved' ? 'Approved & Published' : status === 'rejected' ? 'Rejected' : 'Moved to Pending';
      addToast('success', `Review status updated: ${label}.`);
    } else {
      const fresh = await SupabaseService.getReviews();
      setReviews(fresh);
      addToast('error', result.error || 'Failed to update review status.');
    }
    return result;
  };

  const deleteReview = async (id: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    const result = await SupabaseService.deleteReview(id);
    if (result.success) {
      const updated = await SupabaseService.getReviews();
      setReviews(updated);
      addToast('info', result.message || 'Review record deleted.');
    } else {
      addToast('error', result.error || 'Failed to delete review.');
    }
    return result;
  };

  const submitCustomerReview = async (input: {
    customerName: string;
    phone?: string;
    bookingReference?: string;
    rating: number;
    comment: string;
  }): Promise<{ success: boolean; error?: string; message?: string }> => {
    const result = await SupabaseService.submitCustomerReview(input);
    if (result.success) {
      const updated = await SupabaseService.getApprovedReviews();
      setReviews(updated);
      addToast('success', result.message || 'Thank you for your feedback!');
    } else {
      addToast('error', result.error || 'Failed to submit review.');
    }
    return result;
  };

  // Inquiries
  const createInquiry = async (inq: Omit<ContactInquiry, 'id' | 'createdAt'>): Promise<ContactInquiry> => {
    const saved = await SupabaseService.saveInquiry(inq);
    setInquiries((prev) => [saved, ...prev.filter((i) => i.id !== saved.id)]);
    addToast('success', 'Thank you! Your inquiry has been sent to our team.');
    return saved;
  };

  const updateInquiry = async (inq: ContactInquiry) => {
    await SupabaseService.updateContactInquiryStatus(inq.id, inq.status);
    const inquiriesList = await SupabaseService.getInquiries();
    setInquiries(inquiriesList);
    addToast('success', 'Inquiry status updated.');
  };

  const updateContactInquiryStatus = async (
    id: string,
    status: 'new' | 'contacted' | 'resolved' | 'closed'
  ): Promise<{ success: boolean; error?: string }> => {
    // Optimistic UI update
    setInquiries((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
    const result = await SupabaseService.updateContactInquiryStatus(id, status);
    if (result.success) {
      addToast('success', `Inquiry status changed to ${status.toUpperCase()}.`);
    } else {
      const fresh = await SupabaseService.getInquiries();
      setInquiries(fresh);
      addToast('error', result.error || 'Failed to update inquiry status.');
    }
    return result;
  };

  const deleteContactInquiry = async (id: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    const result = await SupabaseService.deleteContactInquiry(id);
    if (result.success) {
      const updated = await SupabaseService.getInquiries();
      setInquiries(updated);
      addToast('info', result.message || 'Inquiry record deleted.');
    } else {
      addToast('error', result.error || 'Failed to delete inquiry.');
    }
    return result;
  };

  // Settings
  const saveSettings = async (newSettings: WebsiteSettings): Promise<{ success: boolean; data?: WebsiteSettings; error?: string }> => {
    const result = await SupabaseService.saveSettings(newSettings);
    if (result.success) {
      const fresh = await SupabaseService.getSettings();
      setSettings(fresh);
      addToast('success', 'Website settings saved to database.');
    } else {
      addToast('error', result.error || 'Failed to save website settings.');
    }
    return result;
  };

  const resetData = () => {
    StorageService.resetToDefault();
    loadAll();
    addToast('info', 'Local cache purged. Live Supabase records reloaded.');
  };

  return (
    <DataContext.Provider
      value={{
        cars,
        bookings,
        drivers,
        customers,
        pricingRules,
        reviews,
        inquiries,
        settings,
        toasts,
        isLoadingData,
        isRealtimeConnected,
        dataError,
        addToast,
        removeToast,
        saveCar,
        deleteCar,
        updateCarStatus,
        createBooking,
        updateBooking,
        deleteBooking,
        trackBooking,
        saveDriver,
        deleteDriver,
        saveCustomer,
        deleteCustomer,
        getCustomerBookingHistory,
        savePricingRules,
        saveReview,
        updateReviewStatus,
        deleteReview,
        submitCustomerReview,
        createInquiry,
        updateInquiry,
        updateContactInquiryStatus,
        deleteContactInquiry,
        saveSettings,
        refreshData: loadAll,
        resetData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

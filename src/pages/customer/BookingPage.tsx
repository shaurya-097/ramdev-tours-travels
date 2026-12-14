import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { VehicleCategory, TripType } from '../../models/types';
import { calculateFare } from '../../services/fareCalculator';
import { formatCurrency } from '../../utils/formatters';
import { isValidIndianMobile, isValidEmail } from '../../utils/validators';
import { generateWhatsAppBookingLink } from '../../services/whatsappService';
import confetti from 'canvas-confetti';
import {
  Car,
  MapPin,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  FileText,
  CheckCircle,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Zap,
  Sparkles,
  Info
} from 'lucide-react';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { cars, pricingRules, createBooking, settings } = useData();

  // Query params prefill
  const initialCategory = (searchParams.get('category') as VehicleCategory) || 'Sedan';
  const initialCarId = searchParams.get('carId') || '';
  const initialTripType = (searchParams.get('type') as TripType) || 'oneway';
  const initialPickup = searchParams.get('pickup') || '';
  const initialDrop = searchParams.get('drop') || '';
  const initialDistance = Number(searchParams.get('distance')) || 250;
  const initialPackage = Number(searchParams.get('package')) || 8;

  // Form State
  const [tripType, setTripType] = useState<TripType>(initialTripType);
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(initialCategory);
  const [specificCarId, setSpecificCarId] = useState<string>(initialCarId);
  const [pickupLocation, setPickupLocation] = useState<string>(initialPickup);
  const [dropLocation, setDropLocation] = useState<string>(initialDrop);
  const [tripStartDate, setTripStartDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [tripStartTime, setTripStartTime] = useState<string>('08:00');
  const [returnDate, setReturnDate] = useState<string>(
    new Date(Date.now() + 172800000).toISOString().split('T')[0]
  );
  const [returnTime, setReturnTime] = useState<string>('20:00');
  const [passengers, setPassengers] = useState<number>(4);
  const [estimatedDistance, setEstimatedDistance] = useState<number>(initialDistance);
  const [localPackageHours, setLocalPackageHours] = useState<number>(initialPackage);

  // Customer Contact Info
  const [customerName, setCustomerName] = useState<string>('');
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [whatsappNumber, setWhatsappNumber] = useState<string>('');
  const [sameAsMobile, setSameAsMobile] = useState<boolean>(true);
  const [email, setEmail] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  // Sync WhatsApp number if checked
  useEffect(() => {
    if (sameAsMobile) {
      setWhatsappNumber(mobileNumber);
    }
  }, [mobileNumber, sameAsMobile]);

  // Selected car details
  const selectedCar = specificCarId
    ? cars.find((c) => c.id === specificCarId)
    : cars.find((c) => c.category === vehicleCategory && c.status === 'available');

  // Live Fare Calculation
  const fareResult = calculateFare(
    {
      tripType,
      vehicleCategory,
      distanceKm: tripType === 'local' ? (localPackageHours === 4 ? 40 : localPackageHours === 8 ? 80 : 120) : estimatedDistance,
      daysCount: tripType === 'roundtrip' ? 2 : 1,
      localPackageHours,
      specificCarId: selectedCar?.id
    },
    pricingRules,
    cars
  );

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!customerName.trim() || customerName.trim().length < 2) {
      newErrors.customerName = 'Please enter your full name';
    }

    if (!mobileNumber.trim() || !isValidIndianMobile(mobileNumber)) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }

    if (!sameAsMobile && (!whatsappNumber.trim() || !isValidIndianMobile(whatsappNumber))) {
      newErrors.whatsappNumber = 'Please enter a valid WhatsApp number';
    }

    if (email.trim() && !isValidEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!pickupLocation.trim()) {
      newErrors.pickupLocation = 'Please provide a pickup location / city';
    }

    if (tripType !== 'local' && !dropLocation.trim()) {
      newErrors.dropLocation = 'Please provide a destination / drop city';
    }

    if (!tripStartDate) {
      newErrors.tripStartDate = 'Please select a travel start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    try {
      const randomSeq = Math.floor(100000 + Math.random() * 900000);
      const bookingNumber = `RAM-2026-${randomSeq}`;
      const newBooking = await createBooking({
        bookingNumber,
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        whatsappNumber: (sameAsMobile ? mobileNumber : whatsappNumber).trim(),
        email: email.trim() || undefined,
        pickupLocation: pickupLocation.trim(),
        dropLocation: tripType === 'local' ? `Local Rental (${localPackageHours} Hrs)` : dropLocation.trim(),
        tripStartDate,
        tripStartTime,
        returnDate: tripType === 'roundtrip' ? returnDate : undefined,
        returnTime: tripType === 'roundtrip' ? returnTime : undefined,
        passengers,
        vehicleCategory,
        specificCarId: selectedCar?.id,
        tripType,
        localPackageHours: tripType === 'local' ? localPackageHours : undefined,
        estimatedDistance: fareResult.billableDistanceKm,
        estimatedFare: fareResult.estimatedTotal,
        baseFare: fareResult.baseFare,
        driverAllowance: fareResult.driverAllowance,
        nightCharges: fareResult.nightCharges,
        additionalCharges: 0,
        tollNote: 'Tolls & state taxes extra as per actuals',
        bookingStatus: 'New',
        adminNotes: specialRequests ? `Customer Note: ${specialRequests}` : ''
      });

      setBookingSuccess(newBooking);
      // Trigger festive confetti
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Booking submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (bookingSuccess) {
    const waLink = generateWhatsAppBookingLink(
      {
        tripType: bookingSuccess.tripType,
        pickupLocation: bookingSuccess.pickupLocation,
        dropLocation: bookingSuccess.dropLocation,
        tripStartDate: bookingSuccess.tripStartDate,
        tripStartTime: bookingSuccess.tripStartTime,
        returnDate: bookingSuccess.returnDate,
        returnTime: bookingSuccess.returnTime,
        vehicleCategory: bookingSuccess.vehicleCategory,
        specificCar: selectedCar?.name,
        passengers: bookingSuccess.passengers,
        estimatedDistance: bookingSuccess.estimatedDistance,
        estimatedFare: bookingSuccess.estimatedFare,
        customerName: bookingSuccess.customerName,
        mobileNumber: bookingSuccess.mobileNumber
      },
      settings.whatsappNumber
    );

    return (
      <div className="section-padding" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: '750px' }}>
          <div className="card text-center" style={{ padding: '2.5rem 2rem', boxShadow: 'var(--shadow-xl)', border: '2px solid var(--primary)' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem'
              }}
            >
              <CheckCircle size={44} />
            </div>

            <span className="badge badge-success" style={{ fontSize: '0.85rem', padding: '0.35rem 0.85rem', marginBottom: '0.75rem' }}>
              Booking Request Received
            </span>

            <h1 style={{ fontSize: '2rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
              Thank You, {bookingSuccess.customerName}!
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '540px', margin: '0 auto 1.5rem' }}>
              Your booking request <strong style={{ color: 'var(--secondary)' }}>#{bookingSuccess.bookingNumber}</strong> has been successfully registered. Our reservation desk will call you within 15 minutes to confirm driver & vehicle details.
            </p>

            <div
              style={{
                backgroundColor: 'var(--bg-main)',
                padding: '1.5rem',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'left',
                marginBottom: '1.75rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <h4 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} color="var(--primary)" /> Booking Summary
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.9rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Trip Route:</span>
                  <div style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                    {bookingSuccess.pickupLocation} ➔ {bookingSuccess.dropLocation}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Trip Date & Time:</span>
                  <div style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                    {bookingSuccess.tripStartDate} at {bookingSuccess.tripStartTime}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Vehicle Selected:</span>
                  <div style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                    {selectedCar?.name || `${bookingSuccess.vehicleCategory} Class`}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Estimated Fare:</span>
                  <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.15rem' }}>
                    {formatCurrency(bookingSuccess.estimatedFare)}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '440px', margin: '0 auto' }}>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                style={{ justifyContent: 'center' }}
              >
                <MessageSquare size={20} /> Confirm Instantly on WhatsApp
              </a>

              <a
                href={`tel:${settings.phonePrimary}`}
                className="btn btn-primary"
                style={{ justifyContent: 'center' }}
              >
                <Phone size={18} /> Call Us: {settings.phonePrimary}
              </a>

              <Link
                to={`/track-booking?ref=${bookingSuccess.bookingNumber}&phone=${encodeURIComponent(bookingSuccess.mobileNumber)}`}
                className="btn btn-outline"
                style={{ justifyContent: 'center' }}
              >
                <ShieldCheck size={18} /> Track Booking Status Online
              </Link>

              <button
                onClick={() => navigate('/')}
                className="btn btn-outline"
                style={{ justifyContent: 'center', marginTop: '0.25rem' }}
              >
                Return to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-pattern" style={{ padding: '3rem 0 2.5rem', backgroundColor: 'var(--secondary)' }}>
        <div className="container text-center">
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
            Instant Reservation Desk
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            Book Your Ride with RAMDEV
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Transparent per-km billing, courteous drivers, sanitized vehicles & 24/7 round-the-clock customer support.
          </p>
        </div>
      </section>

      {/* Main Booking Form & Fare Breakdown */}
      <section className="section-padding">
        <div className="container">
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '2rem', alignItems: 'flex-start' }} className="booking-grid">
              
              {/* Left Column: Form Fields */}
              <div>
                {/* 1. Trip Type & Route */}
                <div className="card" style={{ marginBottom: '1.75rem', padding: '1.75rem' }}>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={20} color="var(--primary)" /> 1. Trip & Route Details
                  </h3>

                  {/* Trip Type Tabs */}
                  <div className="search-tabs" style={{ marginBottom: '1.5rem', display: 'flex', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className={`search-tab ${tripType === 'oneway' ? 'active' : ''}`}
                      onClick={() => setTripType('oneway')}
                    >
                      One-Way Drop
                    </button>
                    <button
                      type="button"
                      className={`search-tab ${tripType === 'roundtrip' ? 'active' : ''}`}
                      onClick={() => setTripType('roundtrip')}
                    >
                      Round Trip
                    </button>
                    <button
                      type="button"
                      className={`search-tab ${tripType === 'local' ? 'active' : ''}`}
                      onClick={() => setTripType('local')}
                    >
                      Local Rental
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: tripType === 'local' ? '1fr' : '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">
                        Pickup City / Exact Address <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        className={`form-control ${errors.pickupLocation ? 'error' : ''}`}
                        placeholder="e.g. Ahmedabad Airport / Satellite"
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                      />
                      {errors.pickupLocation && <span className="form-error">{errors.pickupLocation}</span>}
                    </div>

                    {tripType !== 'local' && (
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">
                          Destination / Drop City <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.dropLocation ? 'error' : ''}`}
                          placeholder="e.g. Udaipur, Surat, Mumbai, Dwarka"
                          value={dropLocation}
                          onChange={(e) => setDropLocation(e.target.value)}
                        />
                        {errors.dropLocation && <span className="form-error">{errors.dropLocation}</span>}
                      </div>
                    )}
                  </div>

                  {tripType === 'local' && (
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                      <label className="form-label">Select City Package:</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                        {[
                          { hours: 4, km: 40, label: '4 Hours / 40 Km' },
                          { hours: 8, km: 80, label: '8 Hours / 80 Km' },
                          { hours: 12, km: 120, label: '12 Hours / 120 Km' }
                        ].map((pkg) => (
                          <button
                            type="button"
                            key={pkg.hours}
                            onClick={() => setLocalPackageHours(pkg.hours)}
                            style={{
                              padding: '0.75rem 0.5rem',
                              border: `2px solid ${localPackageHours === pkg.hours ? 'var(--primary)' : 'var(--border-light)'}`,
                              borderRadius: 'var(--radius-md)',
                              backgroundColor: localPackageHours === pkg.hours ? 'var(--primary-light)' : 'transparent',
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              color: localPackageHours === pkg.hours ? 'var(--primary)' : 'var(--text-main)',
                              cursor: 'pointer',
                              textAlign: 'center'
                            }}
                          >
                            {pkg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {tripType !== 'local' && (
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <label className="form-label" style={{ marginBottom: 0 }}>
                          Estimated One-Way Distance (Km):
                        </label>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{estimatedDistance} Km</span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="1200"
                        step="10"
                        value={estimatedDistance}
                        onChange={(e) => setEstimatedDistance(Number(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--primary)' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>50 Km (Nearby)</span>
                        <span>250 Km (Min Day Limit)</span>
                        <span>600 Km (Interstate)</span>
                        <span>1200 Km (Long Tour)</span>
                      </div>
                    </div>
                  )}

                  {/* Dates & Times */}
                  <div style={{ display: 'grid', gridTemplateColumns: tripType === 'roundtrip' ? '1fr 1fr' : '1.2fr 0.8fr', gap: '1rem' }}>
                    <div>
                      <label className="form-label">
                        Pickup Date <span className="required">*</span>
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        value={tripStartDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setTripStartDate(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        Pickup Time <span className="required">*</span>
                      </label>
                      <input
                        type="time"
                        className="form-control"
                        value={tripStartTime}
                        onChange={(e) => setTripStartTime(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {tripType === 'roundtrip' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                      <div>
                        <label className="form-label">Return Date</label>
                        <input
                          type="date"
                          className="form-control"
                          value={returnDate}
                          min={tripStartDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="form-label">Return Time</label>
                        <input
                          type="time"
                          className="form-control"
                          value={returnTime}
                          onChange={(e) => setReturnTime(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Vehicle Selection */}
                <div className="card" style={{ marginBottom: '1.75rem', padding: '1.75rem' }}>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Car size={20} color="var(--primary)" /> 2. Choose Your Vehicle Class
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
                    {(['Hatchback', 'Sedan', 'SUV'] as VehicleCategory[]).map((cat) => {
                      const isSelected = vehicleCategory === cat;
                      const catCar = cars.find((c) => c.category === cat);
                      return (
                        <div
                          key={cat}
                          onClick={() => {
                            setVehicleCategory(cat);
                            if (catCar) setSpecificCarId(catCar.id);
                          }}
                          style={{
                            border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-light)'}`,
                            borderRadius: 'var(--radius-lg)',
                            padding: '1rem',
                            cursor: 'pointer',
                            backgroundColor: isSelected ? 'rgba(217, 119, 6, 0.05)' : 'transparent',
                            transition: 'all 0.2s ease',
                            textAlign: 'center'
                          }}
                        >
                          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: isSelected ? 'var(--primary)' : 'var(--secondary)' }}>
                            {cat}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.25rem 0' }}>
                            {cat === 'Hatchback' ? 'Swift / WagonR (4+1)' : cat === 'Sedan' ? 'Dzire / Etios (4+1)' : 'Innova / Ertiga (6+1)'}
                          </div>
                          <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            {cat === 'Hatchback' ? '₹11/Km' : cat === 'Sedan' ? '₹13/Km' : '₹18/Km'}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Specific Model selection dropdown */}
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Select Preferred Car Model:</label>
                    <select
                      className="form-control"
                      value={specificCarId}
                      onChange={(e) => {
                        setSpecificCarId(e.target.value);
                        const carObj = cars.find((c) => c.id === e.target.value);
                        if (carObj) setVehicleCategory(carObj.category);
                      }}
                    >
                      {cars.map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.name} ({car.category}) - ₹{car.perKmRate}/Km ({car.seatingCapacity} Seater)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. Passenger Details */}
                <div className="card" style={{ padding: '1.75rem' }}>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={20} color="var(--primary)" /> 3. Primary Passenger Contact Information
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">
                        Full Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        className={`form-control ${errors.customerName ? 'error' : ''}`}
                        placeholder="e.g. Ramesh Patel"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                      {errors.customerName && <span className="form-error">{errors.customerName}</span>}
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">
                        Mobile Number <span className="required">*</span>
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        className={`form-control ${errors.mobileNumber ? 'error' : ''}`}
                        placeholder="10-digit mobile number"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                      />
                      {errors.mobileNumber && <span className="form-error">{errors.mobileNumber}</span>}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={sameAsMobile}
                        onChange={(e) => setSameAsMobile(e.target.checked)}
                      />
                      <span>WhatsApp updates on this same number</span>
                    </label>

                    {!sameAsMobile && (
                      <div className="form-group" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                        <label className="form-label">
                          WhatsApp Number <span className="required">*</span>
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          className={`form-control ${errors.whatsappNumber ? 'error' : ''}`}
                          placeholder="10-digit WhatsApp number"
                          value={whatsappNumber}
                          onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, ''))}
                        />
                        {errors.whatsappNumber && <span className="form-error">{errors.whatsappNumber}</span>}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Email Address (Optional for Invoice)</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'error' : ''}`}
                        placeholder="name@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Passengers Count</label>
                      <select
                        className="form-control"
                        value={passengers}
                        onChange={(e) => setPassengers(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                          <option key={num} value={num}>
                            {num} Passenger{num > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Special Requests / Flight Number / Pickup Landmark:</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="e.g. Carrier for extra luggage, child seat, pickup from Terminal 2 Gate 3..."
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Live Fare Breakdown & Action */}
              <div style={{ position: 'sticky', top: '90px' }}>
                <div className="card" style={{ padding: '1.75rem', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)' }}>Fare Estimate</h3>
                    <span className="badge badge-warning" style={{ fontSize: '0.75rem' }}>Transparent Per-Km</span>
                  </div>

                  {selectedCar && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', backgroundColor: 'var(--bg-main)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                      <img
                        src={selectedCar.images[0]}
                        alt={selectedCar.name}
                        style={{ width: '60px', height: '42px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--secondary)' }}>{selectedCar.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedCar.category} • {selectedCar.seatingCapacity} Seats • Chilled AC</div>
                      </div>
                    </div>
                  )}

                  {/* Pricing Breakdown Rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Trip Type:</span>
                      <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{tripType === 'oneway' ? 'One-Way Drop' : tripType === 'roundtrip' ? 'Round Trip' : 'Local Rental'}</span>
                    </div>

                    {tripType !== 'local' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Billable Distance:</span>
                        <span style={{ fontWeight: 600 }}>{fareResult.billableDistanceKm} Km</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Base Vehicle Rate:</span>
                      <span style={{ fontWeight: 600 }}>₹{fareResult.ratePerKm}/Km</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Base Trip Fare:</span>
                      <span style={{ fontWeight: 600 }}>{formatCurrency(fareResult.baseFare)}</span>
                    </div>

                    {fareResult.driverAllowance > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Driver Daily Allowance:</span>
                        <span style={{ fontWeight: 600 }}>{formatCurrency(fareResult.driverAllowance)}</span>
                      </div>
                    )}

                    <div
                      style={{
                        borderTop: '2px dashed var(--border-light)',
                        paddingTop: '0.75rem',
                        marginTop: '0.5rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline'
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--secondary)' }}>Estimated Total:</span>
                      <span style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--primary)' }}>
                        {formatCurrency(fareResult.estimatedTotal)}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'rgba(217, 119, 6, 0.08)',
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      gap: '0.4rem',
                      alignItems: 'flex-start'
                    }}
                  >
                    <Info size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>Tolls, state entry taxes, and parking fees are extra as per actual fastag/receipts during the trip.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: '0.75rem' }}
                  >
                    {isSubmitting ? (
                      'Submitting Request...'
                    ) : (
                      <>
                        <CheckCircle size={18} /> Confirm & Submit Booking
                      </>
                    )}
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <ShieldCheck size={15} color="var(--success)" />
                    <span>No advance payment required to book</span>
                  </div>
                </div>

                {/* Trust Badges Widget */}
                <div className="card" style={{ marginTop: '1rem', padding: '1rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                    <Sparkles size={15} color="var(--primary)" />
                    <span><strong>100% Sanitized Vehicles:</strong> Fresh interiors before every ride</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                    <Zap size={15} color="var(--primary)" />
                    <span><strong>Instant Dispatch:</strong> Guaranteed cab arrival on time</span>
                  </div>
                </div>
              </div>

            </div>
          </form>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .booking-grid {
            grid-templateColumns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

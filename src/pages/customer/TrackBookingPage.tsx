import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Booking } from '../../models/types';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { generateWhatsAppBookingLink } from '../../services/whatsappService';
import {
  Search,
  ShieldCheck,
  MapPin,
  Calendar,
  Clock,
  Car,
  User,
  Phone,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  UserCheck
} from 'lucide-react';

export const TrackBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { trackBooking, settings, drivers, cars } = useData();

  const initialRef = searchParams.get('ref') || '';
  const initialPhone = searchParams.get('phone') || '';

  const [bookingNumber, setBookingNumber] = useState(initialRef);
  const [mobileNumber, setMobileNumber] = useState(initialPhone);
  const [isSearching, setIsSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const executeLookup = async (ref: string, phone: string) => {
    if (!ref.trim() || !phone.trim()) {
      setErrorMsg('Please enter both your Booking Reference Number and Registered Mobile Number.');
      return;
    }

    setErrorMsg('');
    setIsSearching(true);
    setSearched(true);

    try {
      const data = await trackBooking(ref.trim(), phone.trim());
      if (data) {
        setResult(data);
      } else {
        setResult(null);
        setErrorMsg('No booking record matched that Reference Number and Mobile Number. Please verify your details.');
      }
    } catch (e: any) {
      setErrorMsg('Failed to check booking status. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (initialRef && initialPhone) {
      executeLookup(initialRef, initialPhone);
    }
  }, [initialRef, initialPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeLookup(bookingNumber, mobileNumber);
  };

  const assignedDriver = result?.assignedDriverId
    ? drivers.find((d) => d.id === result.assignedDriverId)
    : null;

  const assignedCar = result?.assignedCarId
    ? cars.find((c) => c.id === result.assignedCarId)
    : null;

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'New':
        return 'Your booking request has been received. Our dispatch manager is assigning the best vehicle.';
      case 'Contacted':
        return 'Our reservation desk has initiated contact with you regarding pickup instructions.';
      case 'Pending':
        return 'Trip is pending schedule confirmation with the assigned driver.';
      case 'Confirmed':
        return 'Your cab booking is confirmed! Your driver will arrive 15 minutes before scheduled pickup.';
      case 'In Progress':
        return 'Your journey is currently active and in progress. Have a pleasant trip!';
      case 'Completed':
        return 'This journey has been successfully completed. Thank you for choosing RAMDEV Tours & Travels.';
      case 'Cancelled':
        return 'This booking was cancelled. Contact us if you wish to rebook.';
      case 'Rejected':
        return 'This booking could not be accommodated due to vehicle unavailability.';
      default:
        return 'Booking details recorded.';
    }
  };

  return (
    <div>
      {/* Banner */}
      <section className="bg-pattern" style={{ padding: '3.5rem 0 3rem', backgroundColor: 'var(--secondary)' }}>
        <div className="container text-center">
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
            Live Booking Tracker
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: 800 }}>
            Track Your Booking Status
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Check the live status of your reservation, driver assignment, and route coordinates.
          </p>
        </div>
      </section>

      {/* Main Container */}
      <section className="section-padding">
        <div className="container" style={{ maxWidth: '980px' }}>
          {/* Search Card */}
          <div className="card" style={{ padding: '2rem', marginBottom: '2rem', boxShadow: 'var(--shadow-lg)' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={20} color="var(--primary)" /> Enter Reservation Details
            </h3>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }} className="track-search-grid">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    Booking Reference # <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. RAM-2026-1042"
                    value={bookingNumber}
                    onChange={(e) => setBookingNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    Registered Mobile Number <span className="required">*</span>
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="10-digit mobile number"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                    required
                  />
                </div>
              </div>

              {errorMsg && (
                <div
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: 'var(--danger)',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.88rem',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSearching}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {isSearching ? (
                  'Searching Database...'
                ) : (
                  <>
                    <Search size={16} /> Track My Reservation
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results Display */}
          {result && (
            <div className="card" style={{ padding: '2rem', boxShadow: 'var(--shadow-xl)', border: '2px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Booking Reference
                  </span>
                  <h2 style={{ fontSize: '1.75rem', color: 'var(--secondary)', margin: '0.2rem 0' }}>
                    #{result.bookingNumber}
                  </h2>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Booked for <strong>{result.customerName}</strong> ({result.mobileNumber})
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <StatusBadge status={result.bookingStatus} />
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                    Updated: {new Date(result.updatedAt || result.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>

              {/* Status Alert Banner */}
              <div
                style={{
                  backgroundColor:
                    result.bookingStatus === 'Confirmed'
                      ? 'rgba(16, 185, 129, 0.1)'
                      : result.bookingStatus === 'In Progress'
                      ? 'rgba(59, 130, 246, 0.1)'
                      : 'rgba(217, 119, 6, 0.1)',
                  border: `1px solid ${
                    result.bookingStatus === 'Confirmed'
                      ? 'rgba(16, 185, 129, 0.3)'
                      : result.bookingStatus === 'In Progress'
                      ? 'rgba(59, 130, 246, 0.3)'
                      : 'rgba(217, 119, 6, 0.3)'
                  }`,
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem 1.25rem',
                  marginBottom: '1.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
              >
                <CheckCircle2
                  size={22}
                  color={
                    result.bookingStatus === 'Confirmed'
                      ? 'var(--success)'
                      : result.bookingStatus === 'In Progress'
                      ? '#3B82F6'
                      : 'var(--primary)'
                  }
                  style={{ flexShrink: 0 }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--secondary)' }}>
                    Current Status: {result.bookingStatus}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {getStatusMessage(result.bookingStatus)}
                  </div>
                </div>
              </div>

              {/* Trip & Fare Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem', backgroundColor: 'var(--bg-main)', padding: '1.25rem', borderRadius: 'var(--radius-lg)' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>PICKUP & DESTINATION</span>
                  <div style={{ fontWeight: 700, color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
                    <MapPin size={15} color="var(--primary)" /> {result.pickupLocation}
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
                    <ArrowRight size={15} color="var(--primary)" /> {result.dropLocation}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>SCHEDULE</span>
                  <div style={{ fontWeight: 600, marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} color="var(--primary)" /> {result.tripStartDate}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Clock size={14} color="var(--primary)" /> {result.tripStartTime}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>VEHICLE CLASS</span>
                  <div style={{ fontWeight: 700, color: 'var(--secondary)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Car size={15} color="var(--primary)" /> {result.vehicleCategory} ({result.passengers} Passengers)
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', textTransform: 'capitalize' }}>
                    {result.tripType === 'oneway' ? 'One-Way Drop' : result.tripType === 'roundtrip' ? 'Round Trip' : 'Local City Rental'}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>ESTIMATED FARE</span>
                  <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.35rem', marginTop: '0.25rem' }}>
                    {formatCurrency(result.estimatedFare)}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Tolls & state taxes extra as per actual receipts
                  </div>
                </div>
              </div>

              {/* Driver Details Card if Confirmed */}
              {assignedDriver && (
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.75rem' }}>
                  <h4 style={{ fontSize: '1rem', color: 'var(--secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <UserCheck size={18} color="var(--success)" /> Assigned Chauffeur Details
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', fontSize: '0.88rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Driver Name:</span>
                      <div style={{ fontWeight: 600 }}>{assignedDriver.name}</div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Driver Contact:</span>
                      <div>
                        <a href={`tel:${assignedDriver.phone}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                          {assignedDriver.phone}
                        </a>
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Vehicle Model & Plate:</span>
                      <div style={{ fontWeight: 600 }}>{assignedCar?.name || 'Verified Cab'} ({assignedCar?.registrationNumber || 'GJ-01'})</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Direct Actions */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap', borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem' }}>
                <a
                  href={`tel:${settings.phonePrimary}`}
                  className="btn btn-outline"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Phone size={16} /> Call Reservation Helpline ({settings.phonePrimary})
                </a>

                <a
                  href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hello RAMDEV Tours & Travels, I am inquiring regarding my Booking Reference #${result.bookingNumber}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <MessageSquare size={16} /> Chat with Desk on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <style>{`
        @media (max-width: 600px) {
          .track-search-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

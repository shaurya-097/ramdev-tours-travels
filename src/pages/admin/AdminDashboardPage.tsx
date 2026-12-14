import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Booking, BookingStatus } from '../../models/types';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookingModal } from '../../components/admin/BookingModal';
import { CarModal } from '../../components/admin/CarModal';
import { SupabaseStatusCard } from '../../components/admin/SupabaseStatusCard';
import { generateWhatsAppAdminFollowupLink } from '../../services/whatsappService';
import {
  CalendarCheck,
  Car,
  Users,
  IndianRupee,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  Eye,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Radio
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const {
    bookings,
    cars,
    drivers,
    customers,
    inquiries,
    isRealtimeConnected,
    refreshData,
    updateBooking
  } = useData();

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isCarModalOpen, setIsCarModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Metrics
  const totalBookingsCount = bookings.length;
  const newBookingsCount = bookings.filter((b) => b.bookingStatus === 'New').length;
  const confirmedBookingsCount = bookings.filter((b) => b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress').length;
  const totalEstimatedRevenue = bookings
    .filter((b) => b.bookingStatus !== 'Cancelled' && b.bookingStatus !== 'Rejected')
    .reduce((acc, curr) => acc + (curr.estimatedFare || 0), 0);

  const availableCarsCount = cars.filter((c) => c.status === 'available').length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const recentBookings = bookings.slice(0, 7);

  const handleQuickStatusChange = async (booking: Booking, newStatus: BookingStatus) => {
    await updateBooking({
      ...booking,
      bookingStatus: newStatus
    });
  };

  return (
    <div>
      {/* Top Bar with Realtime status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Fleet & Dispatch Overview
          </h2>
          {isRealtimeConnected && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--success)',
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700
              }}
            >
              <Radio size={12} className="pulse-dot" /> Live Realtime Sync
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="btn btn-outline btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'spin-icon' : ''} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>

          <button
            onClick={() => setIsCarModalOpen(true)}
            className="btn btn-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Plus size={14} /> Add Vehicle
          </button>
        </div>
      </div>

      {/* Supabase Status Card */}
      <div style={{ marginBottom: '1.75rem' }}>
        <SupabaseStatusCard />
      </div>

      {/* Stat Cards Grid */}
      <div className="admin-stat-grid" style={{ marginBottom: '2rem' }}>
        {/* Total Bookings */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Bookings</span>
            <div className="stat-card-icon" style={{ backgroundColor: 'rgba(217, 119, 6, 0.1)', color: 'var(--primary)' }}>
              <CalendarCheck size={20} />
            </div>
          </div>
          <div className="stat-card-value">{totalBookingsCount}</div>
          <div className="stat-card-meta">
            {newBookingsCount > 0 ? (
              <span style={{ color: 'var(--danger)', fontWeight: 700 }}>
                ● {newBookingsCount} require immediate confirmation
              </span>
            ) : (
              <span style={{ color: 'var(--success)' }}>All bookings reviewed</span>
            )}
          </div>
        </div>

        {/* Active / Confirmed Trips */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Confirmed & In-Progress</span>
            <div className="stat-card-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="stat-card-value">{confirmedBookingsCount}</div>
          <div className="stat-card-meta">
            <span>Scheduled outstation & airport transfers</span>
          </div>
        </div>

        {/* Available Fleet */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Available Fleet</span>
            <div className="stat-card-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3B82F6' }}>
              <Car size={20} />
            </div>
          </div>
          <div className="stat-card-value">
            {availableCarsCount} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {cars.length}</span>
          </div>
          <div className="stat-card-meta">
            <span>{cars.length - availableCarsCount} on trip or maintenance</span>
          </div>
        </div>

        {/* Pipeline Value */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Estimated Booking Volume</span>
            <div className="stat-card-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B' }}>
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="stat-card-value">{formatCurrency(totalEstimatedRevenue)}</div>
          <div className="stat-card-meta">
            <span>Calculated from active trip orders</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Recent Bookings & Fleet Status */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.75rem', alignItems: 'flex-start' }} className="admin-dashboard-split">
        {/* Recent Bookings Table */}
        <div className="admin-card">
          <div className="admin-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="admin-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <CalendarCheck size={18} color="var(--primary)" /> Recent Booking Enquiries
            </h3>
            <Link to="/admin/bookings" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              View All ({bookings.length}) <ArrowRight size={14} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Route & Date</th>
                  <th>Vehicle</th>
                  <th>Fare</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No booking records found.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td style={{ fontWeight: 700, color: 'var(--secondary)' }}>
                        #{b.bookingNumber}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.mobileNumber}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                          {b.pickupLocation} ➔ {b.dropLocation}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {b.tripStartDate} at {b.tripStartTime}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-outline" style={{ fontSize: '0.75rem' }}>
                          {b.vehicleCategory}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {formatCurrency(b.estimatedFare)}
                      </td>
                      <td>
                        <select
                          className="form-control"
                          value={b.bookingStatus}
                          onChange={(e) => handleQuickStatusChange(b, e.target.value as BookingStatus)}
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: '0.78rem',
                            borderRadius: 'var(--radius-sm)',
                            fontWeight: 600,
                            width: 'auto'
                          }}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => {
                              setSelectedBooking(b);
                              setIsBookingModalOpen(true);
                            }}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="View & Edit Booking Details"
                          >
                            <Eye size={14} />
                          </button>

                          <a
                            href={generateWhatsAppAdminFollowupLink(b.whatsappNumber, b)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="Chat with customer on WhatsApp"
                          >
                            <MessageSquare size={14} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fleet & Chauffeur Status Widget */}
        <div>
          {/* Fleet Status */}
          <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
            <div className="admin-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="admin-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <Car size={18} color="var(--primary)" /> Fleet Availability
              </h3>
              <Link to="/admin/cars" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                Manage Fleet →
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {cars.map((car) => (
                <div
                  key={car.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                      src={car.images[0]}
                      alt={car.name}
                      style={{ width: '46px', height: '32px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{car.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {car.registrationNumber} • {car.category}
                      </div>
                    </div>
                  </div>

                  <StatusBadge status={car.status === 'available' ? 'Confirmed' : car.status === 'booked' ? 'In Progress' : 'Cancelled'} />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Inquiries Widget */}
          <div className="admin-card">
            <div className="admin-card-header">
              <h3 className="admin-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <MessageSquare size={18} color="var(--primary)" /> Website Inquiries ({newInquiriesCount})
              </h3>
            </div>

            {inquiries.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>No contact inquiries yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {inquiries.slice(0, 3).map((inq) => (
                  <div
                    key={inq.id}
                    style={{
                      padding: '0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-main)',
                      fontSize: '0.82rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                      <span>{inq.name}</span>
                      <a href={`tel:${inq.phone}`} style={{ color: 'var(--primary)' }}>
                        {inq.phone}
                      </a>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                      {inq.subject}: "{inq.message.substring(0, 55)}..."
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        booking={selectedBooking}
        isOpen={isBookingModalOpen}
        onClose={() => {
          setIsBookingModalOpen(false);
          setSelectedBooking(null);
        }}
      />

      {/* Car Modal */}
      <CarModal
        car={null}
        isOpen={isCarModalOpen}
        onClose={() => setIsCarModalOpen(false)}
      />

      <style>{`
        @media (max-width: 1024px) {
          .admin-dashboard-split {
            grid-templateColumns: 1fr !important;
          }
        }
        @keyframes pulseDot {
          0% { opacity: 0.4; }
          50% { opacity: 1; }
          100% { opacity: 0.4; }
        }
        .pulse-dot {
          animation: pulseDot 1.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Booking, BookingStatus } from '../../models/types';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookingModal } from '../../components/admin/BookingModal';
import { generateWhatsAppAdminFollowupLink } from '../../services/whatsappService';
import {
  CalendarCheck,
  Search,
  Filter,
  Eye,
  MessageSquare,
  Trash2,
  Download,
  Phone,
  MapPin,
  Clock,
  UserCheck
} from 'lucide-react';

export const AdminBookingsPage: React.FC = () => {
  const { bookings, updateBooking, deleteBooking, drivers } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const statusList = [
    'All',
    'New',
    'Contacted',
    'Pending',
    'Confirmed',
    'In Progress',
    'Completed',
    'Cancelled'
  ];

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = selectedStatus === 'All' || b.bookingStatus === selectedStatus;
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      b.bookingNumber.toLowerCase().includes(query) ||
      b.customerName.toLowerCase().includes(query) ||
      b.mobileNumber.includes(query) ||
      b.pickupLocation.toLowerCase().includes(query) ||
      b.dropLocation.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  const handleStatusChange = async (booking: Booking, newStatus: BookingStatus) => {
    await updateBooking({
      ...booking,
      bookingStatus: newStatus
    });
  };

  const handleDelete = async (booking: Booking) => {
    if (window.confirm(`Are you sure you want to permanently delete Booking #${booking.bookingNumber}?`)) {
      await deleteBooking(booking.id, booking.bookingNumber);
    }
  };

  const handleExportCSV = () => {
    if (filteredBookings.length === 0) return;
    const headers = [
      'Booking Number',
      'Customer Name',
      'Mobile',
      'WhatsApp',
      'Pickup Location',
      'Drop Location',
      'Start Date',
      'Start Time',
      'Vehicle Category',
      'Trip Type',
      'Estimated Fare',
      'Booking Status'
    ];
    const rows = filteredBookings.map((b) => [
      b.bookingNumber,
      `"${b.customerName}"`,
      b.mobileNumber,
      b.whatsappNumber,
      `"${b.pickupLocation}"`,
      `"${b.dropLocation}"`,
      b.tripStartDate,
      b.tripStartTime,
      b.vehicleCategory,
      b.tripType,
      b.estimatedFare,
      b.bookingStatus
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ramdev_bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      {/* Title & Actions Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Booking Reservations & Enquiries
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Manage customer trip requests, driver assignments, and live ride statuses.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="btn btn-outline btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="admin-card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          
          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: '280px', flex: '1' }}>
            <Search size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '11px' }} />
            <input
              type="text"
              placeholder="Search by Booking ID, Customer Name, Phone, or City..."
              className="form-control"
              style={{ paddingLeft: '2.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {statusList.map((st) => {
              const count =
                st === 'All'
                  ? bookings.length
                  : bookings.filter((b) => b.bookingStatus === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    border: `1px solid ${selectedStatus === st ? 'var(--primary)' : 'var(--border-light)'}`,
                    backgroundColor: selectedStatus === st ? 'var(--primary)' : '#FFFFFF',
                    color: selectedStatus === st ? '#FFFFFF' : 'var(--text-main)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <span>{st}</span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      opacity: 0.85,
                      backgroundColor: selectedStatus === st ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-main)',
                      padding: '0.1rem 0.35rem',
                      borderRadius: '999px'
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* Bookings Table */}
      <div className="admin-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking #</th>
                <th>Customer</th>
                <th>Trip Details</th>
                <th>Vehicle & Mode</th>
                <th>Fare</th>
                <th>Driver Assigned</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                    <CalendarCheck size={36} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>No bookings match the selected criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const assignedDriver = drivers.find((d) => d.id === b.assignedDriverId);
                  return (
                    <tr key={b.id}>
                      <td style={{ fontWeight: 700, color: 'var(--secondary)' }}>
                        #{b.bookingNumber}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                        <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                          <a href={`tel:${b.mobileNumber}`} style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Phone size={11} /> {b.mobileNumber}
                          </a>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <MapPin size={13} color="var(--primary)" /> {b.pickupLocation} ➔ {b.dropLocation}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={11} /> {b.tripStartDate} at {b.tripStartTime}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-outline" style={{ fontSize: '0.75rem' }}>
                          {b.vehicleCategory}
                        </span>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize', marginTop: '0.2rem' }}>
                          {b.tripType === 'oneway' ? 'One-Way' : b.tripType === 'roundtrip' ? 'Round Trip' : 'Local Rental'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>
                          {formatCurrency(b.estimatedFare)}
                        </div>
                      </td>
                      <td>
                        {assignedDriver ? (
                          <div style={{ fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <UserCheck size={13} color="var(--success)" /> {assignedDriver.name}
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td>
                        <select
                          className="form-control"
                          value={b.bookingStatus}
                          onChange={(e) => handleStatusChange(b, e.target.value as BookingStatus)}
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
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => {
                              setSelectedBooking(b);
                              setIsModalOpen(true);
                            }}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="Edit Booking & Assign Driver"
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

                          <button
                            onClick={() => handleDelete(b)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                            title="Delete Record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Edit Modal */}
      <BookingModal
        booking={selectedBooking}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedBooking(null);
        }}
      />
    </div>
  );
};

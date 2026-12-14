import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus } from '../../models/types';
import { useData } from '../../context/DataContext';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { formatCurrency } from '../../utils/formatters';
import { generateWhatsAppAdminFollowupLink } from '../../services/whatsappService';
import {
  Phone,
  MessageSquare,
  MapPin,
  Calendar,
  Car,
  UserCheck,
  Save,
  CheckCircle,
  XCircle,
  FileText,
  Clock,
  Users,
  ShieldCheck,
  Info
} from 'lucide-react';

interface BookingModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ booking, isOpen, onClose }) => {
  const { updateBooking, drivers, cars } = useData();

  if (!booking) return null;

  const [status, setStatus] = useState<BookingStatus>(booking.bookingStatus);
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || '');
  const [assignedDriverId, setAssignedDriverId] = useState(booking.assignedDriverId || '');
  const [assignedCarId, setAssignedCarId] = useState(booking.assignedCarId || '');
  const [estimatedFare, setEstimatedFare] = useState(booking.estimatedFare);
  const [finalFare, setFinalFare] = useState<number | string>(booking.finalFare ?? '');
  const [additionalCharges, setAdditionalCharges] = useState(booking.additionalCharges || 0);

  // Sync state when booking prop changes
  useEffect(() => {
    if (booking) {
      setStatus(booking.bookingStatus);
      setAdminNotes(booking.adminNotes || '');
      setAssignedDriverId(booking.assignedDriverId || '');
      setAssignedCarId(booking.assignedCarId || '');
      setEstimatedFare(booking.estimatedFare);
      setFinalFare(booking.finalFare ?? '');
      setAdditionalCharges(booking.additionalCharges || 0);
    }
  }, [booking]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateBooking({
      ...booking,
      bookingStatus: status,
      adminNotes,
      assignedDriverId: assignedDriverId || undefined,
      assignedCarId: assignedCarId || undefined,
      estimatedFare: Number(estimatedFare),
      finalFare: finalFare !== '' ? Number(finalFare) : undefined,
      additionalCharges: Number(additionalCharges)
    });
    onClose();
  };

  const handleQuickStatus = async (newStatus: BookingStatus) => {
    setStatus(newStatus);
    await updateBooking({
      ...booking,
      bookingStatus: newStatus,
      adminNotes,
      assignedDriverId: assignedDriverId || undefined,
      assignedCarId: assignedCarId || undefined,
      estimatedFare: Number(estimatedFare),
      finalFare: finalFare !== '' ? Number(finalFare) : undefined,
      additionalCharges: Number(additionalCharges)
    });
  };

  const statusOptions: BookingStatus[] = [
    'New',
    'Contacted',
    'Pending',
    'Confirmed',
    'In Progress',
    'Completed',
    'Cancelled',
    'Rejected'
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Booking Details #${booking.bookingNumber}`}
      maxWidth="750px"
    >
      <form onSubmit={handleSave}>
        {/* Customer Header Box */}
        <div
          style={{
            backgroundColor: 'var(--bg-main)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.25rem',
            border: '1px solid var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Customer Information
              </span>
              <h4 style={{ fontSize: '1.2rem', color: 'var(--secondary)', margin: '0.15rem 0' }}>
                {booking.customerName}
              </h4>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.35rem', fontSize: '0.85rem', flexWrap: 'wrap' }}>
                <a
                  href={`tel:${booking.mobileNumber}`}
                  style={{ color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  <Phone size={13} /> {booking.mobileNumber}
                </a>
                {booking.email && (
                  <span style={{ color: 'var(--text-muted)' }}>
                    ✉ {booking.email}
                  </span>
                )}
                <a
                  href={generateWhatsAppAdminFollowupLink(booking.whatsappNumber, booking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm"
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                >
                  <MessageSquare size={13} /> WhatsApp Follow-Up
                </a>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <StatusBadge status={status} />
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                Received: {new Date(booking.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
              </div>
            </div>
          </div>

          {/* Quick Status Action Buttons */}
          <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '1rem', paddingTop: '0.75rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'center', marginRight: '0.25rem' }}>
              Quick Actions:
            </span>
            <button
              type="button"
              onClick={() => handleQuickStatus('Confirmed')}
              className={`btn btn-sm ${status === 'Confirmed' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
            >
              ✓ Confirm
            </button>
            <button
              type="button"
              onClick={() => handleQuickStatus('In Progress')}
              className={`btn btn-sm ${status === 'In Progress' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
            >
              ▶ In Progress
            </button>
            <button
              type="button"
              onClick={() => handleQuickStatus('Completed')}
              className={`btn btn-sm ${status === 'Completed' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
            >
              ★ Completed
            </button>
            <button
              type="button"
              onClick={() => handleQuickStatus('Rejected')}
              className={`btn btn-sm ${status === 'Rejected' ? 'btn-secondary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', color: 'var(--danger)' }}
            >
              ✕ Reject
            </button>
          </div>

          {/* Route & Schedule Grid */}
          <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '0.75rem', paddingTop: '0.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.85rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>ROUTE:</span>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                <MapPin size={14} color="var(--primary)" /> {booking.pickupLocation} ➔ {booking.dropLocation}
              </div>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>SCHEDULE:</span>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                <Calendar size={14} color="var(--primary)" /> {booking.tripStartDate} at {booking.tripStartTime}
              </div>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>VEHICLE & MODE:</span>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                <Car size={14} color="var(--primary)" /> {booking.vehicleCategory} ({booking.passengers} Pax) - {booking.tripType.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Assignment & Status Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <CheckCircle size={14} color="var(--primary)" /> Booking Status:
            </label>
            <select
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value as BookingStatus)}
            >
              {statusOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <UserCheck size={14} color="var(--primary)" /> Assign Driver:
            </label>
            <select
              className="form-control"
              value={assignedDriverId}
              onChange={(e) => setAssignedDriverId(e.target.value)}
            >
              <option value="">-- Unassigned --</option>
              {drivers
                .slice()
                .sort((a, b) => {
                  if (a.id === assignedDriverId) return -1;
                  if (b.id === assignedDriverId) return 1;
                  if (a.status === 'available' && b.status !== 'available') return -1;
                  if (b.status === 'available' && a.status !== 'available') return 1;
                  return a.name.localeCompare(b.name);
                })
                .map((drv) => {
                  const isCurrent = drv.id === assignedDriverId;
                  const isAvailable = drv.status === 'available';
                  const isInactive = drv.status === 'inactive';
                  return (
                    <option
                      key={drv.id}
                      value={drv.id}
                      disabled={isInactive && !isCurrent}
                    >
                      {drv.name} ({drv.phone}) — {isCurrent ? 'Current Driver' : isAvailable ? '🟢 Available' : drv.status === 'assigned' ? '🟡 Assigned' : drv.status === 'offline' ? '⚪ Offline' : '🔴 Inactive'}
                    </option>
                  );
                })}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <Car size={14} color="var(--primary)" /> Assign Car / Plate:
            </label>
            <select
              className="form-control"
              value={assignedCarId}
              onChange={(e) => setAssignedCarId(e.target.value)}
            >
              <option value="">-- Select from Fleet --</option>
              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.name} ({car.category} - {car.registrationNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Estimated Fare (₹):</label>
            <input
              type="number"
              className="form-control"
              value={estimatedFare}
              onChange={(e) => setEstimatedFare(Number(e.target.value))}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Final Fare (₹):</label>
            <input
              type="number"
              className="form-control"
              placeholder="Admin final bill"
              value={finalFare}
              onChange={(e) => setFinalFare(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <FileText size={14} color="var(--primary)" /> Internal Admin Notes & Special Instructions:
          </label>
          <textarea
            className="form-control"
            rows={3}
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="e.g. Spoke to customer, confirmed flight number, assigned Rajeshbhai..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
};

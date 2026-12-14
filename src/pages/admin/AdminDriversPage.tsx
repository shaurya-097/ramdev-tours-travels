import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Driver, Booking } from '../../models/types';
import { Modal } from '../../components/common/Modal';
import { isValidIndianMobile } from '../../utils/validators';
import {
  UserCheck,
  Plus,
  Phone,
  Car,
  Star,
  ShieldCheck,
  Trash2,
  Edit2,
  Save,
  Search,
  CalendarCheck,
  MapPin,
  Clock,
  FileText,
  AlertCircle
} from 'lucide-react';

export const AdminDriversPage: React.FC = () => {
  const { drivers, cars, bookings, saveDriver, deleteDriver, addToast } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [viewHistoryDriver, setViewHistoryDriver] = useState<Driver | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [status, setStatus] = useState<Driver['status']>('available');
  const [notes, setNotes] = useState('');
  const [address, setAddress] = useState('');

  const statusList = ['All', 'available', 'assigned', 'offline', 'inactive'];

  const filteredDrivers = drivers.filter((drv) => {
    const matchesStatus =
      selectedStatusFilter === 'All' || drv.status === selectedStatusFilter;
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      drv.name.toLowerCase().includes(query) ||
      drv.phone.includes(query) ||
      drv.licenseNumber.toLowerCase().includes(query) ||
      (drv.notes && drv.notes.toLowerCase().includes(query));

    return matchesStatus && matchesQuery;
  });

  const openAddModal = () => {
    setEditingDriver(null);
    setName('');
    setPhone('');
    setLicenseNumber('');
    setStatus('available');
    setNotes('');
    setAddress('');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (drv: Driver) => {
    setEditingDriver(drv);
    setName(drv.name);
    setPhone(drv.phone);
    setLicenseNumber(drv.licenseNumber);
    setStatus(drv.status);
    setNotes(drv.notes || '');
    setAddress(drv.address || '');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Please provide driver full name (at least 2 characters).';
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || !isValidIndianMobile(cleanPhone)) {
      errs.phone = 'Please provide a valid 10-digit Indian mobile number.';
    }
    if (!licenseNumber.trim() || licenseNumber.trim().length < 4) {
      errs.licenseNumber = 'Please enter a valid commercial driving license number.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    try {
      const drvData: Driver = {
        id: editingDriver?.id || 'drv-' + Date.now(),
        name: name.trim(),
        fullName: name.trim(),
        phone: phone.replace(/\D/g, '').slice(-10),
        licenseNumber: licenseNumber.trim().toUpperCase(),
        status,
        notes: notes.trim() || undefined,
        experienceYears: editingDriver?.experienceYears || 5,
        rating: editingDriver?.rating || 4.9,
        totalTrips: editingDriver?.totalTrips || 0,
        address: address.trim() || undefined
      };

      const res = await saveDriver(drvData);
      if (res.success) {
        setIsModalOpen(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (drv: Driver) => {
    if (window.confirm(`Are you sure you want to remove or deactivate chauffeur "${drv.name}"?`)) {
      await deleteDriver(drv.id);
    }
  };

  const driverBookings = viewHistoryDriver
    ? bookings.filter((b) => b.assignedDriverId === viewHistoryDriver.id)
    : [];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Driver & Chauffeur Management
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Verified drivers with commercial licenses, highway experience records, and active ride assignments.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn btn-primary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <Plus size={16} /> Add Verified Chauffeur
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
              placeholder="Search by Driver Name, Mobile, License, or Notes..."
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
                  ? drivers.length
                  : drivers.filter((d) => d.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setSelectedStatusFilter(st)}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    border: `1px solid ${selectedStatusFilter === st ? 'var(--primary)' : 'var(--border-light)'}`,
                    backgroundColor: selectedStatusFilter === st ? 'var(--primary)' : '#FFFFFF',
                    color: selectedStatusFilter === st ? '#FFFFFF' : 'var(--text-main)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    textTransform: 'capitalize'
                  }}
                >
                  <span>{st}</span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      opacity: 0.85,
                      backgroundColor: selectedStatusFilter === st ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-main)',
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

      {/* Drivers List */}
      <div className="admin-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Chauffeur</th>
                <th>Mobile Number</th>
                <th>License & Experience</th>
                <th>Assigned Trips</th>
                <th>Rating</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                    <UserCheck size={36} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>No drivers match the selected filters.</p>
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((drv) => {
                  const assignedCount = bookings.filter((b) => b.assignedDriverId === drv.id).length;
                  const activeBooking = bookings.find(
                    (b) => b.assignedDriverId === drv.id && (b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress')
                  );

                  return (
                    <tr key={drv.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--secondary)' }}>{drv.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {drv.notes ? `Note: ${drv.notes}` : drv.address || 'Ahmedabad Base'}
                        </div>
                      </td>

                      <td>
                        <a
                          href={`tel:${drv.phone}`}
                          style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <Phone size={12} /> {drv.phone}
                        </a>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.82rem', fontFamily: 'monospace', fontWeight: 600 }}>
                          {drv.licenseNumber}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Commercial Chauffeur
                        </div>
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() => setViewHistoryDriver(drv)}
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                          title="View Trips Assigned to this Driver"
                        >
                          <CalendarCheck size={12} /> {assignedCount} Booking{assignedCount === 1 ? '' : 's'}
                        </button>
                        {activeBooking && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>
                            Active: #{activeBooking.bookingNumber}
                          </div>
                        )}
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', fontWeight: 600 }}>
                          <Star size={13} fill="#F59E0B" color="#F59E0B" /> {drv.rating || 4.9}
                        </div>
                      </td>

                      <td>
                        <select
                          className="form-control"
                          value={drv.status}
                          onChange={async (e) => {
                            await saveDriver({ ...drv, status: e.target.value as any });
                          }}
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: '0.78rem',
                            borderRadius: 'var(--radius-sm)',
                            fontWeight: 600,
                            width: 'auto',
                            color:
                              drv.status === 'available'
                                ? 'var(--success)'
                                : drv.status === 'assigned'
                                ? 'var(--primary)'
                                : drv.status === 'offline'
                                ? '#64748B'
                                : 'var(--danger)'
                          }}
                        >
                          <option value="available">● Available</option>
                          <option value="assigned">▶ Assigned</option>
                          <option value="offline">○ Offline</option>
                          <option value="inactive">✕ Inactive</option>
                        </select>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => openEditModal(drv)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="Edit Driver Details"
                          >
                            <Edit2 size={14} />
                          </button>

                          <button
                            onClick={() => handleDelete(drv)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                            title="Delete or Deactivate Driver"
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

      {/* Driver Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDriver ? `Edit Driver: ${editingDriver.name}` : 'Add Verified Chauffeur'}
        maxWidth="600px"
      >
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${formErrors.name ? 'error' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rajeshbhai Patel"
                required
              />
              {formErrors.name && <span className="form-error">{formErrors.name}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Mobile Number <span className="required">*</span>
              </label>
              <input
                type="tel"
                maxLength={10}
                className={`form-control ${formErrors.phone ? 'error' : ''}`}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number"
                required
              />
              {formErrors.phone && <span className="form-error">{formErrors.phone}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Commercial License # <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${formErrors.licenseNumber ? 'error' : ''}`}
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="GJ01-20150009923"
                required
              />
              {formErrors.licenseNumber && <span className="form-error">{formErrors.licenseNumber}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Initial Driver Status</label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
              >
                <option value="available">Available</option>
                <option value="assigned">Assigned</option>
                <option value="offline">Offline</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Internal Notes / Background Details (Optional):</label>
            <textarea
              className="form-control"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Verified police clearance, 8+ years highway experience, fluent in Hindi & Gujarati..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="btn btn-primary">
              <Save size={16} /> {isSaving ? 'Saving...' : 'Save Driver Details'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Driver Booking History Modal */}
      <Modal
        isOpen={Boolean(viewHistoryDriver)}
        onClose={() => setViewHistoryDriver(null)}
        title={viewHistoryDriver ? `Assigned Bookings: ${viewHistoryDriver.name}` : 'Driver Trips'}
        maxWidth="750px"
      >
        <div>
          {driverBookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
              <CalendarCheck size={36} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ margin: 0, fontWeight: 600 }}>No bookings currently assigned to this driver.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {driverBookings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--secondary)' }}>
                      #{b.bookingNumber} — {b.customerName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                      <MapPin size={12} color="var(--primary)" /> {b.pickupLocation} ➔ {b.dropLocation}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                      <Clock size={12} /> {b.tripStartDate} at {b.tripStartTime} ({b.tripType.toUpperCase()})
                    </div>
                  </div>

                  <span className={`badge ${b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress' ? 'badge-primary' : 'badge-outline'}`} style={{ fontSize: '0.75rem' }}>
                    {b.bookingStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};


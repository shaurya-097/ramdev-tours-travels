import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Customer, Booking } from '../../models/types';
import { Modal } from '../../components/common/Modal';
import { formatCurrency } from '../../utils/formatters';
import { isValidIndianMobile, isValidEmail } from '../../utils/validators';
import {
  Users,
  Search,
  Phone,
  MessageSquare,
  Star,
  Award,
  ShieldAlert,
  UserCheck,
  Plus,
  Edit2,
  Trash2,
  Eye,
  CalendarCheck,
  MapPin,
  Clock,
  Car,
  Save,
  FileText
} from 'lucide-react';

export const AdminCustomersPage: React.FC = () => {
  const { customers, bookings, saveCustomer, deleteCustomer, addToast } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'with_bookings' | 'without_bookings' | 'vip'>('all');

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewHistoryCustomer, setViewHistoryCustomer] = useState<Customer | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Form inputs
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // Helper to compute bookings for a customer
  const getCustomerBookings = (cust: Customer): Booking[] => {
    const cleanPhone = cust.phone.replace(/\D/g, '').slice(-10);
    return bookings.filter((b) => {
      const bPhone = (b.mobileNumber || '').replace(/\D/g, '').slice(-10);
      return (b.customerId && b.customerId === cust.id) || (cleanPhone && bPhone === cleanPhone);
    });
  };

  const displayCustomers = customers.filter((cust) => {
    const custBookings = getCustomerBookings(cust);
    const tripsCount = custBookings.length;

    // Filter check
    if (filterType === 'with_bookings' && tripsCount === 0) return false;
    if (filterType === 'without_bookings' && tripsCount > 0) return false;
    if (filterType === 'vip' && tripsCount < 2 && cust.status !== 'vip') return false;

    // Search query check
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    return (
      cust.name.toLowerCase().includes(q) ||
      (cust.fullName && cust.fullName.toLowerCase().includes(q)) ||
      cust.phone.includes(q) ||
      (cust.whatsapp && cust.whatsapp.includes(q)) ||
      (cust.email && cust.email.toLowerCase().includes(q)) ||
      (cust.address && cust.address.toLowerCase().includes(q)) ||
      (cust.city && cust.city.toLowerCase().includes(q))
    );
  });

  const openAddModal = () => {
    setEditingCustomer(null);
    setFullName('');
    setPhone('');
    setWhatsapp('');
    setEmail('');
    setAddress('');
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const openEditModal = (cust: Customer) => {
    setEditingCustomer(cust);
    setFullName(cust.fullName || cust.name);
    setPhone(cust.phone);
    setWhatsapp(cust.whatsapp || cust.phone);
    setEmail(cust.email || '');
    setAddress(cust.address || cust.city || '');
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Full Name is required (at least 2 characters).';
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || !isValidIndianMobile(cleanPhone)) {
      errs.phone = 'Valid 10-digit Indian mobile number is required.';
    }
    if (whatsapp.trim()) {
      const cleanWa = whatsapp.replace(/\D/g, '');
      if (!isValidIndianMobile(cleanWa)) {
        errs.whatsapp = 'Valid 10-digit Indian WhatsApp number required.';
      }
    }
    if (email.trim() && !isValidEmail(email)) {
      errs.email = 'Please provide a valid email address.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    try {
      const cleanPhone = phone.replace(/\D/g, '').slice(-10);
      const cleanWa = (whatsapp || phone).replace(/\D/g, '').slice(-10);

      const custData: Customer = {
        id: editingCustomer?.id || 'cust-' + Date.now(),
        name: fullName.trim(),
        fullName: fullName.trim(),
        phone: cleanPhone,
        whatsapp: cleanWa,
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        city: address.trim() || 'Ahmedabad',
        status: editingCustomer?.status || 'active',
        authUserId: editingCustomer?.authUserId
      };

      const result = await saveCustomer(custData);
      if (result.success) {
        setIsFormModalOpen(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCustomer = async (cust: Customer) => {
    const custBookings = getCustomerBookings(cust);
    if (custBookings.length > 0) {
      addToast(
        'error',
        `Cannot delete "${cust.name}" because ${custBookings.length} booking(s) are linked to this customer.`
      );
      return;
    }

    if (window.confirm(`Are you sure you want to delete customer record for "${cust.name}"?`)) {
      await deleteCustomer(cust.id);
    }
  };

  const historyBookings = viewHistoryCustomer
    ? getCustomerBookings(viewHistoryCustomer)
    : [];

  const historyTotalSpend = historyBookings.reduce(
    (sum, b) => sum + (b.finalFare || b.estimatedFare || 0),
    0
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Customer Directory & Passenger Profiles
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Manage client profiles, booking histories, lifetime spend records, and direct WhatsApp channels.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn btn-primary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <Plus size={16} /> Add Customer Profile
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="admin-card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', minWidth: '280px', flex: '1' }}>
            <Search size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '11px' }} />
            <input
              type="text"
              placeholder="Search customer by name, mobile, WhatsApp, email, or city..."
              className="form-control"
              style={{ paddingLeft: '2.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {[
              { key: 'all', label: 'All Customers', count: customers.length },
              {
                key: 'with_bookings',
                label: 'With Bookings',
                count: customers.filter((c) => getCustomerBookings(c).length > 0).length
              },
              {
                key: 'without_bookings',
                label: 'New (0 Bookings)',
                count: customers.filter((c) => getCustomerBookings(c).length === 0).length
              },
              {
                key: 'vip',
                label: 'VIP / Frequent',
                count: customers.filter((c) => getCustomerBookings(c).length >= 2 || c.status === 'vip').length
              }
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilterType(f.key as any)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  border: `1px solid ${filterType === f.key ? 'var(--primary)' : 'var(--border-light)'}`,
                  backgroundColor: filterType === f.key ? 'var(--primary)' : '#FFFFFF',
                  color: filterType === f.key ? '#FFFFFF' : 'var(--text-main)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <span>{f.label}</span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    opacity: 0.85,
                    backgroundColor: filterType === f.key ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-main)',
                    padding: '0.1rem 0.35rem',
                    borderRadius: '999px'
                  }}
                >
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="admin-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Mobile & WhatsApp</th>
                <th>City / Address</th>
                <th>Bookings</th>
                <th>Total Spend</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                    <Users size={36} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>No customer records match the criteria.</p>
                  </td>
                </tr>
              ) : (
                displayCustomers.map((cust) => {
                  const custBookings = getCustomerBookings(cust);
                  const tripsCount = custBookings.length;
                  const totalSpent = custBookings.reduce(
                    (sum, b) => sum + (b.finalFare || b.estimatedFare || 0),
                    0
                  );
                  const isVip = tripsCount >= 2 || cust.status === 'vip';

                  return (
                    <tr key={cust.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: '50%',
                              backgroundColor: isVip ? 'rgba(217, 119, 6, 0.15)' : 'var(--bg-main)',
                              color: isVip ? 'var(--primary)' : 'var(--secondary)',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.95rem'
                            }}
                          >
                            {cust.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--secondary)' }}>{cust.name}</div>
                            {cust.email && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cust.email}</div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                          <a href={`tel:${cust.phone}`} style={{ color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Phone size={12} /> {cust.phone}
                          </a>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          WhatsApp: {cust.whatsapp || cust.phone}
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                          {cust.address || cust.city || 'Gujarat'}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() => setViewHistoryCustomer(cust)}
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
                          title="View Customer Booking History"
                        >
                          <CalendarCheck size={12} /> {tripsCount} Ride{tripsCount === 1 ? '' : 's'}
                        </button>
                      </td>

                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>
                          {formatCurrency(totalSpent)}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            isVip
                              ? 'badge-warning'
                              : tripsCount > 0
                              ? 'badge-success'
                              : 'badge-outline'
                          }`}
                          style={{ fontSize: '0.75rem' }}
                        >
                          {isVip ? '★ VIP CLIENT' : tripsCount > 0 ? '● ACTIVE' : '○ REGISTERED'}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => setViewHistoryCustomer(cust)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="View Customer Profile & Booking History"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            onClick={() => openEditModal(cust)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="Edit Customer Profile"
                          >
                            <Edit2 size={14} />
                          </button>

                          <a
                            href={`https://wa.me/${(cust.whatsapp || cust.phone).replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${cust.name}, greetings from RAMDEV Tours & Travels!`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp btn-sm"
                            style={{ padding: '0.25rem 0.45rem' }}
                            title="Direct WhatsApp Chat"
                          >
                            <MessageSquare size={14} />
                          </a>

                          <button
                            onClick={() => handleDeleteCustomer(cust)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.45rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                            title="Delete Customer Profile"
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

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingCustomer ? `Edit Customer: ${editingCustomer.name}` : 'Add New Customer Profile'}
        maxWidth="600px"
      >
        <form onSubmit={handleSaveCustomer}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${formErrors.fullName ? 'error' : ''}`}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Patel"
                required
              />
              {formErrors.fullName && <span className="form-error">{formErrors.fullName}</span>}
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
              <label className="form-label">WhatsApp Number (Optional)</label>
              <input
                type="tel"
                maxLength={10}
                className={`form-control ${formErrors.whatsapp ? 'error' : ''}`}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))}
                placeholder="Defaults to Mobile Number"
              />
              {formErrors.whatsapp && <span className="form-error">{formErrors.whatsapp}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address (Optional)</label>
              <input
                type="email"
                className={`form-control ${formErrors.email ? 'error' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
              />
              {formErrors.email && <span className="form-error">{formErrors.email}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Address / Home City (Optional):</label>
            <input
              type="text"
              className="form-control"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Satellite, Ahmedabad, Gujarat"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsFormModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="btn btn-primary">
              <Save size={16} /> {isSaving ? 'Saving...' : 'Save Customer Profile'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Details & Booking History Modal */}
      <Modal
        isOpen={Boolean(viewHistoryCustomer)}
        onClose={() => setViewHistoryCustomer(null)}
        title={viewHistoryCustomer ? `Customer Profile: ${viewHistoryCustomer.name}` : 'Customer Details'}
        maxWidth="800px"
      >
        {viewHistoryCustomer && (
          <div>
            {/* Customer Summary Card */}
            <div
              style={{
                backgroundColor: 'var(--bg-main)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                border: '1px solid var(--border-light)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                fontSize: '0.85rem'
              }}
            >
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>CONTACT MOBILE:</span>
                <div style={{ fontWeight: 700, color: 'var(--secondary)', marginTop: 2 }}>
                  <a href={`tel:${viewHistoryCustomer.phone}`} style={{ color: 'var(--primary)' }}>
                    {viewHistoryCustomer.phone}
                  </a>
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>WHATSAPP NUMBER:</span>
                <div style={{ fontWeight: 700, color: 'var(--secondary)', marginTop: 2 }}>
                  {viewHistoryCustomer.whatsapp || viewHistoryCustomer.phone}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>EMAIL ADDRESS:</span>
                <div style={{ fontWeight: 600, color: 'var(--secondary)', marginTop: 2 }}>
                  {viewHistoryCustomer.email || 'None registered'}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>CITY / ADDRESS:</span>
                <div style={{ fontWeight: 600, color: 'var(--secondary)', marginTop: 2 }}>
                  {viewHistoryCustomer.address || viewHistoryCustomer.city || 'Gujarat'}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>TOTAL RESERVATIONS:</span>
                <div style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 2 }}>
                  {historyBookings.length} Trip{historyBookings.length === 1 ? '' : 's'}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>TOTAL LIFETIME SPEND:</span>
                <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1rem', marginTop: 2 }}>
                  {formatCurrency(historyTotalSpend)}
                </div>
              </div>
            </div>

            {/* Booking History Section */}
            <h4 style={{ fontSize: '1.05rem', color: 'var(--secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CalendarCheck size={18} color="var(--primary)" /> Complete Booking History ({historyBookings.length})
            </h4>

            {historyBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)' }}>
                <CalendarCheck size={36} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
                <p style={{ margin: 0, fontWeight: 600 }}>No bookings recorded yet for this customer.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto' }}>
                {historyBookings.map((b) => (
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
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--secondary)', fontSize: '0.95rem' }}>
                        #{b.bookingNumber} • <span style={{ textTransform: 'capitalize', color: 'var(--text-muted)', fontWeight: 500 }}>{b.tripType === 'oneway' ? 'One-Way' : b.tripType === 'roundtrip' ? 'Round Trip' : 'Local'}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 3 }}>
                        <MapPin size={13} color="var(--primary)" /> {b.pickupLocation} ➔ {b.dropLocation}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                        <Clock size={12} /> {b.tripStartDate} at {b.tripStartTime} • Vehicle: {b.vehicleCategory}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                        {formatCurrency(b.finalFare || b.estimatedFare)}
                      </div>
                      <span className={`badge ${b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress' ? 'badge-primary' : b.bookingStatus === 'Completed' ? 'badge-success' : 'badge-outline'}`} style={{ fontSize: '0.72rem', marginTop: 3 }}>
                        {b.bookingStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};


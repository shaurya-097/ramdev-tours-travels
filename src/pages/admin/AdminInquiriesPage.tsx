import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ContactInquiry } from '../../models/types';
import { Modal } from '../../components/common/Modal';
import {
  MessageSquare,
  Phone,
  Mail,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Clock,
  Archive,
  PhoneCall,
  ExternalLink,
  Trash2,
  AlertCircle,
  RotateCcw,
  CheckCheck,
  Send
} from 'lucide-react';

export const AdminInquiriesPage: React.FC = () => {
  const { inquiries, updateContactInquiryStatus, deleteContactInquiry, addToast } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'new' | 'contacted' | 'resolved' | 'closed'>('all');
  const [selectedInquiry, setSelectedInquiry] = useState<ContactInquiry | null>(null);

  // Stats calculation
  const totalInquiries = inquiries.length;
  const newCount = inquiries.filter((i) => i.status === 'new').length;
  const contactedCount = inquiries.filter((i) => i.status === 'contacted').length;
  const resolvedCount = inquiries.filter((i) => i.status === 'resolved').length;
  const closedCount = inquiries.filter((i) => i.status === 'closed').length;

  // Filter and search
  const filteredInquiries = inquiries.filter((inq) => {
    if (filterStatus !== 'all' && inq.status !== filterStatus) {
      return false;
    }

    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    return (
      (inq.name && inq.name.toLowerCase().includes(q)) ||
      (inq.phone && inq.phone.toLowerCase().includes(q)) ||
      (inq.email && inq.email.toLowerCase().includes(q)) ||
      (inq.subject && inq.subject.toLowerCase().includes(q)) ||
      (inq.message && inq.message.toLowerCase().includes(q))
    );
  });

  const handleStatusChange = async (
    id: string,
    newStatus: 'new' | 'contacted' | 'resolved' | 'closed'
  ) => {
    const res = await updateContactInquiryStatus(id, newStatus);
    if (res.success && selectedInquiry?.id === id) {
      setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleDelete = async (inq: ContactInquiry) => {
    if (window.confirm(`Are you sure you want to permanently delete the inquiry from "${inq.name}"?`)) {
      const res = await deleteContactInquiry(inq.id);
      if (res.success && selectedInquiry?.id === inq.id) {
        setSelectedInquiry(null);
      }
    }
  };

  const formatPhoneNumber = (ph: string) => {
    const clean = (ph || '').replace(/\D/g, '');
    if (clean.length === 10) return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
    return ph;
  };

  const getCleanWhatsapp = (ph: string) => {
    let clean = (ph || '').replace(/\D/g, '');
    if (clean.length === 10) clean = '91' + clean;
    return clean;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              color: '#DC2626'
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: '#DC2626'
              }}
            />
            NEW INQUIRY
          </span>
        );
      case 'contacted':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              color: '#D97706'
            }}
          >
            <Clock size={12} />
            CONTACTED
          </span>
        );
      case 'resolved':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              color: '#059669'
            }}
          >
            <CheckCheck size={12} />
            RESOLVED
          </span>
        );
      case 'closed':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: 'rgba(100, 116, 139, 0.12)',
              color: '#475569'
            }}
          >
            <Archive size={12} />
            CLOSED
          </span>
        );
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Customer Inquiries & Leads Desk
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Manage direct contact messages, custom outstation queries, and track customer follow-ups in realtime.
          </p>
        </div>
      </div>

      {/* KPI Stats Overview Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}
      >
        <div
          className="admin-card"
          style={{
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#DC2626'
            }}
          >
            <AlertCircle size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              New Inquiries
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)' }}>
              {newCount}
            </div>
          </div>
        </div>

        <div
          className="admin-card"
          style={{
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(245, 158, 11, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706'
            }}
          >
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Follow-Up / Contacted
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)' }}>
              {contactedCount}
            </div>
          </div>
        </div>

        <div
          className="admin-card"
          style={{
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669'
            }}
          >
            <CheckCircle size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Resolved Queries
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)' }}>
              {resolvedCount}
            </div>
          </div>
        </div>

        <div
          className="admin-card"
          style={{
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)'
            }}
          >
            <MessageSquare size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Total All Inquiries
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)' }}>
              {totalInquiries}
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="admin-card"
        style={{
          padding: '1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap'
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1', minWidth: '260px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.85rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, phone, email, subject, message..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${filterStatus === 'all' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({totalInquiries})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === 'new' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterStatus('new')}
          >
            New ({newCount})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === 'contacted' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterStatus('contacted')}
          >
            Contacted ({contactedCount})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === 'resolved' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterStatus('resolved')}
          >
            Resolved ({resolvedCount})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === 'closed' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterStatus('closed')}
          >
            Closed ({closedCount})
          </button>
        </div>
      </div>

      {/* Inquiries Table / List */}
      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredInquiries.length === 0 ? (
          <div style={{ padding: '3.5rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <MessageSquare size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
            <h4 style={{ color: 'var(--secondary)', marginBottom: '0.25rem' }}>No Inquiries Found</h4>
            <p style={{ fontSize: '0.85rem' }}>
              {searchQuery || filterStatus !== 'all'
                ? 'Try adjusting your search query or filter selection.'
                : 'No contact inquiries submitted yet.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Contact Details</th>
                  <th>Inquiry Subject</th>
                  <th>Message Preview</th>
                  <th>Status</th>
                  <th>Submitted At</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    style={{
                      backgroundColor: inq.status === 'new' ? 'rgba(239, 68, 68, 0.02)' : 'transparent'
                    }}
                  >
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--secondary)' }}>
                        {inq.name}
                      </div>
                    </td>

                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        <a
                          href={`tel:${inq.phone}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            color: 'var(--primary)',
                            fontWeight: 600,
                            fontSize: '0.85rem'
                          }}
                        >
                          <Phone size={13} /> {formatPhoneNumber(inq.phone)}
                        </a>
                        {inq.email && (
                          <a
                            href={`mailto:${inq.email}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              color: 'var(--text-muted)',
                              fontSize: '0.78rem'
                            }}
                          >
                            <Mail size={12} /> {inq.email}
                          </a>
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          color: 'var(--secondary)'
                        }}
                      >
                        {inq.subject || 'General Inquiry'}
                      </span>
                    </td>

                    <td style={{ maxWidth: '280px' }}>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.82rem',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        title={inq.message}
                      >
                        {inq.message}
                      </p>
                    </td>

                    <td>{getStatusBadge(inq.status)}</td>

                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {inq.createdAt
                          ? new Date(inq.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : '—'}
                      </span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: '0.35rem'
                        }}
                      >
                        {/* Quick View */}
                        <button
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.35rem 0.6rem' }}
                          title="View Inquiry Details"
                          onClick={() => setSelectedInquiry(inq)}
                        >
                          <Eye size={14} />
                        </button>

                        {/* Quick Call */}
                        <a
                          href={`tel:${inq.phone}`}
                          className="btn btn-outline btn-sm"
                          style={{
                            padding: '0.35rem 0.6rem',
                            color: 'var(--primary)',
                            borderColor: 'var(--primary)'
                          }}
                          title="Call Customer"
                        >
                          <PhoneCall size={14} />
                        </a>

                        {/* Quick WhatsApp */}
                        <a
                          href={`https://wa.me/${getCleanWhatsapp(inq.phone)}?text=${encodeURIComponent(
                            `Hello ${inq.name}, thank you for contacting RAMDEV Tours & Travels regarding "${inq.subject}". How can we assist with your travel requirement?`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                          style={{
                            padding: '0.35rem 0.6rem',
                            color: '#10B981',
                            borderColor: '#10B981'
                          }}
                          title="Chat on WhatsApp"
                        >
                          <MessageSquare size={14} />
                        </a>

                        {/* Status Toggle Quick Button */}
                        {inq.status === 'new' && (
                          <button
                            className="btn btn-sm"
                            style={{
                              padding: '0.35rem 0.6rem',
                              backgroundColor: 'rgba(245, 158, 11, 0.1)',
                              color: '#D97706',
                              border: '1px solid #D97706'
                            }}
                            title="Mark as Contacted"
                            onClick={() => handleStatusChange(inq.id, 'contacted')}
                          >
                            <Clock size={14} />
                          </button>
                        )}

                        {inq.status === 'contacted' && (
                          <button
                            className="btn btn-sm"
                            style={{
                              padding: '0.35rem 0.6rem',
                              backgroundColor: 'rgba(16, 185, 129, 0.1)',
                              color: '#059669',
                              border: '1px solid #059669'
                            }}
                            title="Mark as Resolved"
                            onClick={() => handleStatusChange(inq.id, 'resolved')}
                          >
                            <CheckCheck size={14} />
                          </button>
                        )}

                        {/* Delete button */}
                        <button
                          className="btn btn-outline btn-sm"
                          style={{
                            padding: '0.35rem 0.6rem',
                            color: 'var(--danger)',
                            borderColor: 'rgba(239, 68, 68, 0.3)'
                          }}
                          title="Delete Inquiry"
                          onClick={() => handleDelete(inq)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Details Modal */}
      {selectedInquiry && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedInquiry(null)}
          title="Customer Inquiry Details"
        >
          <div>
            {/* Header info */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '1rem',
                marginBottom: '1.25rem',
                borderBottom: '1px solid var(--border-light)'
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', margin: 0 }}>
                  {selectedInquiry.name}
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Inquiry ID: {selectedInquiry.id}
                </span>
              </div>
              <div>{getStatusBadge(selectedInquiry.status)}</div>
            </div>

            {/* Direct Communication Buttons */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap'
              }}
            >
              <a
                href={`tel:${selectedInquiry.phone}`}
                className="btn btn-primary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <PhoneCall size={15} /> Call ({selectedInquiry.phone})
              </a>

              <a
                href={`https://wa.me/${getCleanWhatsapp(selectedInquiry.phone)}?text=${encodeURIComponent(
                  `Hello ${selectedInquiry.name}, thank you for contacting RAMDEV Tours & Travels regarding "${selectedInquiry.subject}". We are pleased to assist you.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: '#10B981',
                  color: '#FFFFFF'
                }}
              >
                <MessageSquare size={15} /> WhatsApp Chat <ExternalLink size={12} />
              </a>

              {selectedInquiry.email && (
                <a
                  href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                    `Re: ${selectedInquiry.subject} - RAMDEV Tours & Travels`
                  )}`}
                  className="btn btn-outline btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Mail size={15} /> Send Email
                </a>
              )}
            </div>

            {/* Inquiry Details Body */}
            <div
              style={{
                backgroundColor: 'var(--bg-main)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ marginBottom: '1rem' }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    letterSpacing: '0.5px'
                  }}
                >
                  Subject / Requirement Type
                </span>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--secondary)', marginTop: '0.2rem' }}>
                  {selectedInquiry.subject || 'Outstation Cab Inquiry'}
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    letterSpacing: '0.5px'
                  }}
                >
                  Customer Message / Travel Notes
                </span>
                <div
                  style={{
                    fontSize: '0.92rem',
                    color: 'var(--text-main)',
                    marginTop: '0.35rem',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.6,
                    backgroundColor: '#FFFFFF',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  {selectedInquiry.message}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)'
                }}
              >
                <div>
                  <strong>Submitted:</strong>{' '}
                  {selectedInquiry.createdAt
                    ? new Date(selectedInquiry.createdAt).toLocaleString('en-IN')
                    : '—'}
                </div>
                <div>
                  <strong>Last Updated:</strong>{' '}
                  {selectedInquiry.updatedAt
                    ? new Date(selectedInquiry.updatedAt).toLocaleString('en-IN')
                    : '—'}
                </div>
              </div>
            </div>

            {/* Status Management Bar */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
                Change Inquiry Status:
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    selectedInquiry.status === 'new' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => handleStatusChange(selectedInquiry.id, 'new')}
                >
                  <RotateCcw size={13} /> Mark New
                </button>

                <button
                  type="button"
                  className={`btn btn-sm ${
                    selectedInquiry.status === 'contacted' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => handleStatusChange(selectedInquiry.id, 'contacted')}
                >
                  <Clock size={13} /> Mark Contacted
                </button>

                <button
                  type="button"
                  className={`btn btn-sm ${
                    selectedInquiry.status === 'resolved' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => handleStatusChange(selectedInquiry.id, 'resolved')}
                >
                  <CheckCheck size={13} /> Mark Resolved
                </button>

                <button
                  type="button"
                  className={`btn btn-sm ${
                    selectedInquiry.status === 'closed' ? 'btn-primary' : 'btn-outline'
                  }`}
                  onClick={() => handleStatusChange(selectedInquiry.id, 'closed')}
                >
                  <Archive size={13} /> Mark Closed
                </button>
              </div>
            </div>

            {/* Footer Actions */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-light)'
              }}
            >
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                onClick={() => handleDelete(selectedInquiry)}
              >
                <Trash2 size={14} /> Delete Inquiry
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedInquiry(null)}
              >
                Close Window
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

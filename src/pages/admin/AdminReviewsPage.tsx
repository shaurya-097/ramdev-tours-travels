import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Review } from '../../models/types';
import { Modal } from '../../components/common/Modal';
import {
  Star,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  MessageSquareQuote,
  Eye,
  Save,
  Filter,
  Check,
  X,
  MapPin,
  Car,
  AlertCircle
} from 'lucide-react';

export const AdminReviewsPage: React.FC = () => {
  const { reviews, saveReview, updateReviewStatus, deleteReview, addToast } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Add Testimonial Form Inputs
  const [customerName, setCustomerName] = useState('');
  const [city, setCity] = useState('Ahmedabad');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [tripRoute, setTripRoute] = useState('Ahmedabad to Udaipur Tour (3 Days)');
  const [vehicleUsed, setVehicleUsed] = useState('Toyota Innova Crysta');
  const [autoApprove, setAutoApprove] = useState(true);

  // Statistics calculation
  const totalReviews = reviews.length;
  const pendingCount = reviews.filter((r) => r.status === 'pending' || (r.status === undefined && !r.approved)).length;
  const approvedCount = reviews.filter((r) => r.status === 'approved' || r.approved).length;
  const rejectedCount = reviews.filter((r) => r.status === 'rejected').length;
  const averageRating =
    approvedCount > 0
      ? (
          reviews
            .filter((r) => r.status === 'approved' || r.approved)
            .reduce((sum, r) => sum + r.rating, 0) / approvedCount
        ).toFixed(1)
      : '5.0';

  // Filter and search
  const filteredReviews = reviews.filter((rev) => {
    const isApproved = rev.status === 'approved' || (rev.status === undefined && rev.approved);
    const isPending = rev.status === 'pending' || (rev.status === undefined && !rev.approved);
    const isRejected = rev.status === 'rejected';

    if (filterType === 'pending' && !isPending) return false;
    if (filterType === 'approved' && !isApproved) return false;
    if (filterType === 'rejected' && !isRejected) return false;

    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    return (
      rev.customerName.toLowerCase().includes(q) ||
      rev.comment.toLowerCase().includes(q) ||
      (rev.tripRoute && rev.tripRoute.toLowerCase().includes(q)) ||
      (rev.city && rev.city.toLowerCase().includes(q)) ||
      (rev.bookingReference && rev.bookingReference.toLowerCase().includes(q)) ||
      (rev.vehicleUsed && rev.vehicleUsed.toLowerCase().includes(q))
    );
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || customerName.trim().length < 2) {
      addToast('error', 'Customer name must be at least 2 characters.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 5) {
      addToast('error', 'Feedback comment must be at least 5 characters.');
      return;
    }

    setIsSaving(true);
    try {
      const newRev: Review = {
        id: 'rev-' + Date.now(),
        customerName: customerName.trim(),
        city: city.trim() || 'Ahmedabad, Gujarat',
        rating: Number(rating),
        comment: comment.trim(),
        tripRoute: tripRoute.trim() || 'Intercity Ride',
        vehicleUsed: vehicleUsed.trim() || 'Sanitized Fleet Cab',
        date: new Date().toISOString().split('T')[0],
        approved: autoApprove,
        status: autoApprove ? 'approved' : 'pending'
      };

      const res = await saveReview(newRev);
      if (res.success) {
        setIsAddModalOpen(false);
        setCustomerName('');
        setComment('');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (rev: Review, newStatus: 'pending' | 'approved' | 'rejected') => {
    await updateReviewStatus(rev.id, newStatus);
  };

  const handleDelete = async (review: Review) => {
    if (window.confirm(`Are you sure you want to permanently delete the review from "${review.customerName}"?`)) {
      await deleteReview(review.id);
      if (selectedReview?.id === review.id) {
        setSelectedReview(null);
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Customer Reviews & Feedback Moderation
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Moderate ratings, publish verified passenger testimonials, and protect public trust.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="btn btn-primary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <Plus size={16} /> Add Testimonial
        </button>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="admin-card" style={{ padding: '1rem 1.25rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL REVIEWS</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '0.25rem' }}>
            {totalReviews}
          </div>
        </div>

        <div className="admin-card" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #F59E0B' }}>
          <span style={{ fontSize: '0.78rem', color: '#D97706', fontWeight: 700 }}>PENDING MODERATION</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#D97706', marginTop: '0.25rem' }}>
            {pendingCount}
          </div>
        </div>

        <div className="admin-card" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #10B981' }}>
          <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 700 }}>APPROVED & LIVE</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#059669', marginTop: '0.25rem' }}>
            {approvedCount}
          </div>
        </div>

        <div className="admin-card" style={{ padding: '1rem 1.25rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>AVERAGE RATING</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Star size={20} fill="var(--primary)" color="var(--primary)" /> {averageRating} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 5.0</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', minWidth: '280px', flex: '1' }}>
            <Search size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '11px' }} />
            <input
              type="text"
              placeholder="Search by customer name, booking reference, route, or comment text..."
              className="form-control"
              style={{ paddingLeft: '2.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {[
              { key: 'all', label: 'All Reviews', count: totalReviews },
              { key: 'pending', label: 'Pending', count: pendingCount },
              { key: 'approved', label: 'Approved', count: approvedCount },
              { key: 'rejected', label: 'Rejected', count: rejectedCount }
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

      {/* Reviews Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {filteredReviews.length === 0 ? (
          <div className="admin-card text-center" style={{ gridColumn: '1 / -1', padding: '3.5rem 1rem' }}>
            <MessageSquareQuote size={40} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
            <p style={{ color: 'var(--text-muted)', margin: 0, fontWeight: 600 }}>
              No reviews match the selected filter criteria.
            </p>
          </div>
        ) : (
          filteredReviews.map((rev) => {
            const isApproved = rev.status === 'approved' || (rev.status === undefined && rev.approved);
            const isPending = rev.status === 'pending' || (rev.status === undefined && !rev.approved);
            const isRejected = rev.status === 'rejected';

            const statusBorderColor = isApproved ? 'var(--success)' : isPending ? '#F59E0B' : 'var(--danger)';

            return (
              <div
                key={rev.id}
                className="admin-card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderLeft: `4px solid ${statusBorderColor}`
                }}
              >
                <div>
                  {/* Top Bar: Customer & Rating */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.02rem', color: 'var(--secondary)', margin: 0 }}>
                        {rev.customerName}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {rev.city || 'Gujarat'} • {rev.date}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <div style={{ display: 'flex', gap: '2px' }}>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            fill={i < rev.rating ? '#F59E0B' : '#E2E8F0'}
                            color={i < rev.rating ? '#F59E0B' : '#E2E8F0'}
                          />
                        ))}
                      </div>
                      <span
                        className={`badge ${
                          isApproved ? 'badge-success' : isPending ? 'badge-warning' : 'badge-danger'
                        }`}
                        style={{ fontSize: '0.68rem', padding: '0.15rem 0.4rem' }}
                      >
                        {isApproved ? '● APPROVED' : isPending ? '⏳ PENDING' : '✕ REJECTED'}
                      </span>
                    </div>
                  </div>

                  {/* Comment Text */}
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: 1.5, marginBottom: '0.85rem' }}>
                    "{rev.comment}"
                  </p>

                  {/* Trip Details Tag */}
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-main)', padding: '0.45rem 0.65rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.5rem' }}>
                    <strong>Route:</strong> {rev.tripRoute || 'Intercity Travel'}
                    {rev.bookingReference && (
                      <span style={{ marginLeft: '0.5rem', color: 'var(--primary)', fontWeight: 600 }}>
                        (Ref: #{rev.bookingReference})
                      </span>
                    )}
                  </div>
                </div>

                {/* Moderation Controls Footer */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '0.75rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-light)',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {!isApproved && (
                      <button
                        onClick={() => handleStatusChange(rev, 'approved')}
                        className="btn btn-sm"
                        style={{ backgroundColor: '#10B981', color: '#FFFFFF', padding: '0.2rem 0.55rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                        title="Approve and publish to website"
                      >
                        <Check size={13} /> Approve
                      </button>
                    )}

                    {!isRejected && (
                      <button
                        onClick={() => handleStatusChange(rev, 'rejected')}
                        className="btn btn-outline btn-sm"
                        style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.4)', padding: '0.2rem 0.55rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                        title="Reject and hide from website"
                      >
                        <X size={13} /> Reject
                      </button>
                    )}

                    {isApproved && (
                      <button
                        onClick={() => handleStatusChange(rev, 'pending')}
                        className="btn btn-outline btn-sm"
                        style={{ color: '#D97706', borderColor: 'rgba(217, 119, 6, 0.4)', padding: '0.2rem 0.55rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                        title="Revert to pending moderation"
                      >
                        <Clock size={13} /> Set Pending
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      onClick={() => setSelectedReview(rev)}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '0.2rem 0.45rem' }}
                      title="Inspect Review Details"
                    >
                      <Eye size={14} />
                    </button>

                    <button
                      onClick={() => handleDelete(rev)}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '0.2rem 0.45rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                      title="Permanently Delete Review"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Review Details Modal */}
      <Modal
        isOpen={Boolean(selectedReview)}
        onClose={() => setSelectedReview(null)}
        title={selectedReview ? `Review from ${selectedReview.customerName}` : 'Review Details'}
        maxWidth="600px"
      >
        {selectedReview && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    fill={i < selectedReview.rating ? '#F59E0B' : '#E2E8F0'}
                    color={i < selectedReview.rating ? '#F59E0B' : '#E2E8F0'}
                  />
                ))}
              </div>
              <span className={`badge ${selectedReview.status === 'approved' || selectedReview.approved ? 'badge-success' : selectedReview.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                {selectedReview.status === 'approved' || selectedReview.approved ? 'Approved & Live' : selectedReview.status === 'rejected' ? 'Rejected' : 'Pending Moderation'}
              </span>
            </div>

            <div style={{ backgroundColor: 'var(--bg-main)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border-light)' }}>
              <p style={{ fontSize: '0.95rem', color: 'var(--secondary)', fontStyle: 'italic', lineHeight: 1.6, margin: 0 }}>
                "{selectedReview.comment}"
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>CUSTOMER / PASSENGER:</span>
                <div style={{ fontWeight: 600, color: 'var(--secondary)', marginTop: 2 }}>{selectedReview.customerName}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>CITY / REGION:</span>
                <div style={{ fontWeight: 600, color: 'var(--secondary)', marginTop: 2 }}>{selectedReview.city || 'Gujarat'}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>TRIP ROUTE:</span>
                <div style={{ fontWeight: 600, color: 'var(--secondary)', marginTop: 2 }}>{selectedReview.tripRoute || 'Intercity Travel'}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>LINKED BOOKING REF:</span>
                <div style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 2 }}>
                  {selectedReview.bookingReference ? `#${selectedReview.bookingReference}` : 'General Testimonial'}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>DATE SUBMITTED:</span>
                <div style={{ color: 'var(--text-main)', marginTop: 2 }}>{selectedReview.date || selectedReview.createdAt?.split('T')[0]}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>ASSIGNED VEHICLE:</span>
                <div style={{ color: 'var(--text-main)', marginTop: 2 }}>{selectedReview.vehicleUsed || 'Toyota Innova'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
              <button
                type="button"
                onClick={() => handleDelete(selectedReview)}
                className="btn btn-outline"
                style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.4)' }}
              >
                <Trash2 size={16} /> Delete Review
              </button>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(selectedReview, 'rejected');
                    setSelectedReview(null);
                  }}
                  className="btn btn-outline"
                >
                  <X size={16} /> Reject
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(selectedReview, 'approved');
                    setSelectedReview(null);
                  }}
                  className="btn btn-primary"
                >
                  <Check size={16} /> Approve & Publish
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Review Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Customer Testimonial"
        maxWidth="600px"
      >
        <form onSubmit={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Customer Name <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ramesh Patel"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">City / Location</label>
              <input
                type="text"
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ahmedabad / Vadodara"
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Rating (1 to 5 Stars)</label>
              <select
                className="form-control"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                <option value={5}>⭐⭐⭐⭐⭐ 5 Stars (Excellent)</option>
                <option value={4}>⭐⭐⭐⭐ 4 Stars (Very Good)</option>
                <option value={3}>⭐⭐⭐ 3 Stars (Good)</option>
                <option value={2}>⭐⭐ 2 Stars (Average)</option>
                <option value={1}>⭐ 1 Star (Poor)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Vehicle Model</label>
              <input
                type="text"
                className="form-control"
                value={vehicleUsed}
                onChange={(e) => setVehicleUsed(e.target.value)}
                placeholder="e.g. Toyota Innova Crysta"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Trip Route / Tour Description</label>
            <input
              type="text"
              className="form-control"
              value={tripRoute}
              onChange={(e) => setTripRoute(e.target.value)}
              placeholder="e.g. Ahmedabad to Somnath - Dwarka Darshan (4 Days)"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Customer Feedback / Written Review <span className="required">*</span>
            </label>
            <textarea
              className="form-control"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write customer feedback about chauffeur punctuality, cabin cleanliness, and journey comfort..."
              required
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 0 }}>
            <input
              type="checkbox"
              id="autoApproveCheck"
              checked={autoApprove}
              onChange={(e) => setAutoApprove(e.target.checked)}
              style={{ width: '16px', height: '16px' }}
            />
            <label htmlFor="autoApproveCheck" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)', cursor: 'pointer', margin: 0 }}>
              Publish immediately to website (Approved)
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="btn btn-primary">
              <Save size={16} /> {isSaving ? 'Saving...' : 'Publish Testimonial'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

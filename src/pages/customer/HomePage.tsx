import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { HeroSearchWidget } from '../../components/common/HeroSearchWidget';
import { CarCard } from '../../components/common/CarCard';
import { TestimonialCard } from '../../components/common/TestimonialCard';
import { POPULAR_ROUTES } from '../../services/fareCalculator';
import { Modal } from '../../components/common/Modal';
import {
  ShieldCheck,
  Award,
  Clock,
  Car,
  PhoneCall,
  MessageSquare,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ChevronRight,
  Star,
  Edit3,
  Send,
  CheckCircle
} from 'lucide-react';
import { generateDirectWhatsAppInquiryLink } from '../../services/whatsappService';

export const HomePage: React.FC = () => {
  const { cars, reviews, settings, submitCustomerReview } = useData();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Customer Review Modal State
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [revCustomerName, setRevCustomerName] = useState('');
  const [revPhone, setRevPhone] = useState('');
  const [revBookingRef, setRevBookingRef] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmittedSuccess, setReviewSubmittedSuccess] = useState(false);

  const activeCars = cars.filter((c) => c.status !== 'inactive' && c.isActive !== false);
  const filteredCars = selectedCategory === 'All'
    ? activeCars
    : activeCars.filter((c) => c.category === selectedCategory);

  const approvedReviews = reviews.filter((r) => r.status === 'approved' || (r.status === undefined && r.approved));

  const avgRating = approvedReviews.length > 0
    ? (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1)
    : null;

  const handleRouteClick = (route: typeof POPULAR_ROUTES[0]) => {
    navigate(`/fare-calculator?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}&dist=${route.distance}`);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReview(true);
    try {
      const res = await submitCustomerReview({
        customerName: revCustomerName,
        phone: revPhone || undefined,
        bookingReference: revBookingRef || undefined,
        rating: revRating,
        comment: revComment
      });

      if (res.success) {
        setReviewSubmittedSuccess(true);
        setTimeout(() => {
          setIsReviewModalOpen(false);
          setReviewSubmittedSuccess(false);
          setRevCustomerName('');
          setRevPhone('');
          setRevBookingRef('');
          setRevComment('');
          setRevRating(5);
        }, 2500);
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-badge">
                <Sparkles size={14} /> Gujarat's Trusted Car Rental & Tour Service
              </div>
              <h1 className="hero-title">
                Reliable <span>Outstation Cabs</span> & Local Car Rentals
              </h1>
              <p className="hero-description">
                Experience seamless travel with clean, sanitized Hatchbacks, Sedans, and Luxury SUVs. Transparent per-km rates, verified polite drivers, and 24x7 doorstep service.
              </p>

              <div className="hero-features">
                <div className="hero-feature-item">
                  <div className="hero-feature-icon">
                    <ShieldCheck size={16} />
                  </div>
                  <span>100% Sanitized Fleet</span>
                </div>
                <div className="hero-feature-item">
                  <div className="hero-feature-icon">
                    <Award size={16} />
                  </div>
                  <span>Zero Hidden Charges</span>
                </div>
                <div className="hero-feature-item">
                  <div className="hero-feature-icon">
                    <Clock size={16} />
                  </div>
                  <span>On-Time Doorstep Pickup</span>
                </div>
              </div>
            </div>

            <div className="hero-widget-wrap">
              <HeroSearchWidget />
            </div>
          </div>
        </div>
      </section>

      {/* Fleet Showcase */}
      <section className="section" id="fleet">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">OUR FLEET</span>
            <h2 className="section-title">Explore Our Premium Vehicles</h2>
            <p className="section-subtitle">
              Choose from well-maintained, comfortable cars suited for business trips, family getaways, and group pilgrimage circuits.
            </p>

            <div
              style={{
                display: 'inline-flex',
                background: 'var(--bg-main)',
                padding: '0.35rem',
                borderRadius: 'var(--radius-full)',
                marginTop: '1.5rem',
                border: '1px solid var(--border-light)',
                gap: '0.25rem'
              }}
            >
              {['All', 'Hatchback', 'Sedan', 'SUV'].map((cat) => (
                <button
                  key={cat}
                  className={`widget-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                  style={{ borderRadius: 'var(--radius-full)', padding: '0.45rem 1.25rem' }}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat === 'All' ? 'All Cars' : `${cat}s`}
                </button>
              ))}
            </div>
          </div>

          <div className="cars-grid">
            {filteredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/cars" className="btn btn-outline btn-lg">
              <span>View All Fleet Specifications</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="section section-light">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">POPULAR INTERCITY ROUTES</span>
            <h2 className="section-title">Frequent One-Way & Round Trips</h2>
            <p className="section-subtitle">
              Click any route to instantly calculate your estimated cab fare and check vehicle availability.
            </p>
          </div>

          <div className="routes-grid">
            {POPULAR_ROUTES.map((route, idx) => (
              <div
                key={idx}
                className="route-card"
                onClick={() => handleRouteClick(route)}
                title={`Calculate fare from ${route.from} to ${route.to}`}
              >
                <div className="route-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: 2 }}>
                    <span className="badge badge-new" style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                      {route.tag}
                    </span>
                  </div>
                  <span className="route-name">{route.from} ➔ {route.to}</span>
                  <span className="route-distance">Approx. {route.distance} km • One-way or Round Trip</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--primary)' }}>
                  <ChevronRight size={20} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">WHY RAMDEV TRAVELS</span>
            <h2 className="section-title">The RAMDEV Quality Guarantee</h2>
            <p className="section-subtitle">
              We focus on passenger safety, driver courtesy, and fair transparent pricing for every trip.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <ShieldCheck size={28} />
              </div>
              <h3 className="feature-title">Verified Drivers</h3>
              <p className="feature-desc">
                Background-checked, experienced highway drivers with polite manners and extensive route knowledge.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Car size={28} />
              </div>
              <h3 className="feature-title">Clean & Sanitized Fleet</h3>
              <p className="feature-desc">
                Every vehicle undergoes routine maintenance, vacuum cleaning, and AC performance checks before departure.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <TrendingUp size={28} />
              </div>
              <h3 className="feature-title">Transparent Per-KM Rates</h3>
              <p className="feature-desc">
                No surge pricing or hidden costs. Pay strictly as per your vehicle category and actual distance traveled.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Clock size={28} />
              </div>
              <h3 className="feature-title">24x7 Trip Support</h3>
              <p className="feature-desc">
                Our support desk is operational round the clock to assist you with instant bookings, changes, and roadside help.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="section section-light">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <span className="section-tag">TESTIMONIALS</span>
              <h2 className="section-title" style={{ marginBottom: '0.4rem' }}>What Our Travelers Say</h2>
              <p className="section-subtitle" style={{ margin: 0 }}>
                Real feedback from families, corporate travelers, and tourists who ride with RAMDEV Travels.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              {avgRating !== null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#FFFFFF', padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-light)', fontSize: '0.88rem', fontWeight: 700, color: 'var(--secondary)' }}>
                  <Star size={16} fill="#F59E0B" color="#F59E0B" /> {avgRating} / 5.0
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.78rem' }}>({approvedReviews.length} Verified Reviews)</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsReviewModalOpen(true)}
                className="btn btn-outline btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Edit3 size={15} /> Share Your Feedback
              </button>
            </div>
          </div>

          <div className="testimonials-grid">
            {approvedReviews.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                <Star size={36} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
                <p style={{ margin: 0, fontWeight: 600 }}>No traveler reviews published yet. Be the first to share your experience!</p>
              </div>
            ) : (
              approvedReviews.map((rev) => (
                <TestimonialCard key={rev.id} review={rev} />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Customer Review Submission Modal */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title="Share Your Travel Experience"
        maxWidth="550px"
      >
        {reviewSubmittedSuccess ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <CheckCircle size={48} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
              Thank You for Your Feedback!
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
              Your review has been submitted for moderation and will appear on our website once approved by our team.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitReview}>
            <div style={{ marginBottom: '1.25rem', textAlign: 'center' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)', marginBottom: '0.5rem' }}>
                Your Rating <span className="required">*</span>
              </label>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRevRating(starVal)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px',
                      transition: 'transform 0.15s'
                    }}
                    title={`${starVal} Star${starVal > 1 ? 's' : ''}`}
                  >
                    <Star
                      size={28}
                      fill={starVal <= revRating ? '#F59E0B' : '#E2E8F0'}
                      color={starVal <= revRating ? '#F59E0B' : '#CBD5E1'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  Your Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={revCustomerName}
                  onChange={(e) => setRevCustomerName(e.target.value)}
                  placeholder="e.g. Priyesh Shah"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Mobile Number (Optional)</label>
                <input
                  type="tel"
                  maxLength={10}
                  className="form-control"
                  value={revPhone}
                  onChange={(e) => setRevPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Booking Reference (Optional):</label>
              <input
                type="text"
                className="form-control"
                value={revBookingRef}
                onChange={(e) => setRevBookingRef(e.target.value)}
                placeholder="e.g. RAM-2026-123456"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Your Review / Travel Experience <span className="required">*</span>
              </label>
              <textarea
                className="form-control"
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience about driver courtesy, vehicle cleanliness, route comfort..."
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
              <button type="button" className="btn btn-outline" onClick={() => setIsReviewModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={isSubmittingReview} className="btn btn-primary">
                <Send size={16} /> {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* CTA */}
      <section
        style={{
          background: 'linear-gradient(135deg, var(--secondary) 0%, #1E293B 100%)',
          color: '#FFFFFF',
          padding: '4.5rem 0',
          textAlign: 'center'
        }}
      >
        <div className="container" style={{ maxWidth: 780 }}>
          <span className="hero-badge" style={{ marginBottom: '1rem' }}>
            <Sparkles size={14} /> Ready To Hit The Road?
          </span>
          <h2 style={{ fontSize: '2.5rem', color: '#FFFFFF', marginBottom: '1rem' }}>
            Book Your Comfortable Intercity Cab Today
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', marginBottom: '2rem' }}>
            Have customized itinerary requirements, multiple stops, or need a wedding luxury convoy? Get an instant quote via WhatsApp or phone.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <Link to="/booking" className="btn btn-primary btn-lg">
              <Car size={18} /> Book Online Now
            </Link>
            <a
              href={generateDirectWhatsAppInquiryLink(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-lg"
            >
              <MessageSquare size={18} /> Instant WhatsApp Quote
            </a>
            <a href={`tel:${settings.phonePrimary}`} className="btn btn-outline btn-lg" style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'transparent' }}>
              <PhoneCall size={18} /> Call {settings.phonePrimary}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

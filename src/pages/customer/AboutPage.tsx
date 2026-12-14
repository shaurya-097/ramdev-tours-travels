import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import {
  ShieldCheck,
  Award,
  Clock,
  Car,
  Users,
  MapPin,
  HeartHandshake,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  ArrowRight
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { settings, cars } = useData();

  const values = [
    {
      icon: <ShieldCheck size={28} color="var(--primary)" />,
      title: 'Passenger Safety First',
      desc: 'All vehicles undergo daily mechanical checkups. Our chauffeurs are background-verified with clean highway driving track records.'
    },
    {
      icon: <Award size={28} color="var(--primary)" />,
      title: '100% Transparent Billing',
      desc: 'No hidden surge pricing or surprise midnight charges. Transparent per-km rates with zero ambiguity.'
    },
    {
      icon: <Clock size={28} color="var(--primary)" />,
      title: 'On-Time Guaranteed Arrival',
      desc: 'We value your schedule. Our drivers arrive at your doorstep 15 minutes before scheduled departure.'
    },
    {
      icon: <Sparkles size={28} color="var(--primary)" />,
      title: 'Immaculate Fleet Hygiene',
      desc: 'Every car is thoroughly washed, vacuumed, and sanitized with functional chilled AC before each assignment.'
    }
  ];

  const destinations = [
    { name: 'Somnath & Dwarka', category: 'Pilgrimage Circuit', desc: 'Holy Jyotirlinga darshan tours with comfortable multi-day halts.' },
    { name: 'Statue of Unity (Kevadia)', category: 'Day & Overnight Tour', desc: 'Scenic express highway drive from Ahmedabad & Vadodara.' },
    { name: 'Udaipur & Mount Abu', category: 'Hill Station & Heritage', desc: 'Smooth highway trips with hill-climbing expert drivers.' },
    { name: 'Gir National Park & Diu', category: 'Wildlife & Beach Tour', desc: 'Comfortable SUV rentals for family wildlife safaris.' },
    { name: 'Rann of Kutch & Bhuj', category: 'Cultural Festival Tour', desc: 'White Desert winter packages with verified drivers.' },
    { name: 'Ahmedabad Airport Drops', category: '24x7 Airport Transfers', desc: 'Punctual midnight & early morning airport transfers.' }
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-pattern" style={{ padding: '4rem 0 3.5rem', backgroundColor: 'var(--secondary)' }}>
        <div className="container text-center">
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
            About RAMDEV Tours & Travels
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '2.75rem', marginBottom: '1rem', fontWeight: 800 }}>
            Reliable Travel Partner for Gujarat & Beyond
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '1.15rem', maxWidth: '680px', margin: '0 auto' }}>
            Providing premium cab rentals, intercity outstation rides, pilgrimage packages, and corporate taxi services with a commitment to safety, comfort, and transparent pricing.
          </p>
        </div>
      </section>

      {/* Story & Heritage Section */}
      <section className="section-padding">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '3rem', alignItems: 'center' }} className="about-grid">
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
                Our Heritage & Mission
              </span>
              <h2 style={{ fontSize: '2.2rem', color: 'var(--secondary)', marginBottom: '1.25rem' }}>
                Driven by Trust, Punctuality & Passenger Comfort
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', lineHeight: 1.7, marginBottom: '1rem' }}>
                {settings.aboutStory ||
                  'Founded with a simple yet steadfast commitment: to offer seamless, transparent, and trustworthy travel experiences across Western India. Over the years, RAMDEV Tours & Travels has evolved from a single-car service into a respected fleet operator trusted by families, corporate executives, and tourists alike.'}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                Whether you need a quick airport transfer in Ahmedabad, a corporate sedan for business in Vadodara or Surat, or a spacious luxury SUV for a multi-day family pilgrimage to Somnath and Dwarka, we take pride in delivering spotless vehicles, verified polite chauffeurs, and 100% upfront pricing.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <CheckCircle2 size={18} color="var(--primary)" />
                  <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>24/7 Roadside Support</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <CheckCircle2 size={18} color="var(--primary)" />
                  <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>No Cancellation Fees</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <CheckCircle2 size={18} color="var(--primary)" />
                  <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>Courteous Chauffeurs</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <CheckCircle2 size={18} color="var(--primary)" />
                  <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>Sanitized Vehicles</span>
                </div>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div
                style={{
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-xl)',
                  border: '4px solid #FFFFFF'
                }}
              >
                <img
                  src="/images/hero-banner.jpg"
                  alt="RAMDEV Tours Fleet on Highway"
                  style={{ width: '100%', height: '380px', objectFit: 'cover' }}
                />
              </div>

              {/* Floating Stat Card */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '-20px',
                  left: '20px',
                  backgroundColor: '#FFFFFF',
                  padding: '1.25rem 1.5rem',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(217, 119, 6, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)'
                  }}
                >
                  <Award size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)' }}>10+ Years</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Excellence in Tour Travel</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="section-padding bg-main">
        <div className="container">
          <div className="text-center" style={{ maxWidth: '650px', margin: '0 auto 3rem' }}>
            <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
              Why Customers Choose Us
            </span>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--secondary)' }}>
              Built on Uncompromising Standards
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', marginTop: '0.5rem' }}>
              We don't just rent cars; we curate safe, punctual, and comfortable journey experiences.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {values.map((v, i) => (
              <div key={i} className="card feature-card" style={{ padding: '2rem 1.5rem' }}>
                <div style={{ marginBottom: '1.25rem' }}>{v.icon}</div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '0.75rem' }}>
                  {v.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tour Destinations Coverage */}
      <section className="section-padding">
        <div className="container">
          <div className="text-center" style={{ maxWidth: '650px', margin: '0 auto 3rem' }}>
            <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
              Popular Tour Circuits
            </span>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--secondary)' }}>
              Key Routes & Destinations We Specialize In
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', marginTop: '0.5rem' }}>
              Daily fixed & customized outstation tours across Gujarat, Rajasthan, and Maharashtra.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {destinations.map((d, i) => (
              <div
                key={i}
                className="card"
                style={{
                  padding: '1.5rem',
                  border: '1px solid var(--border-light)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontSize: '1.15rem', color: 'var(--secondary)' }}>{d.name}</h4>
                  <span className="badge badge-outline" style={{ fontSize: '0.75rem' }}>{d.category}</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                  {d.desc}
                </p>
                <Link
                  to={`/booking?drop=${encodeURIComponent(d.name.split('&')[0].trim())}`}
                  style={{
                    color: 'var(--primary)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  Book Cab for this Route <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-pattern" style={{ padding: '3.5rem 0', backgroundColor: 'var(--secondary)' }}>
        <div className="container text-center">
          <h2 style={{ color: '#FFFFFF', fontSize: '2.2rem', marginBottom: '1rem' }}>
            Ready to Plan Your Next Journey?
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '550px', margin: '0 auto 1.75rem' }}>
            Get an instant transparent fare estimate or speak with our friendly reservation manager directly.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/fare-calculator" className="btn btn-primary btn-lg">
              Calculate Instant Fare
            </Link>
            <a href={`tel:${settings.phonePrimary}`} className="btn btn-outline-white btn-lg">
              <PhoneCall size={18} /> Call {settings.phonePrimary}
            </a>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .about-grid {
            grid-templateColumns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

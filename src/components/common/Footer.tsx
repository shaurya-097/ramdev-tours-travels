import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import {
  Car,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings } = useData();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ color: '#FFFFFF', marginBottom: '1.25rem' }}>
              <div className="brand-logo-icon">
                <Car size={24} />
              </div>
              <div className="brand-text">
                <span className="brand-title" style={{ color: '#FFFFFF' }}>RAMDEV</span>
                <span className="brand-subtitle">Tours & Travels</span>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              {settings.tagline}. Dedicated to delivering safe, reliable, and comfortable outstation and local cab services with 100% transparent per-km billing.
            </p>
            <div style={{ display: 'flex', gap: '1rem', color: '#CBD5E1', fontSize: '0.825rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldCheck size={16} color="var(--primary)" /> 100% Verified Drivers
              </span>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/cars" className="footer-link">Our Car Fleet</Link></li>
              <li><Link to="/fare-calculator" className="footer-link">Fare Estimator</Link></li>
              <li><Link to="/booking" className="footer-link">Book a Taxi</Link></li>
              <li><Link to="/track-booking" className="footer-link">Track Booking</Link></li>
              <li><Link to="/about" className="footer-link">About Company</Link></li>
              <li><Link to="/faq" className="footer-link">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Vehicle Fleet</h4>
            <ul className="footer-links">
              <li><Link to="/cars" className="footer-link">Hatchback (Swift, WagonR)</Link></li>
              <li><Link to="/cars" className="footer-link">Sedan (Dzire, Verna, Etios)</Link></li>
              <li><Link to="/cars" className="footer-link">Luxury SUV (Innova Crysta)</Link></li>
              <li><Link to="/cars" className="footer-link">6-Seater MPV (Ertiga)</Link></li>
              <li><Link to="/fare-calculator" className="footer-link">Outstation One-Way Drops</Link></li>
              <li><Link to="/fare-calculator" className="footer-link">Intercity Round Trips</Link></li>
              <li><Link to="/fare-calculator" className="footer-link">Local Hourly Packages</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Contact & Support</h4>
            {(settings.phonePrimary || settings.phoneSecondary) && (
              <div className="footer-contact-item">
                <Phone size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  {settings.phonePrimary && (
                    <a href={`tel:${settings.phonePrimary}`} style={{ color: '#FFFFFF', fontWeight: 600 }}>
                      {settings.phonePrimary}
                    </a>
                  )}
                  {settings.phonePrimary && settings.phoneSecondary && <br />}
                  {settings.phoneSecondary && (
                    <a href={`tel:${settings.phoneSecondary}`} style={{ color: '#94A3B8' }}>
                      {settings.phoneSecondary}
                    </a>
                  )}
                </div>
              </div>
            )}
            {settings.email && (
              <div className="footer-contact-item">
                <Mail size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <a href={`mailto:${settings.email}`} style={{ color: '#CBD5E1' }}>
                  {settings.email}
                </a>
              </div>
            )}
            {settings.workingHours && (
              <div className="footer-contact-item">
                <Clock size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{settings.workingHours}</span>
              </div>
            )}
            {settings.address && (
              <div className="footer-contact-item">
                <MapPin size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{settings.address}</span>
              </div>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {currentYear} <strong>{settings.businessName}</strong>. All rights reserved.</p>
          <p style={{ fontSize: '0.785rem', color: '#64748B', maxWidth: 650, textAlign: 'center' }}>
            *Disclaimer: All calculated fares shown are estimated quotes. Final billing will account for toll taxes, state permits, and parking based on actual receipts.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/faq" style={{ color: '#94A3B8' }}>Terms</Link>
            <Link to="/contact" style={{ color: '#94A3B8' }}>Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

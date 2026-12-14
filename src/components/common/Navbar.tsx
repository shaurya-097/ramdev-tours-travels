import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import {
  Phone,
  MessageSquare,
  Car,
  Calendar,
  Menu,
  X,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { generateDirectWhatsAppInquiryLink } from '../../services/whatsappService';

export const Navbar: React.FC = () => {
  const { settings } = useData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <div className="top-bar">
        <div className="container">
          <div className="top-bar-inner">
            <div className="top-bar-left">
              <a href={`tel:${settings.phonePrimary}`} className="top-bar-link">
                <Phone size={13} color="var(--primary)" />
                <span>24x7 Helpline: <strong>{settings.phonePrimary}</strong></span>
              </a>
              <span style={{ opacity: 0.3 }}>|</span>
              <a
                href={generateDirectWhatsAppInquiryLink(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="top-bar-link"
              >
                <MessageSquare size={13} color="var(--whatsapp)" />
                <span>WhatsApp Booking Support</span>
              </a>
            </div>
            <div className="top-bar-right">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldCheck size={14} color="var(--success)" /> Sanitized & GPS Verified Fleet
              </span>
              <span style={{ opacity: 0.3 }}>|</span>
              <Link to="/admin/dashboard" className="top-bar-link" style={{ opacity: 0.85 }}>
                <Lock size={12} /> Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container">
          <nav className="navbar">
            <Link to="/" className="brand-logo" onClick={closeMobileMenu}>
              <div className="brand-logo-icon">
                <Car size={24} />
              </div>
              <div className="brand-text">
                <span className="brand-title">RAMDEV</span>
                <span className="brand-subtitle">Tours & Travels</span>
              </div>
            </Link>

            <ul className="nav-links">
              <li>
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/cars" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Our Fleet
                </NavLink>
              </li>
              <li>
                <NavLink to="/fare-calculator" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Fare Calculator
                </NavLink>
              </li>
              <li>
                <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Book a Car
                </NavLink>
              </li>
              <li>
                <NavLink to="/track-booking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Track Booking
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  About Us
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Contact
                </NavLink>
              </li>
              <li>
                <NavLink to="/faq" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  FAQ
                </NavLink>
              </li>
            </ul>

            <div className="nav-cta">
              <a
                href={generateDirectWhatsAppInquiryLink(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageSquare size={16} />
                <span>WhatsApp Us</span>
              </a>
              <Link to="/booking" className="btn btn-primary btn-sm">
                <Calendar size={16} />
                <span>Book Now</span>
              </Link>
            </div>

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </nav>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-nav-drawer">
            <NavLink to="/" className="mobile-nav-link" onClick={closeMobileMenu} end>
              <span>Home</span>
            </NavLink>
            <NavLink to="/cars" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>Our Fleet (Hatchback / Sedan / SUV)</span>
            </NavLink>
            <NavLink to="/fare-calculator" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>Fare Calculator</span>
            </NavLink>
            <NavLink to="/booking" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>Book a Car</span>
            </NavLink>
            <NavLink to="/track-booking" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>Track Booking Status</span>
            </NavLink>
            <NavLink to="/about" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>About RAMDEV Travels</span>
            </NavLink>
            <NavLink to="/contact" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>Contact Us</span>
            </NavLink>
            <NavLink to="/faq" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>FAQ</span>
            </NavLink>
            <NavLink to="/admin/dashboard" className="mobile-nav-link" onClick={closeMobileMenu}>
              <span>Admin Management</span>
            </NavLink>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem' }}>
              <a
                href={generateDirectWhatsAppInquiryLink(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageSquare size={16} /> WhatsApp
              </a>
              <a href={`tel:${settings.phonePrimary}`} className="btn btn-secondary btn-sm">
                <Phone size={16} /> Call Now
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

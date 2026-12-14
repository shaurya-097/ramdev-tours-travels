import React from 'react';
import { useData } from '../../context/DataContext';
import { Phone, MessageSquare, Car } from 'lucide-react';
import { generateDirectWhatsAppInquiryLink } from '../../services/whatsappService';
import { Link } from 'react-router-dom';

export const QuickContactFloat: React.FC = () => {
  const { settings } = useData();
  const hasWhatsapp = Boolean((settings.whatsappNumber || settings.whatsapp || '').replace(/\D/g, ''));
  const phone = settings.phonePrimary || settings.phone || '';
  const whatsappUrl = generateDirectWhatsAppInquiryLink(
    settings.whatsappNumber || settings.whatsapp || '',
    settings.whatsappDefaultMessage || 'Hello RAMDEV Tours & Travels, I would like to book a cab / inquire about fares.'
  );

  return (
    <>
      {hasWhatsapp && (
        <div
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 800,
            display: 'none',
            flexDirection: 'column',
            gap: '0.75rem'
          }}
          className="desktop-floating-actions"
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--whatsapp)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(37, 211, 102, 0.4)',
              transition: 'var(--transition)'
            }}
            title="Chat on WhatsApp"
          >
            <MessageSquare size={28} />
          </a>
        </div>
      )}

      <div className="mobile-sticky-bar">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="btn btn-secondary btn-sm"
            style={{ flex: 1, padding: '0.65rem 0.5rem' }}
          >
            <Phone size={15} />
            <span>Call Now</span>
          </a>
        )}
        {hasWhatsapp && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
            style={{ flex: 1.2, padding: '0.65rem 0.5rem' }}
          >
            <MessageSquare size={15} />
            <span>WhatsApp Us</span>
          </a>
        )}
        <Link
          to="/booking"
          className="btn btn-primary btn-sm"
          style={{ flex: 1, padding: '0.65rem 0.5rem' }}
        >
          <Car size={15} />
          <span>Book Cab</span>
        </Link>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .desktop-floating-actions {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
};

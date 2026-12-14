import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Home, Calculator, PhoneCall } from 'lucide-react';
import { useData } from '../context/DataContext';

export const NotFoundPage: React.FC = () => {
  const { settings } = useData();

  return (
    <div
      style={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center'
      }}
    >
      <div className="card" style={{ maxWidth: '540px', padding: '3rem 2rem', boxShadow: 'var(--shadow-xl)' }}>
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: '50%',
            backgroundColor: 'rgba(217, 119, 6, 0.12)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem'
          }}
        >
          <Car size={36} />
        </div>

        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--secondary)', lineHeight: 1, margin: 0 }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', marginTop: '0.75rem', marginBottom: '0.5rem' }}>
          Page Not Found
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2rem' }}>
          The page you are looking for might have been moved or does not exist. Let's get you back on the road.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} /> Return Home
          </Link>
          <Link to="/fare-calculator" className="btn btn-outline">
            <Calculator size={16} /> Calculate Fare
          </Link>
        </div>

        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Need urgent booking assistance? Call <a href={`tel:${settings.phonePrimary}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>{settings.phonePrimary}</a>
        </div>
      </div>
    </div>
  );
};

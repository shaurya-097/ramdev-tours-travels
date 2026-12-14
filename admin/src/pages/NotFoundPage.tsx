import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, LayoutDashboard, LogIn } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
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
          <ShieldAlert size={36} />
        </div>

        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--secondary)', lineHeight: 1, margin: 0 }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', marginTop: '0.75rem', marginBottom: '0.5rem' }}>
          Admin Page Not Found
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2rem' }}>
          The requested administrative resource does not exist or may have been relocated.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/dashboard" className="btn btn-primary">
            <LayoutDashboard size={16} /> Admin Dashboard
          </Link>
          <Link to="/login" className="btn btn-outline">
            <LogIn size={16} /> Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
};

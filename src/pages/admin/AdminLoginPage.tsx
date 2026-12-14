import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import {
  Car,
  Lock,
  Mail,
  Shield,
  AlertCircle,
  Database
} from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, authError, clearAuthError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState(authError || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already authenticated and authorized, redirect to dashboard or return destination
  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/admin/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  // Sync authError from context
  useEffect(() => {
    if (authError) {
      setErrorMsg(authError);
    }
  }, [authError]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    clearAuthError();

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        const from = (location.state as any)?.from?.pathname || '/admin/dashboard';
        navigate(from, { replace: true });
      } else {
        setErrorMsg(result.error || 'Invalid credentials or unauthorized account.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during authentication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasSupabase = isSupabaseConfigured();

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0F172A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(217, 119, 6, 0.15) 0%, transparent 70%)'
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Brand Header */}
        <div className="text-center" style={{ marginBottom: '2rem' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '16px',
              backgroundColor: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              color: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(217, 119, 6, 0.4)'
            }}
          >
            <Car size={30} />
          </div>

          <h1 style={{ color: '#FFFFFF', fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
            RAMDEV TOURS & TRAVELS
          </h1>
          <p style={{ color: '#94A3B8', fontSize: '0.88rem', marginTop: '0.35rem' }}>
            Administrative Control Portal & Fleet Operations
          </p>

          {/* Real Supabase / Fallback Badge */}
          <div style={{ marginTop: '0.75rem' }}>
            {hasSupabase ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#34D399',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  border: '1px solid rgba(52, 211, 153, 0.3)'
                }}
              >
                <Database size={12} /> Supabase PostgreSQL Auth Active
              </span>
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(217, 119, 6, 0.15)',
                  color: '#FBBF24',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  border: '1px solid rgba(251, 191, 36, 0.3)'
                }}
              >
                <AlertCircle size={12} /> Supabase Configuration Required
              </span>
            )}
          </div>
        </div>

        {/* Login Card */}
        <div
          style={{
            backgroundColor: '#1E293B',
            borderRadius: 'var(--radius-xl)',
            padding: '2.25rem 2rem',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)'
          }}
        >
          <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', marginBottom: '1.5rem', paddingBottom: '0.75rem' }}>
            <div
              style={{
                color: 'var(--primary)',
                fontWeight: 700,
                fontSize: '0.95rem',
                display: 'inline-block',
                borderBottom: '2px solid var(--primary)',
                paddingBottom: '0.5rem'
              }}
            >
              Authorized Administrator Sign In
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem 1rem',
                color: '#F87171',
                fontSize: '0.85rem',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleAuth}>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ color: '#CBD5E1', fontSize: '0.85rem' }}>
                Admin Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type="email"
                  className="form-control"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    paddingLeft: '2.5rem',
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    color: '#FFFFFF'
                  }}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ color: '#CBD5E1', fontSize: '0.85rem' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    paddingLeft: '2.5rem',
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    color: '#FFFFFF'
                  }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '0.85rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                justifyContent: 'center'
              }}
            >
              {isSubmitting ? (
                'Authenticating...'
              ) : (
                <>
                  <Shield size={16} /> Sign In to Admin Panel
                </>
              )}
            </button>
          </form>


        </div>

        {/* Back Link */}
        <div className="text-center" style={{ marginTop: '1.5rem' }}>
          <Link
            to="/"
            style={{
              color: '#94A3B8',
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            ← Back to Customer Website
          </Link>
        </div>
      </div>
    </div>
  );
};

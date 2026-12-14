import React, { useState, useEffect } from 'react';
import {
  isSupabaseConfigured,
  getActiveSupabaseCredentials,
  setCustomSupabaseCredentials,
  testSupabaseConnection
} from '../../lib/supabase';
import { Database, CheckCircle2, AlertTriangle, Key, ExternalLink, RefreshCw, Copy, Check } from 'lucide-react';

export const SupabaseStatusCard: React.FC = () => {
  const [configured, setConfigured] = useState(isSupabaseConfigured());
  const [credentials, setCredentials] = useState(getActiveSupabaseCredentials());
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [inputUrl, setInputUrl] = useState(credentials.url);
  const [inputKey, setInputKey] = useState(credentials.key);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ connected: boolean; error?: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (configured) {
      testSupabaseConnection().then(setTestResult);
    }
  }, [configured]);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setCustomSupabaseCredentials(inputUrl, inputKey);
    const result = await testSupabaseConnection();
    setTestResult(result);
    setConfigured(isSupabaseConfigured());
    setCredentials(getActiveSupabaseCredentials());
    setIsTesting(false);
    if (result.connected) {
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  const handleCopySqlNotice = () => {
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div
      style={{
        background: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-light)',
        padding: '1.25rem 1.5rem',
        marginBottom: '1.5rem',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 'var(--radius-md)',
            backgroundColor: configured && testResult?.connected ? '#DCFCE7' : '#FEF3C7',
            color: configured && testResult?.connected ? '#16A34A' : '#D97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Database size={22} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h4 style={{ fontSize: '0.95rem', color: 'var(--secondary)' }}>
              Supabase PostgreSQL Database
            </h4>
            <span
              className={`badge ${
                configured && testResult?.connected ? 'badge-confirmed' : 'badge-contacted'
              }`}
            >
              {configured && testResult?.connected ? '● Connected & Realtime Active' : '● Setup Required / Local Mode'}
            </span>
          </div>
          <p style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            {configured && testResult?.connected
              ? `Connected to ${credentials.url}`
              : 'Add your Supabase project credentials in .env or configure live database below.'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          className="btn btn-outline btn-sm"
          onClick={() => setShowConfigModal(!showConfigModal)}
        >
          <Key size={14} /> {configured ? 'Manage Supabase Keys' : 'Connect Supabase'}
        </button>
      </div>

      {/* Expanded Quick Connection Form */}
      {showConfigModal && (
        <div
          style={{
            width: '100%',
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-light)',
            backgroundColor: 'var(--bg-main)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)'
          }}
        >
          <form onSubmit={handleSaveCredentials}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>
                  Supabase Project URL (VITE_SUPABASE_URL)
                </label>
                <input
                  type="url"
                  className="form-control"
                  style={{ fontSize: '0.85rem' }}
                  placeholder="https://xyz.supabase.co"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>
                  Supabase Anon Key (VITE_SUPABASE_ANON_KEY)
                </label>
                <input
                  type="password"
                  className="form-control"
                  style={{ fontSize: '0.85rem' }}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  required
                />
              </div>
            </div>

            {testResult && !testResult.connected && (
              <div
                style={{
                  padding: '0.65rem 0.85rem',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--danger)',
                  fontSize: '0.8rem',
                  marginBottom: '1rem'
                }}
              >
                Connection notice: {testResult.error}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                Database schema available at <code>supabase/schema.sql</code>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setCustomSupabaseCredentials('', '');
                    window.location.reload();
                  }}
                >
                  Clear Custom Keys
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isTesting}>
                  <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
                  <span>{isTesting ? 'Testing Connection...' : 'Save & Test Connection'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

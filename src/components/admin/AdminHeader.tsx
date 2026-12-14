import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Menu, RefreshCw, Bell } from 'lucide-react';

interface AdminHeaderProps {
  title: string;
  onToggleSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ title, onToggleSidebar }) => {
  const { user, isSupabaseAuth } = useAuth();
  const { refreshData, bookings, addToast } = useData();

  const handleRefresh = async () => {
    await refreshData();
    addToast('info', 'Data refreshed from database.');
  };

  const pendingCount = bookings.filter((b) => b.bookingStatus === 'New' || b.bookingStatus === 'Pending').length;

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button className="sidebar-toggle-btn" onClick={onToggleSidebar} aria-label="Toggle Menu">
          <Menu size={20} />
        </button>
        <h1 style={{ fontSize: '1.25rem', color: 'var(--secondary)', fontWeight: 700 }}>
          {title}
        </h1>
      </div>

      <div className="admin-header-right">
        <button
          onClick={handleRefresh}
          className="btn btn-outline btn-sm"
          title="Refresh Data"
          style={{ padding: '0.45rem 0.75rem' }}
        >
          <RefreshCw size={14} />
          <span style={{ display: 'none' }} className="refresh-label">Sync</span>
        </button>

        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 36,
            height: 36,
            borderRadius: '50%',
            backgroundColor: 'var(--bg-main)',
            color: 'var(--secondary)'
          }}
          title={`${pendingCount} Pending Bookings`}
        >
          <Bell size={18} />
          {pendingCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: 'var(--danger)',
                color: '#FFFFFF',
                fontSize: '0.65rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {pendingCount}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary-dark)',
              fontWeight: 700,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div style={{ display: 'none', flexDirection: 'column', lineHeight: 1.1 }} className="user-profile-text">
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)' }}>
              {user?.name || 'Administrator'}
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {isSupabaseAuth ? 'Supabase Auth' : 'Local Auth'}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 640px) {
          .user-profile-text { display: flex !important; }
          .refresh-label { display: inline !important; }
        }
      `}</style>
    </header>
  );
};

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  LayoutDashboard,
  CalendarCheck,
  Car,
  Users,
  UserCheck,
  BadgePercent,
  Star,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  X
} from 'lucide-react';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const { bookings, cars, inquiries } = useData();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const newBookingsCount = bookings.filter((b) => b.bookingStatus === 'New').length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-logo" style={{ color: '#FFFFFF' }}>
          <div className="brand-logo-icon">
            <Car size={22} />
          </div>
          <div className="brand-text">
            <span className="brand-title" style={{ color: '#FFFFFF', fontSize: '1.05rem' }}>
              RAMDEV
            </span>
            <span className="brand-subtitle" style={{ fontSize: '0.62rem' }}>
              Admin Portal
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            display: 'flex',
            color: '#94A3B8',
            marginLeft: 'auto'
          }}
          className="sidebar-close-btn"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </div>
        </NavLink>

        <NavLink
          to="/bookings"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <CalendarCheck size={18} />
            <span>Bookings</span>
          </div>
          {newBookingsCount > 0 && (
            <span className="sidebar-counter">{newBookingsCount}</span>
          )}
        </NavLink>

        <NavLink
          to="/cars"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <Car size={18} />
            <span>Car Fleet</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{cars.length}</span>
        </NavLink>

        <NavLink
          to="/customers"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <Users size={18} />
            <span>Customers</span>
          </div>
        </NavLink>

        <NavLink
          to="/drivers"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <UserCheck size={18} />
            <span>Drivers</span>
          </div>
        </NavLink>

        <NavLink
          to="/pricing"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <BadgePercent size={18} />
            <span>Pricing Rules</span>
          </div>
        </NavLink>

        <NavLink
          to="/reviews"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <Star size={18} />
            <span>Reviews</span>
          </div>
        </NavLink>

        <NavLink
          to="/inquiries"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <MessageSquare size={18} />
            <span>Inquiries</span>
          </div>
          {newInquiriesCount > 0 && (
            <span
              className="sidebar-counter"
              style={{ backgroundColor: '#EF4444' }}
            >
              {newInquiriesCount}
            </span>
          )}
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <div className="sidebar-link-inner">
            <Settings size={18} />
            <span>Settings</span>
          </div>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <a
          href="https://ramdevtours.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.65rem 0.85rem',
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            borderRadius: 'var(--radius-md)',
            color: '#E2E8F0',
            fontSize: '0.85rem',
            textDecoration: 'none'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ExternalLink size={15} color="var(--primary)" /> View Website
          </span>
        </a>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.65rem 0.85rem',
            color: '#F87171',
            fontSize: '0.85rem',
            fontWeight: 600,
            borderRadius: 'var(--radius-md)',
            marginTop: '0.25rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            width: '100%'
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>

      <style>{`
        @media (min-width: 1025px) {
          .sidebar-close-btn {
            display: none !important;
          }
        }
      `}</style>
    </aside>
  );
};

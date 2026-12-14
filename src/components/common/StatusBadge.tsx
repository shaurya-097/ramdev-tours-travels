import React from 'react';
import { BookingStatus, CarStatus } from '../../models/types';

interface StatusBadgeProps {
  status: BookingStatus | CarStatus | string;
  type?: 'booking' | 'car' | 'driver' | 'inquiry';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getBadgeClass = (st: string) => {
    switch (st.toLowerCase()) {
      case 'new':
        return 'badge-new';
      case 'contacted':
        return 'badge-contacted';
      case 'pending':
        return 'badge-pending';
      case 'confirmed':
      case 'available':
      case 'active':
      case 'resolved':
        return 'badge-confirmed';
      case 'in progress':
      case 'on_trip':
        return 'badge-inprogress';
      case 'completed':
        return 'badge-completed';
      case 'cancelled':
      case 'off_duty':
        return 'badge-cancelled';
      case 'rejected':
      case 'maintenance':
      case 'blocked':
        return 'badge-rejected';
      default:
        return 'badge-cancelled';
    }
  };

  return (
    <span className={`badge ${getBadgeClass(status)}`}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: 'currentColor',
          display: 'inline-block'
        }}
      />
      {status.replace('_', ' ')}
    </span>
  );
};

import React from 'react';
import { Review } from '../../models/types';
import { Star, MapPin } from 'lucide-react';

interface TestimonialCardProps {
  review: Review;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({ review }) => {
  return (
    <div className="testimonial-card">
      <div className="testimonial-rating">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={16}
            fill={i < review.rating ? '#F59E0B' : 'none'}
            color={i < review.rating ? '#F59E0B' : '#CBD5E1'}
          />
        ))}
      </div>

      <p className="testimonial-text">"{review.comment}"</p>

      <div className="testimonial-author">
        <div className="author-avatar">{review.customerName.charAt(0)}</div>
        <div className="author-info">
          <span className="author-name">{review.customerName}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem' }}>
            <span className="author-route" style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <MapPin size={11} color="var(--primary)" /> {review.tripRoute}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

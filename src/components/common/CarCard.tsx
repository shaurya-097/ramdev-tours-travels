import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car } from '../../models/types';
import { formatCurrency } from '../../utils/formatters';
import {
  Users,
  Briefcase,
  Fuel,
  Wind,
  Star,
  ArrowRight
} from 'lucide-react';

interface CarCardProps {
  car: Car;
}

export const CarCard: React.FC<CarCardProps> = ({ car }) => {
  const navigate = useNavigate();

  const handleBookNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/booking?carId=${car.id}&category=${car.category}`);
  };

  return (
    <div className="car-card">
      <div className="car-image-box">
        <img
          src={car.images[0] || '/images/sedan-dzire.jpg'}
          alt={`${car.brand} ${car.name}`}
          className="car-image"
          loading="lazy"
        />
        <span className="car-badge-category">{car.category}</span>
        {car.popular && (
          <span className="car-popular-tag">
            <Star size={12} fill="#FFFFFF" /> Most Popular
          </span>
        )}
      </div>

      <div className="car-body">
        <div className="car-header">
          <h3 className="car-model-name">{car.name}</h3>
          <p className="car-submodel">{car.model}</p>
        </div>

        <div className="car-specs-row">
          <div className="car-spec-pill" title="Seating Capacity">
            <Users size={15} color="var(--primary)" />
            <span>{car.seatingCapacity} Seater</span>
          </div>
          <div className="car-spec-pill" title="Luggage Capacity">
            <Briefcase size={15} color="var(--primary)" />
            <span>{car.luggageCapacity} Bags</span>
          </div>
          <div className="car-spec-pill" title="Air Conditioning">
            <Wind size={15} color="var(--primary)" />
            <span>AC</span>
          </div>
          <div className="car-spec-pill" title="Fuel Type">
            <Fuel size={15} color="var(--primary)" />
            <span>{car.fuelType}</span>
          </div>
        </div>

        <div className="car-features-list">
          {car.features.slice(0, 3).map((feat, idx) => (
            <span key={idx} className="car-feature-chip">
              ✓ {feat}
            </span>
          ))}
          {car.features.length > 3 && (
            <span className="car-feature-chip">+{car.features.length - 3} more</span>
          )}
        </div>

        <div className="car-footer">
          <div className="car-price-box">
            <span className="car-price-amount">{formatCurrency(car.perKmRate)}/km</span>
            <span className="car-price-label">Min. {car.minKm} km/day</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to={`/cars/${car.id}`} className="btn btn-outline btn-sm">
              Specs
            </Link>
            <button className="btn btn-primary btn-sm" onClick={handleBookNow}>
              Book <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

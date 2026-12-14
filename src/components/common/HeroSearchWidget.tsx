import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { VehicleCategory, TripType } from '../../models/types';
import { calculateEstimatedFare } from '../../services/fareCalculator';
import { formatCurrency } from '../../utils/formatters';
import {
  MapPin,
  Calendar,
  Clock,
  Car as CarIcon,
  Navigation,
  ArrowRight
} from 'lucide-react';

export const HeroSearchWidget: React.FC = () => {
  const navigate = useNavigate();
  const { pricingRules, cars } = useData();

  const [tripType, setTripType] = useState<TripType>('oneway');
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>('Sedan');
  const [pickupLocation, setPickupLocation] = useState('Ahmedabad');
  const [dropLocation, setDropLocation] = useState('Surat');
  const [tripStartDate, setTripStartDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [tripStartTime, setTripStartTime] = useState('07:00');
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [localHours, setLocalHours] = useState<number>(8);
  const [distanceKm, setDistanceKm] = useState<number>(270);

  const fareBreakdown = useMemo(() => {
    return calculateEstimatedFare(
      {
        tripType,
        vehicleCategory,
        distanceKm,
        localPackageHours: localHours
      },
      pricingRules,
      cars
    );
  }, [tripType, vehicleCategory, distanceKm, localHours, pricingRules, cars]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams({
      tripType,
      category: vehicleCategory,
      pickup: pickupLocation,
      drop: tripType === 'local' ? `Local Rental (${localHours} Hours)` : dropLocation,
      date: tripStartDate,
      time: tripStartTime,
      distance: distanceKm.toString(),
      ...(tripType === 'roundtrip' ? { returnDate } : {}),
      ...(tripType === 'local' ? { localHours: localHours.toString() } : {})
    });
    navigate(`/booking?${queryParams.toString()}`);
  };

  return (
    <div className="booking-widget-card">
      <div className="widget-tabs">
        <button
          type="button"
          className={`widget-tab-btn ${tripType === 'oneway' ? 'active' : ''}`}
          onClick={() => {
            setTripType('oneway');
            setDistanceKm(270);
          }}
        >
          One-Way Drop
        </button>
        <button
          type="button"
          className={`widget-tab-btn ${tripType === 'roundtrip' ? 'active' : ''}`}
          onClick={() => {
            setTripType('roundtrip');
            setDistanceKm(270);
          }}
        >
          Round Trip
        </button>
        <button
          type="button"
          className={`widget-tab-btn ${tripType === 'local' ? 'active' : ''}`}
          onClick={() => {
            setTripType('local');
          }}
        >
          Local Rental
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1rem' }}>
          <label className="form-label">
            <CarIcon size={14} color="var(--primary)" /> Select Vehicle Type:
          </label>
          <div className="category-picker-grid">
            <button
              type="button"
              className={`category-option-btn ${vehicleCategory === 'Hatchback' ? 'active' : ''}`}
              onClick={() => setVehicleCategory('Hatchback')}
            >
              <span className="category-name">Hatchback</span>
              <span className="category-rate">₹11/km (Swift)</span>
            </button>
            <button
              type="button"
              className={`category-option-btn ${vehicleCategory === 'Sedan' ? 'active' : ''}`}
              onClick={() => setVehicleCategory('Sedan')}
            >
              <span className="category-name">Sedan</span>
              <span className="category-rate">₹13/km (Dzire)</span>
            </button>
            <button
              type="button"
              className={`category-option-btn ${vehicleCategory === 'SUV' ? 'active' : ''}`}
              onClick={() => setVehicleCategory('SUV')}
            >
              <span className="category-name">SUV / MUV</span>
              <span className="category-rate">₹18/km (Innova)</span>
            </button>
          </div>
        </div>

        {tripType !== 'local' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <MapPin size={14} color="var(--primary)" /> Pickup Location
              </label>
              <input
                type="text"
                className="form-control"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="e.g. Ahmedabad"
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <Navigation size={14} color="var(--primary)" /> Destination / Drop
              </label>
              <input
                type="text"
                className="form-control"
                value={dropLocation}
                onChange={(e) => setDropLocation(e.target.value)}
                placeholder="e.g. Surat, Udaipur"
                required
              />
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label">
              <MapPin size={14} color="var(--primary)" /> Pickup Location & Package
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.75rem' }}>
              <input
                type="text"
                className="form-control"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="Pickup address in City"
                required
              />
              <select
                className="form-control"
                value={localHours}
                onChange={(e) => setLocalHours(Number(e.target.value))}
              >
                <option value={4}>4 Hours / 40 Kms</option>
                <option value={8}>8 Hours / 80 Kms (Full Day)</option>
                <option value={12}>12 Hours / 120 Kms</option>
              </select>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: tripType === 'roundtrip' ? '1fr 1fr 1fr' : '1.2fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <Calendar size={14} color="var(--primary)" /> Start Date
            </label>
            <input
              type="date"
              className="form-control"
              value={tripStartDate}
              onChange={(e) => setTripStartDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <Clock size={14} color="var(--primary)" /> Time
            </label>
            <input
              type="time"
              className="form-control"
              value={tripStartTime}
              onChange={(e) => setTripStartTime(e.target.value)}
              required
            />
          </div>

          {tripType === 'roundtrip' && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <Calendar size={14} color="var(--primary)" /> Return Date
              </label>
              <input
                type="date"
                className="form-control"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                min={tripStartDate}
                required
              />
            </div>
          )}
        </div>

        <div
          style={{
            backgroundColor: 'var(--primary-light)',
            borderRadius: 'var(--radius-md)',
            padding: '0.875rem 1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: '1px solid #FDE68A'
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary-dark)', fontWeight: 600, display: 'block' }}>
              ESTIMATED FARE (NO ADVANCE)
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary)', fontFamily: 'var(--font-heading)' }}>
                {formatCurrency(fareBreakdown.estimatedTotal)}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                ({fareBreakdown.billableDistanceKm} km est.)
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--primary-dark)', fontWeight: 500 }}>
            <span>Verified Driver Included</span>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
          <span>Book This Trip Now</span>
          <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
};

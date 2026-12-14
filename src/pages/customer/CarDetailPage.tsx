import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { calculateEstimatedFare } from '../../services/fareCalculator';
import { formatCurrency } from '../../utils/formatters';
import { generateDirectWhatsAppInquiryLink } from '../../services/whatsappService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  Users,
  Briefcase,
  Fuel,
  Wind,
  ShieldCheck,
  CheckCircle,
  ArrowLeft,
  MessageSquare,
  ArrowRight
} from 'lucide-react';

export const CarDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { cars, pricingRules, settings, isLoadingData } = useData();
  const navigate = useNavigate();

  const car = cars.find((c) => c.id === id);

  const [tripType, setTripType] = useState<'oneway' | 'roundtrip' | 'local'>('oneway');
  const [distanceKm, setDistanceKm] = useState<number>(260);
  const [pickupCity, setPickupCity] = useState('Ahmedabad');
  const [dropCity, setDropCity] = useState('Udaipur');
  const [daysCount, setDaysCount] = useState<number>(1);

  if (isLoadingData) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <LoadingSpinner message="Loading vehicle details..." />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--secondary)', marginBottom: '0.5rem' }}>Vehicle Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          The requested vehicle is not available in our fleet or does not exist.
        </p>
        <Link to="/cars" className="btn btn-primary">
          Back to Fleet
        </Link>
      </div>
    );
  }

  const fareEstimate = calculateEstimatedFare(
    {
      tripType,
      vehicleCategory: car.category,
      distanceKm,
      daysCount,
      specificCarId: car.id
    },
    pricingRules,
    cars
  );

  const handleProceedBooking = () => {
    navigate(
      `/booking?carId=${car.id}&category=${car.category}&pickup=${encodeURIComponent(
        pickupCity
      )}&drop=${encodeURIComponent(dropCity)}&distance=${distanceKm}&tripType=${tripType}`
    );
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '85vh', padding: '2.5rem 0 5rem' }}>
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/cars"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: 'var(--secondary-muted)',
              fontSize: '0.9rem',
              fontWeight: 600
            }}
          >
            <ArrowLeft size={16} /> Back to Fleet
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2.5rem' }} className="car-detail-layout">
          <div>
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-light)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-md)',
                marginBottom: '2rem'
              }}
            >
              <div style={{ position: 'relative', height: '360px', backgroundColor: '#F8FAFC' }}>
                <img
                  src={car.images[0] || '/images/sedan-dzire.jpg'}
                  alt={car.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '1.25rem',
                    left: '1.25rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    color: '#FFFFFF',
                    padding: '0.4rem 1rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.85rem',
                    fontWeight: 700
                  }}
                >
                  {car.category}
                </span>
                <span
                  style={{
                    position: 'absolute',
                    top: '1.25rem',
                    right: '1.25rem',
                    backgroundColor: 'var(--success)',
                    color: '#FFFFFF',
                    padding: '0.4rem 0.85rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <CheckCircle size={14} /> Available for Booking
                </span>
              </div>

              <div style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <h1 style={{ fontSize: '2rem', color: 'var(--secondary)', marginBottom: '0.25rem' }}>
                      {car.name}
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                      {car.model} • Reg: {car.registrationNumber}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
                      {formatCurrency(car.perKmRate)}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>
                      per km (min {car.minKm} km/day)
                    </span>
                  </div>
                </div>

                <p style={{ color: 'var(--secondary-muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                  {car.description}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '1rem',
                    padding: '1.25rem',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '2rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Users size={20} color="var(--primary)" />
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Capacity</span>
                      <strong style={{ fontSize: '0.9rem' }}>{car.seatingCapacity} Passengers</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Briefcase size={20} color="var(--primary)" />
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Luggage</span>
                      <strong style={{ fontSize: '0.9rem' }}>{car.luggageCapacity} Large Bags</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Fuel size={20} color="var(--primary)" />
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Fuel</span>
                      <strong style={{ fontSize: '0.9rem' }}>{car.fuelType}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Wind size={20} color="var(--primary)" />
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>AC</span>
                      <strong style={{ fontSize: '0.9rem' }}>Chilled AC</strong>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '1rem' }}>
                    Included Features & Amenities
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    {car.features.map((feat, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--secondary-muted)' }}>
                        <CheckCircle size={16} color="var(--success)" />
                        <span>{feat}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--secondary-muted)' }}>
                      <CheckCircle size={16} color="var(--success)" />
                      <span>Professional Verified Chauffeur</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--success)' }}>
                      <ShieldCheck size={16} color="var(--success)" />
                      <span>100% Sanitized Before Every Trip</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-light)',
                padding: '1.75rem',
                boxShadow: 'var(--shadow-lg)',
                position: 'sticky',
                top: '6rem'
              }}
            >
              <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '1.25rem' }}>
                Estimate Trip Fare
              </h3>

              <div className="widget-tabs" style={{ marginBottom: '1.25rem' }}>
                <button
                  type="button"
                  className={`widget-tab-btn ${tripType === 'oneway' ? 'active' : ''}`}
                  onClick={() => setTripType('oneway')}
                >
                  One-Way
                </button>
                <button
                  type="button"
                  className={`widget-tab-btn ${tripType === 'roundtrip' ? 'active' : ''}`}
                  onClick={() => setTripType('roundtrip')}
                >
                  Round-Trip
                </button>
                <button
                  type="button"
                  className={`widget-tab-btn ${tripType === 'local' ? 'active' : ''}`}
                  onClick={() => setTripType('local')}
                >
                  Local
                </button>
              </div>

              {tripType !== 'local' ? (
                <>
                  <div className="form-group">
                    <label className="form-label">Pickup City</label>
                    <input
                      type="text"
                      className="form-control"
                      value={pickupCity}
                      onChange={(e) => setPickupCity(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Destination City</label>
                    <input
                      type="text"
                      className="form-control"
                      value={dropCity}
                      onChange={(e) => setDropCity(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Estimated Distance: {distanceKm} km</label>
                    <input
                      type="range"
                      min={50}
                      max={1000}
                      step={10}
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(Number(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--primary)' }}
                    />
                  </div>
                </>
              ) : (
                <div className="form-group">
                  <label className="form-label">Rental Package</label>
                  <select
                    className="form-control"
                    onChange={(e) => setDistanceKm(Number(e.target.value))}
                  >
                    <option value={40}>4 Hours / 40 km</option>
                    <option value={80}>8 Hours / 80 km (Full Day)</option>
                    <option value={120}>12 Hours / 120 km</option>
                  </select>
                </div>
              )}

              <div
                style={{
                  backgroundColor: 'var(--bg-main)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  margin: '1.25rem 0',
                  fontSize: '0.875rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Estimated Total Distance:</span>
                  <strong>{fareEstimate.billableDistanceKm} km</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Rate Applied:</span>
                  <strong>{formatCurrency(fareEstimate.ratePerKm)}/km</strong>
                </div>
                {fareEstimate.driverAllowance > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Driver Day Allowance:</span>
                    <strong>{formatCurrency(fareEstimate.driverAllowance)}</strong>
                  </div>
                )}
                <div
                  style={{
                    borderTop: '1px dashed var(--border-medium)',
                    paddingTop: '0.5rem',
                    marginTop: '0.5rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline'
                  }}
                >
                  <span style={{ fontWeight: 700, color: 'var(--secondary)' }}>Estimated Total:</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
                    {formatCurrency(fareEstimate.estimatedTotal)}
                  </span>
                </div>
              </div>

              <button
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginBottom: '0.75rem' }}
                onClick={handleProceedBooking}
              >
                <span>Proceed to Book Online</span>
                <ArrowRight size={18} />
              </button>

              <a
                href={generateDirectWhatsAppInquiryLink(
                  settings.whatsappNumber,
                  `Hello RAMDEV Travels, I would like to book ${car.name} (${car.category}) from ${pickupCity} to ${dropCity}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
                style={{ width: '100%' }}
              >
                <MessageSquare size={16} /> Instant WhatsApp Quote
              </a>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .car-detail-layout {
            grid-template-columns: 1.5fr 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

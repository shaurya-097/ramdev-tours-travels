import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { VehicleCategory, TripType } from '../../models/types';
import { calculateEstimatedFare, POPULAR_ROUTES } from '../../services/fareCalculator';
import { formatCurrency } from '../../utils/formatters';
import {
  MapPin,
  Calendar,
  Moon,
  Info,
  ShieldCheck
} from 'lucide-react';

export const FareCalculatorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { pricingRules, cars } = useData();

  const [tripType, setTripType] = useState<TripType>(
    (searchParams.get('tripType') as TripType) || 'oneway'
  );
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(
    (searchParams.get('category') as VehicleCategory) || 'Sedan'
  );
  const [pickupCity, setPickupCity] = useState(searchParams.get('from') || 'Ahmedabad');
  const [dropCity, setDropCity] = useState(searchParams.get('to') || 'Surat');
  const [distanceKm, setDistanceKm] = useState<number>(
    Number(searchParams.get('dist')) || 270
  );
  const [daysCount, setDaysCount] = useState<number>(1);
  const [isNightTravel, setIsNightTravel] = useState<boolean>(false);
  const [localHours, setLocalHours] = useState<number>(8);

  useEffect(() => {
    if (searchParams.get('from')) setPickupCity(searchParams.get('from')!);
    if (searchParams.get('to')) setDropCity(searchParams.get('to')!);
    if (searchParams.get('dist')) setDistanceKm(Number(searchParams.get('dist')));
  }, [searchParams]);

  const fareResult = useMemo(() => {
    return calculateEstimatedFare(
      {
        tripType,
        vehicleCategory,
        distanceKm,
        daysCount,
        isNightTravel,
        localPackageHours: localHours
      },
      pricingRules,
      cars
    );
  }, [tripType, vehicleCategory, distanceKm, daysCount, isNightTravel, localHours, pricingRules, cars]);

  const categoryComparison = useMemo(() => {
    const categories: VehicleCategory[] = ['Hatchback', 'Sedan', 'SUV'];
    return categories.map((cat) => {
      const breakdown = calculateEstimatedFare(
        {
          tripType,
          vehicleCategory: cat,
          distanceKm,
          daysCount,
          isNightTravel,
          localPackageHours: localHours
        },
        pricingRules,
        cars
      );
      return {
        category: cat,
        ...breakdown
      };
    });
  }, [tripType, distanceKm, daysCount, isNightTravel, localHours, pricingRules, cars]);

  const handleRoutePreset = (route: typeof POPULAR_ROUTES[0]) => {
    setPickupCity(route.from);
    setDropCity(route.to);
    setDistanceKm(route.distance);
  };

  const handleBookCategory = (cat: VehicleCategory) => {
    const queryParams = new URLSearchParams({
      tripType,
      category: cat,
      pickup: pickupCity,
      drop: tripType === 'local' ? `Local Rental (${localHours} Hrs)` : dropCity,
      distance: distanceKm.toString(),
      days: daysCount.toString(),
      night: isNightTravel ? 'true' : 'false',
      ...(tripType === 'local' ? { localHours: localHours.toString() } : {})
    });
    navigate(`/booking?${queryParams.toString()}`);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '85vh', padding: '3rem 0 5rem' }}>
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 2.5rem' }}>
          <span className="section-tag">TRANSPARENT PRICING</span>
          <h1 className="section-title">Online Cab Fare Calculator</h1>
          <p className="section-subtitle">
            Calculate exact estimated taxi fares for One-Way intercity drops, Round-Trip outstation tours, or Local hourly packages. Zero hidden extras.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="calculator-layout">
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-light)',
              padding: '2rem',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            <div className="widget-tabs" style={{ marginBottom: '1.5rem' }}>
              <button
                type="button"
                className={`widget-tab-btn ${tripType === 'oneway' ? 'active' : ''}`}
                onClick={() => setTripType('oneway')}
              >
                One-Way Drop
              </button>
              <button
                type="button"
                className={`widget-tab-btn ${tripType === 'roundtrip' ? 'active' : ''}`}
                onClick={() => setTripType('roundtrip')}
              >
                Round Trip
              </button>
              <button
                type="button"
                className={`widget-tab-btn ${tripType === 'local' ? 'active' : ''}`}
                onClick={() => setTripType('local')}
              >
                Local Package
              </button>
            </div>

            {tripType !== 'local' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  QUICK POPULAR ROUTES:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {POPULAR_ROUTES.slice(0, 6).map((route, i) => (
                    <button
                      key={i}
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                      onClick={() => handleRoutePreset(route)}
                    >
                      {route.from} ➔ {route.to} ({route.distance}km)
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tripType !== 'local' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <MapPin size={14} color="var(--primary)" /> Pickup Location
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={pickupCity}
                    onChange={(e) => setPickupCity(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <MapPin size={14} color="var(--primary)" /> Destination City
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={dropCity}
                    onChange={(e) => setDropCity(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Local Rental Package</label>
                <select
                  className="form-control"
                  value={localHours}
                  onChange={(e) => setLocalHours(Number(e.target.value))}
                >
                  <option value={4}>4 Hours / 40 Kms</option>
                  <option value={8}>8 Hours / 80 Kms (Full Day City Tour)</option>
                  <option value={12}>12 Hours / 120 Kms (Extended Day)</option>
                </select>
              </div>
            )}

            {tripType !== 'local' && (
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    One-Way Distance: <strong>{distanceKm} km</strong>
                  </label>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {tripType === 'roundtrip' ? `Total Trip: ${distanceKm * 2} km` : 'Single Side'}
                  </span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={1200}
                  step={10}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
              </div>
            )}

            {tripType === 'roundtrip' && (
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">
                  <Calendar size={14} color="var(--primary)" /> Number of Trip Days:
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5, 7].map((days) => (
                    <button
                      key={days}
                      type="button"
                      className={`btn btn-sm ${daysCount === days ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setDaysCount(days)}
                      style={{ flex: 1 }}
                    >
                      {days} {days === 1 ? 'Day' : 'Days'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1rem',
                backgroundColor: 'var(--bg-main)',
                borderRadius: 'var(--radius-md)',
                marginTop: '1rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Moon size={18} color="var(--primary)" />
                <div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block' }}>
                    Night Travel (10 PM to 6 AM)
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    ₹250 driver night allowance
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isNightTravel}
                onChange={(e) => setIsNightTravel(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
              />
            </div>
          </div>

          <div>
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-light)',
                padding: '2rem',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)', marginBottom: '1rem' }}>
                Vehicle Category Fare Comparison
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Calculated for {tripType === 'local' ? `Local ${localHours}hr Package` : `${pickupCity} to ${dropCity} (~${fareResult.billableDistanceKm} km billable)`}:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {categoryComparison.map((item) => (
                  <div
                    key={item.category}
                    style={{
                      border: item.category === vehicleCategory ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                      backgroundColor: item.category === vehicleCategory ? 'var(--primary-light)' : '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      transition: 'var(--transition)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--secondary)' }}>
                          {item.category}
                        </span>
                        <span className="badge badge-new" style={{ fontSize: '0.7rem' }}>
                          {item.category === 'Hatchback' ? 'Swift (4 Seater)' : item.category === 'Sedan' ? 'Dzire (4 Seater)' : 'Innova (6-7 Seater)'}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.2rem' }}>
                        Base rate: ₹{item.ratePerKm}/km {item.minKmApplied && `(Min. distance applied)`}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
                          {formatCurrency(item.estimatedTotal)}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                          Est. Total
                        </span>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleBookCategory(item.category)}
                      >
                        Book {item.category}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: '1.75rem',
                  padding: '1rem',
                  backgroundColor: 'var(--bg-main)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8rem',
                  color: 'var(--secondary-muted)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <ShieldCheck size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span><strong>Includes:</strong> Vehicle fuel, clean sanitized car, and verified professional driver.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Info size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span><strong>Excludes:</strong> Toll taxes, state border tax, and parking charges which are billed as per actual receipts.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .calculator-layout {
            grid-template-columns: 1.1fr 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

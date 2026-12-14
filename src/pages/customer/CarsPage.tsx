import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { CarCard } from '../../components/common/CarCard';
import { EmptyState } from '../../components/common/EmptyState';
import { Search, SlidersHorizontal, Info } from 'lucide-react';

export const CarsPage: React.FC = () => {
  const { cars } = useData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rate_asc' | 'rate_desc' | 'seats'>('rate_asc');

  const filteredCars = useMemo(() => {
    return cars
      .filter((car) => {
        // Only show active fleet vehicles to customers
        const isActive = car.status !== 'inactive' && car.isActive !== false;
        if (!isActive) return false;

        const matchesCategory =
          selectedCategory === 'All' || car.category === selectedCategory;
        const matchesSearch =
          car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          car.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
          car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
          car.features?.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'rate_asc') return a.perKmRate - b.perKmRate;
        if (sortBy === 'rate_desc') return b.perKmRate - a.perKmRate;
        if (sortBy === 'seats') return b.seatingCapacity - a.seatingCapacity;
        return 0;
      });
  }, [cars, selectedCategory, searchQuery, sortBy]);

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '80vh', padding: '3rem 0 5rem' }}>
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 2.5rem' }}>
          <span className="section-tag">OUR FLEET</span>
          <h1 className="section-title">Well-Maintained Cab Fleet</h1>
          <p className="section-subtitle">
            Browse our sanitized fleet of hatchbacks, sedans, and luxury SUVs. All vehicles come with professional chauffeurs, luggage space, and GPS tracking.
          </p>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            padding: '1.25rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '2rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {['All', 'Hatchback', 'Sedan', 'SUV'].map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'All' ? 'All Fleet' : `${cat}s`}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
            <div className="search-input-box" style={{ flex: '1 1 200px', maxWidth: 300 }}>
              <Search size={16} />
              <input
                type="text"
                className="form-control"
                placeholder="Search Swift, Dzire, Innova..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <SlidersHorizontal size={16} color="var(--text-muted)" />
              <select
                className="form-control"
                style={{ width: 'auto', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
              >
                <option value="rate_asc">Rate: Low to High</option>
                <option value="rate_desc">Rate: High to Low</option>
                <option value="seats">Most Seats</option>
              </select>
            </div>
          </div>
        </div>

        {filteredCars.length > 0 ? (
          <div className="cars-grid">
            {filteredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No cars match your filter"
            description="Try changing your search keywords or switching category to All Fleet."
            actionText="Clear Filters"
            onAction={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
          />
        )}

        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            padding: '2rem',
            marginTop: '4rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Info size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)' }}>
              Vehicle Category Selection Guide
            </h3>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Popular Models</th>
                  <th>Capacity</th>
                  <th>Best Suited For</th>
                  <th>Base Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Hatchback</strong></td>
                  <td>Maruti Swift, WagonR, Baleno</td>
                  <td>4 Passengers, 2 Medium Bags</td>
                  <td>Budget city travel, airport drops & couples</td>
                  <td><span style={{ color: 'var(--primary)', fontWeight: 700 }}>₹11 / km</span></td>
                </tr>
                <tr>
                  <td><strong>Sedan</strong></td>
                  <td>Maruti Dzire, Hyundai Verna, Etios</td>
                  <td>4 Passengers, 3 Large Bags + Boot</td>
                  <td>Executive business travel, family intercity trips</td>
                  <td><span style={{ color: 'var(--primary)', fontWeight: 700 }}>₹13 / km</span></td>
                </tr>
                <tr>
                  <td><strong>SUV / MPV</strong></td>
                  <td>Toyota Innova Crysta, Maruti Ertiga</td>
                  <td>6–7 Passengers, 4–5 Bags + Roof Carrier</td>
                  <td>Long outstation highway trips, temple pilgrimages, group travel</td>
                  <td><span style={{ color: 'var(--primary)', fontWeight: 700 }}>₹15–19 / km</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

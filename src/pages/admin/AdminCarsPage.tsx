import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { Car, VehicleCategory, CarStatus } from '../../models/types';
import { formatCurrency } from '../../utils/formatters';
import { CarModal } from '../../components/admin/CarModal';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { SupabaseService } from '../../services/supabaseService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  Car as CarIcon,
  Plus,
  Edit2,
  Trash2,
  Search,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export const AdminCarsPage: React.FC = () => {
  const { cars, deleteCar, updateCarStatus, isLoadingData, refreshData } = useData();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Supabase Realtime Subscription for cars table
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const channel = supabase
      .channel('admin-cars-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cars' },
        async () => {
          await refreshData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshData]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredCars = cars.filter((car) => {
    const matchesCat = selectedCategory === 'All' || car.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || car.status === selectedStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      car.name.toLowerCase().includes(q) ||
      car.registrationNumber.toLowerCase().includes(q) ||
      car.brand.toLowerCase().includes(q) ||
      car.model.toLowerCase().includes(q);
    return matchesCat && matchesStatus && matchesQuery;
  });

  const handleStatusChange = async (car: Car, newStatus: CarStatus) => {
    await updateCarStatus(car.id, newStatus);
  };

  const handleDelete = async (car: Car) => {
    if (
      window.confirm(
        `Are you sure you want to remove "${car.name}" (${car.registrationNumber}) from the fleet?`
      )
    ) {
      await deleteCar(car.id);
    }
  };

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Fleet Vehicle Management
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Maintain fleet inventory, per-km rates, availability status, and registrations connected to Supabase.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="btn btn-outline btn-sm"
            title="Refresh Fleet Data from Supabase"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'spin' : ''} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync'}</span>
          </button>

          <button
            onClick={() => {
              setEditingCar(null);
              setIsModalOpen(true);
            }}
            className="btn btn-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Plus size={16} /> Add New Vehicle
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="admin-card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ position: 'relative', minWidth: '260px', flex: '1' }}>
            <Search
              size={16}
              color="#64748B"
              style={{ position: 'absolute', left: '12px', top: '11px' }}
            />
            <input
              type="text"
              placeholder="Search car model or registration number..."
              className="form-control"
              style={{ paddingLeft: '2.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select
              className="form-control"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="All">All Categories</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
            </select>

            <select
              className="form-control"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="All">All Statuses</option>
              <option value="available">Available</option>
              <option value="booked">Booked</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Fleet Grid / Loading / Empty */}
      {isLoadingData && cars.length === 0 ? (
        <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
          <LoadingSpinner message="Loading fleet vehicles from Supabase..." />
        </div>
      ) : cars.length === 0 ? (
        <div className="admin-card text-center" style={{ padding: '3.5rem 1.5rem' }}>
          <CarIcon size={48} color="var(--primary)" style={{ margin: '0 auto 1rem', opacity: 0.85 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
            No Vehicles in Fleet Database
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
            Your Supabase <code style={{ color: 'var(--primary)' }}>public.cars</code> table is currently empty. Click below to add your first vehicle.
          </p>
          <button
            onClick={() => {
              setEditingCar(null);
              setIsModalOpen(true);
            }}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Plus size={16} /> Add First Vehicle
          </button>
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="admin-card text-center" style={{ padding: '3rem 1rem' }}>
          <CarIcon size={40} color="var(--border-dark)" style={{ margin: '0 auto 0.5rem' }} />
          <p style={{ color: 'var(--text-muted)', margin: 0, fontWeight: 600 }}>
            No vehicles match your active search filter.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedStatus('All');
              setSearchQuery('');
            }}
            className="btn btn-outline btn-sm"
            style={{ marginTop: '0.75rem' }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {filteredCars.map((car) => (
            <div
              key={car.id}
              className="admin-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                {/* Image + Status overlay */}
                <div
                  style={{
                    position: 'relative',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    height: '180px',
                    marginBottom: '1rem',
                    backgroundColor: '#0F172A'
                  }}
                >
                  <img
                    src={car.images?.[0] || car.imageUrl || '/images/sedan-dzire.jpg'}
                    alt={car.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/sedan-dzire.jpg';
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.85)',
                      color: '#FFFFFF',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.6rem',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    {car.category}
                  </span>

                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.6rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor:
                        car.status === 'available'
                          ? 'rgba(16, 185, 129, 0.95)'
                          : car.status === 'booked'
                          ? 'rgba(59, 130, 246, 0.95)'
                          : car.status === 'maintenance'
                          ? 'rgba(245, 158, 11, 0.95)'
                          : 'rgba(239, 68, 68, 0.95)',
                      color: '#FFFFFF'
                    }}
                  >
                    {car.status.toUpperCase()}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '0.5rem'
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', margin: 0 }}>
                      {car.name}
                    </h3>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        fontFamily: 'monospace',
                        fontWeight: 600
                      }}
                    >
                      {car.registrationNumber}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: '1.2rem',
                        fontWeight: 800,
                        color: 'var(--primary)'
                      }}
                    >
                      ₹{car.perKmRate}
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/Km</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Min. {car.minKm} Km/day
                    </div>
                  </div>
                </div>

                {/* Specs */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.5rem',
                    padding: '0.65rem',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: 'var(--radius-md)',
                    margin: '0.75rem 0',
                    fontSize: '0.75rem',
                    textAlign: 'center'
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Seats:</span>
                    <div style={{ fontWeight: 600 }}>{car.seatingCapacity} Seater</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Fuel:</span>
                    <div style={{ fontWeight: 600 }}>{car.fuelType}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Luggage:</span>
                    <div style={{ fontWeight: 600 }}>{car.luggageCapacity} Bags</div>
                  </div>
                </div>
              </div>

              {/* Status Selector & Actions */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '0.75rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--border-light)'
                }}
              >
                <select
                  className="form-control"
                  value={car.status}
                  onChange={(e) => handleStatusChange(car, e.target.value as CarStatus)}
                  style={{
                    width: 'auto',
                    fontSize: '0.8rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button
                    onClick={() => {
                      setEditingCar(car);
                      setIsModalOpen(true);
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ padding: '0.35rem 0.6rem' }}
                    title="Edit Car"
                  >
                    <Edit2 size={14} /> Edit
                  </button>

                  <button
                    onClick={() => handleDelete(car)}
                    className="btn btn-outline btn-sm"
                    style={{
                      padding: '0.35rem 0.5rem',
                      color: 'var(--danger)',
                      borderColor: 'rgba(239, 68, 68, 0.3)'
                    }}
                    title="Delete / Deactivate Vehicle"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Add Modal */}
      <CarModal
        car={editingCar}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCar(null);
        }}
      />
    </div>
  );
};

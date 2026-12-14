import React, { useState, useEffect } from 'react';
import { Car, VehicleCategory, FuelType, TransmissionType, CarStatus } from '../../models/types';
import { useData } from '../../context/DataContext';
import { Modal } from '../common/Modal';
import { Save, AlertCircle } from 'lucide-react';

interface CarModalProps {
  car: Car | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CarModal: React.FC<CarModalProps> = ({ car, isOpen, onClose }) => {
  const { saveCar } = useData();

  const isEditing = !!car;

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Maruti Suzuki');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<VehicleCategory>('Sedan');
  const [registrationNumber, setRegistrationNumber] = useState('GJ-01-');
  const [seatingCapacity, setSeatingCapacity] = useState(4);
  const [luggageCapacity, setLuggageCapacity] = useState(3);
  const [fuelType, setFuelType] = useState<FuelType>('Petrol');
  const [transmission, setTransmission] = useState<TransmissionType>('Manual');
  const [perKmRate, setPerKmRate] = useState(13);
  const [minKm, setMinKm] = useState(250);
  const [status, setStatus] = useState<CarStatus>('available');
  const [imageUrl, setImageUrl] = useState('/images/sedan-dzire.jpg');
  const [featuresText, setFeaturesText] = useState('Chilled AC, Bluetooth Audio, USB Charger, Sanitized');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setModalError(null);
      if (car) {
        setName(car.name || '');
        setBrand(car.brand || 'Maruti Suzuki');
        setModel(car.model || '');
        setCategory(car.category || 'Sedan');
        setRegistrationNumber(car.registrationNumber || 'GJ-01-');
        setSeatingCapacity(car.seatingCapacity || 4);
        setLuggageCapacity(car.luggageCapacity || 3);
        setFuelType(car.fuelType || 'Petrol');
        setTransmission(car.transmission || 'Manual');
        setPerKmRate(car.perKmRate || 13);
        setMinKm(car.minKm || 250);
        setStatus(car.status || 'available');
        setImageUrl(car.images?.[0] || car.imageUrl || '/images/sedan-dzire.jpg');
        setFeaturesText(
          car.features?.length
            ? car.features.join(', ')
            : 'Chilled AC, Bluetooth Audio, USB Charger, Sanitized'
        );
        setDescription(car.description || '');
      } else {
        setName('');
        setBrand('Maruti Suzuki');
        setModel('');
        setCategory('Sedan');
        setRegistrationNumber('GJ-01-');
        setSeatingCapacity(4);
        setLuggageCapacity(3);
        setFuelType('Petrol');
        setTransmission('Manual');
        setPerKmRate(13);
        setMinKm(250);
        setStatus('available');
        setImageUrl('/images/sedan-dzire.jpg');
        setFeaturesText('Chilled AC, Bluetooth Audio, USB Charger, Sanitized Cabin');
        setDescription('');
      }
    }
  }, [car, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const cleanReg = registrationNumber.trim().toUpperCase();
    if (!cleanReg || cleanReg.length < 5) {
      setModalError('Please enter a valid registration number (e.g. GJ-01-AB-1234).');
      return;
    }

    if (!name.trim()) {
      setModalError('Vehicle name is required.');
      return;
    }

    if (perKmRate <= 0 || minKm <= 0) {
      setModalError('Per-km rate and minimum km must be greater than 0.');
      return;
    }

    const features = featuresText
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const carData: Car = {
      id: car?.id || '',
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      category,
      registrationNumber: cleanReg,
      seatingCapacity: Number(seatingCapacity) || 4,
      luggageCapacity: Number(luggageCapacity) || 3,
      fuelType,
      transmission,
      ac: true,
      features: features.length > 0 ? features : ['Chilled AC', 'Sanitized Cabin'],
      images: [imageUrl],
      imageUrl,
      perKmRate: Number(perKmRate),
      minKm: Number(minKm),
      status,
      isActive: status !== 'inactive',
      rating: car?.rating || 4.9,
      tripsCompleted: car?.tripsCompleted || 0,
      description: description.trim(),
      popular: car?.popular || false
    };

    setIsSubmitting(true);
    try {
      const result = await saveCar(carData);
      if (result.success) {
        onClose();
      } else {
        setModalError(result.error || 'Failed to save vehicle.');
      }
    } catch (err: any) {
      setModalError(err.message || 'An unexpected error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Vehicle: ${car?.name}` : 'Add New Car to Fleet'}
      maxWidth="700px"
    >
      <form onSubmit={handleSubmit}>
        {modalError && (
          <div
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 1rem',
              color: 'var(--danger)',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{modalError}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Car Name <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maruti Suzuki Dzire"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Category <span className="required">*</span>
            </label>
            <select
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value as VehicleCategory)}
            >
              <option value="Hatchback">Hatchback</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Brand & Variant</label>
            <input
              type="text"
              className="form-control"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. Dzire ZXi Plus (2024)"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Registration Number <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
              placeholder="GJ-01-AB-1234"
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Seats</label>
            <input
              type="number"
              className="form-control"
              value={seatingCapacity}
              onChange={(e) => setSeatingCapacity(Number(e.target.value))}
              min={2}
              max={15}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Bags</label>
            <input
              type="number"
              className="form-control"
              value={luggageCapacity}
              onChange={(e) => setLuggageCapacity(Number(e.target.value))}
              min={1}
              max={10}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Fuel</label>
            <select
              className="form-control"
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value as FuelType)}
            >
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="CNG">CNG</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value as CarStatus)}
            >
              <option value="available">Available</option>
              <option value="booked">Booked</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Per Km Rate (₹) <span className="required">*</span>
            </label>
            <input
              type="number"
              className="form-control"
              value={perKmRate}
              onChange={(e) => setPerKmRate(Number(e.target.value))}
              min={1}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Min. Km / Day <span className="required">*</span>
            </label>
            <input
              type="number"
              className="form-control"
              value={minKm}
              onChange={(e) => setMinKm(Number(e.target.value))}
              min={1}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Vehicle Image</label>
          <select
            className="form-control"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          >
            <option value="/images/sedan-dzire.jpg">Sedan (Maruti Dzire)</option>
            <option value="/images/suv-innova.jpg">SUV (Toyota Innova Crysta)</option>
            <option value="/images/suv-ertiga.jpg">SUV / MPV (Maruti Ertiga)</option>
            <option value="/images/hatchback-swift.jpg">Hatchback (Maruti Swift)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Features (comma separated)</label>
          <input
            type="text"
            className="form-control"
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder="e.g. Chilled AC, Bluetooth Audio, Carrier on Top, FastTag"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description / Fleet Notes</label>
          <textarea
            className="form-control"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe vehicle comfort, condition, recommended trip types..."
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-light)'
          }}
        >
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            <Save size={16} /> {isSubmitting ? 'Saving to Supabase...' : isEditing ? 'Update Vehicle' : 'Add Vehicle'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

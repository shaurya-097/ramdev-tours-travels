import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { PricingRule, VehicleCategory } from '../../models/types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  BadgePercent,
  Save,
  RotateCcw,
  CheckCircle2,
  Car,
  Clock,
  MapPin,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  ShieldAlert
} from 'lucide-react';

export const AdminPricingPage: React.FC = () => {
  const { pricingRules, savePricingRules, addToast, isLoadingData } = useData();

  const [rules, setRules] = useState<PricingRule[]>(() => {
    return pricingRules && pricingRules.length > 0
      ? JSON.parse(JSON.stringify(pricingRules))
      : [];
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Sync state when pricingRules changes from Supabase / Realtime if not currently edited
  useEffect(() => {
    if (pricingRules && !isDirty) {
      setRules(JSON.parse(JSON.stringify(pricingRules)));
    }
  }, [pricingRules, isDirty]);

  const handleRuleChange = (
    category: VehicleCategory,
    field: keyof PricingRule,
    value: any
  ) => {
    setIsDirty(true);
    setRules((prev) =>
      prev.map((r) => (r.category === category ? { ...r, [field]: value } : r))
    );
  };

  const handlePackageChange = (
    category: VehicleCategory,
    pkgId: string,
    field: string,
    val: number
  ) => {
    setIsDirty(true);
    setRules((prev) =>
      prev.map((r) => {
        if (r.category !== category) return r;
        const updatedPkgs = (r.localPackages || []).map((p) =>
          p.id === pkgId ? { ...p, [field]: val } : p
        );
        return { ...r, localPackages: updatedPkgs };
      })
    );
  };

  const validateRules = (rulesToValidate: PricingRule[]): { valid: boolean; error?: string } => {
    for (const r of rulesToValidate) {
      if (isNaN(r.perKmRate) || r.perKmRate < 0) {
        return { valid: false, error: `${r.category}: One-Way Per-KM rate must be a non-negative number.` };
      }
      if (isNaN(r.roundTripPerKmRate) || r.roundTripPerKmRate < 0) {
        return { valid: false, error: `${r.category}: Round-Trip Per-KM rate must be a non-negative number.` };
      }
      if (isNaN(r.minKmPerDay) || r.minKmPerDay < 0) {
        return { valid: false, error: `${r.category}: Daily Minimum KM must be a non-negative number.` };
      }
      if (isNaN(r.driverAllowancePerDay) || r.driverAllowancePerDay < 0) {
        return { valid: false, error: `${r.category}: Driver allowance must be a non-negative number.` };
      }
      if (isNaN(r.nightAllowance) || r.nightAllowance < 0) {
        return { valid: false, error: `${r.category}: Night charge must be a non-negative number.` };
      }
      if (Array.isArray(r.localPackages)) {
        for (const pkg of r.localPackages) {
          if (isNaN(pkg.price) || pkg.price < 0) {
            return { valid: false, error: `${r.category}: Package (${pkg.hours}h) price must be a non-negative number.` };
          }
          if (isNaN(pkg.extraHourRate) || pkg.extraHourRate < 0) {
            return { valid: false, error: `${r.category}: Extra hour rate must be a non-negative number.` };
          }
        }
      }
    }
    return { valid: true };
  };

  const handleSave = async () => {
    const validation = validateRules(rules);
    if (!validation.valid) {
      addToast('error', validation.error || 'Please correct invalid numeric inputs.');
      return;
    }

    setIsSaving(true);
    try {
      await savePricingRules(rules);
      setIsDirty(false);
    } catch (err) {
      addToast('error', 'Failed to save pricing rules.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Discard unsaved changes and reload pricing from database?')) {
      setRules(pricingRules ? JSON.parse(JSON.stringify(pricingRules)) : []);
      setIsDirty(false);
      addToast('info', 'Reloaded saved pricing rules from database.');
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Fare Engine & Pricing Tariff Management
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Configure live per-km billing rates, daily minimums, driver allowances, and local city packages.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            onClick={handleReset}
            className="btn btn-outline btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <RotateCcw size={14} /> Reset Defaults
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn btn-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Save size={14} /> {isSaving ? 'Saving to Database...' : 'Save All Changes'}
          </button>
        </div>
      </div>

      {/* Pricing Cards per Category */}
      {isLoadingData && rules.length === 0 ? (
        <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
          <LoadingSpinner message="Loading pricing configuration from Supabase..." />
        </div>
      ) : rules.length === 0 ? (
        <div className="admin-card text-center" style={{ padding: '3.5rem 1.5rem' }}>
          <BadgePercent size={48} color="var(--primary)" style={{ margin: '0 auto 1rem', opacity: 0.85 }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
            No Pricing Rules Found
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
            Your Supabase <code style={{ color: 'var(--primary)' }}>public.pricing_rules</code> table is currently empty.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {rules.map((rule) => {
          const isActive = rule.isActive !== false;
          return (
            <div
              key={rule.category}
              className="admin-card"
              style={{
                padding: '1.75rem',
                opacity: isActive ? 1 : 0.75,
                border: isActive ? '1px solid var(--border-light)' : '1px dashed var(--border-dark)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isActive ? 'rgba(217, 119, 6, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isActive ? 'var(--primary)' : 'var(--text-muted)'
                    }}
                  >
                    <Car size={22} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)', margin: 0 }}>
                        {rule.category} Category
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleRuleChange(rule.category, 'isActive', !isActive)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: 0
                        }}
                        title={isActive ? 'Click to deactivate rule' : 'Click to activate rule'}
                      >
                        <span className={`badge ${isActive ? 'badge-success' : 'badge-outline'}`} style={{ fontSize: '0.75rem' }}>
                          {isActive ? '● Active' : '○ Inactive'}
                        </span>
                      </button>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {rule.category === 'Hatchback'
                        ? 'Maruti Swift / WagonR (4 Seater)'
                        : rule.category === 'Sedan'
                        ? 'Maruti Dzire / Hyundai Aura (4 Seater)'
                        : 'Toyota Innova Crysta / Ertiga (6-7 Seater)'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.8rem' }}>
                    Base Rate: ₹{rule.perKmRate}/Km
                  </span>
                </div>
              </div>

              {/* Core Outstation Tariff Inputs */}
              <h4 style={{ fontSize: '0.95rem', color: 'var(--secondary)', marginBottom: '1rem' }}>
                1. Outstation Tariff & Allowances
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">One-Way Rate (₹/Km)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="form-control"
                    value={rule.perKmRate}
                    onChange={(e) => handleRuleChange(rule.category, 'perKmRate', Number(e.target.value))}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Round-Trip Rate (₹/Km)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="form-control"
                    value={rule.roundTripPerKmRate}
                    onChange={(e) => handleRuleChange(rule.category, 'roundTripPerKmRate', Number(e.target.value))}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Daily Min. Limit (Km)</label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    className="form-control"
                    value={rule.minKmPerDay}
                    onChange={(e) => handleRuleChange(rule.category, 'minKmPerDay', Number(e.target.value))}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Driver Daily Bata (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    className="form-control"
                    value={rule.driverAllowancePerDay}
                    onChange={(e) => handleRuleChange(rule.category, 'driverAllowancePerDay', Number(e.target.value))}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Night Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    className="form-control"
                    value={rule.nightAllowance}
                    onChange={(e) => handleRuleChange(rule.category, 'nightAllowance', Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Local Packages Config */}
              <h4 style={{ fontSize: '0.95rem', color: 'var(--secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={16} color="var(--primary)" /> 2. Local City Rental Packages
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {(rule.localPackages || []).map((pkg) => (
                  <div
                    key={pkg.id}
                    style={{
                      backgroundColor: 'var(--bg-main)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-light)'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--secondary)', marginBottom: '0.75rem' }}>
                      {pkg.hours} Hours / {pkg.includedKm} Km Package
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Package Price (₹)</label>
                        <input
                          type="number"
                          min="0"
                          step="100"
                          className="form-control"
                          value={pkg.price}
                          onChange={(e) => handlePackageChange(rule.category, pkg.id, 'price', Number(e.target.value))}
                        />
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Extra Hr Rate (₹)</label>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          className="form-control"
                          value={pkg.extraHourRate}
                          onChange={(e) => handlePackageChange(rule.category, pkg.id, 'extraHourRate', Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Floating Save Button Bar at bottom */}
      <div
        style={{
          marginTop: '2rem',
          padding: '1rem 1.5rem',
          backgroundColor: '#1E293B',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#FFFFFF'
        }}
      >
        <span style={{ fontSize: '0.9rem', color: '#94A3B8' }}>
          * Saved rates will immediately apply across the customer fare calculator and booking screens.
        </span>
        <button onClick={handleSave} disabled={isSaving} className="btn btn-primary">
          <Save size={16} /> {isSaving ? 'Saving...' : 'Save Pricing to Database'}
        </button>
      </div>
    </div>
  );
};


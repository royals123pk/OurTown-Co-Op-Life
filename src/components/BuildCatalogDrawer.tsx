import React, { useState } from 'react';
import { Building2, CheckCircle2, Lock, MapPin, X } from 'lucide-react';
import { BUILDINGS } from '../data/buildings';
import { CITY_PLOTS, DISTRICT_MAP, DISTRICTS } from '../data/districts';
import { BuildingCategory, CityPlot, CityRoomState, DistrictId } from '../types/game';

interface BuildCatalogDrawerProps {
  city: CityRoomState;
  preselectedPlot: CityPlot | null;
  onBuild: (defId: string, plotId: string) => void;
  onUnlockDistrict: (districtId: DistrictId) => void;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: BuildingCategory | 'all' | 'districts'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'districts', label: 'Districts' },
  { id: 'residential', label: 'Homes' },
  { id: 'food', label: 'Cafes & Food' },
  { id: 'commercial', label: 'Malls & Shops' },
  { id: 'education', label: 'Schools & Uni' },
  { id: 'healthcare', label: 'Hospitals' },
  { id: 'entertainment', label: 'Parks & Fun' },
  { id: 'civic', label: 'Civic' },
  { id: 'transit', label: 'Transit' },
  { id: 'corporate', label: 'IT & Corp' }
];

export const BuildCatalogDrawer: React.FC<BuildCatalogDrawerProps> = ({
  city,
  preselectedPlot,
  onBuild,
  onUnlockDistrict,
  onClose
}) => {
  const [tab, setTab] = useState<BuildingCategory | 'all' | 'districts'>(
    preselectedPlot?.suggestedCategory ?? 'all'
  );
  const [selectedPlotId, setSelectedPlotId] = useState<string>(preselectedPlot?.id ?? '');

  const availablePlots = CITY_PLOTS.filter(
    (p) =>
      city.unlockedDistricts.includes(p.district) &&
      !city.buildings.some((b) => b.plotId === p.id)
  );

  const filteredBuildings = BUILDINGS.filter((b) => {
    if (b.isCoupleHome) return false;
    if (tab === 'all') return true;
    return b.category === tab;
  });

  const pickPlotForBuilding = (suggestedDistrict: DistrictId, suggestedCat: BuildingCategory): string | null => {
    if (selectedPlotId && availablePlots.some((p) => p.id === selectedPlotId)) {
      return selectedPlotId;
    }
    const exactMatch = availablePlots.find(
      (p) => p.district === suggestedDistrict && p.suggestedCategory === suggestedCat
    );
    if (exactMatch) return exactMatch.id;
    const distMatch = availablePlots.find((p) => p.district === suggestedDistrict);
    if (distMatch) return distMatch.id;
    return availablePlots[0]?.id ?? null;
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <div className="font-display" style={{ fontSize: 19, fontWeight: 700 }}>
              {preselectedPlot ? `Build on ${preselectedPlot.label}` : 'Metropolitan Construction'}
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              {availablePlots.length} open plots ready • Cash: ${city.cash.toLocaleString()} • 💎 {city.diamonds}
            </div>
          </div>
          <button className="circle-btn" style={{ width: 34, height: 34 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="tabs-row">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`tab-chip ${tab === c.id ? 'active' : ''}`}
                onClick={() => setTab(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {tab !== 'districts' && availablePlots.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={15} color="#f43f5e" />
              <select
                className="input-field"
                style={{ padding: '7px 10px', fontSize: 12 }}
                value={selectedPlotId}
                onChange={(e) => setSelectedPlotId(e.target.value)}
              >
                <option value="">Auto-Pick Best Open Plot ({availablePlots.length} available)</option>
                {availablePlots.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} — {DISTRICT_MAP[p.district].name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {tab === 'districts' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {DISTRICTS.map((d) => {
                const unlocked = city.unlockedDistricts.includes(d.id);
                const canAfford = city.cash >= d.unlockCashCost && city.level >= d.unlockLevel;
                return (
                  <div key={d.id} className="card-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 999, background: d.color, display: 'inline-block' }} />
                        <strong style={{ fontSize: 14 }}>{d.name}</strong>
                        <span style={{ fontSize: 11, color: '#64748b' }}>• {d.subtitle}</span>
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: 12, color: '#475569' }}>{d.description}</p>
                    </div>
                    {unlocked ? (
                      <span style={{ color: '#059669', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={15} /> Unlocked
                      </span>
                    ) : (
                      <button
                        className="btn btn-emerald"
                        disabled={!canAfford}
                        onClick={() => onUnlockDistrict(d.id)}
                        style={{ whiteSpace: 'nowrap' }}
                      >
                        {city.level < d.unlockLevel ? `Lv.${d.unlockLevel}` : `$${d.unlockCashCost.toLocaleString()}`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {filteredBuildings.map((b) => {
                const districtUnlocked = city.unlockedDistricts.includes(b.district);
                const levelOk = city.level >= b.unlockLevel;
                const plotId = pickPlotForBuilding(b.district, b.category);
                const canAfford = city.cash >= b.cashCost && city.diamonds >= b.diamondCost;
                const canBuild = levelOk && canAfford && plotId !== null && (districtUnlocked || availablePlots.length > 0);
                const alreadyBuilt = city.buildings.filter((x) => x.defId === b.id).length;

                return (
                  <div key={b.id} className="card-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 12,
                              background: b.accentColor,
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Building2 size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13 }}>{b.name}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>
                              {DISTRICT_MAP[b.district].name} • Lv.{b.unlockLevel}+
                              {alreadyBuilt > 0 ? ` • Built x${alreadyBuilt}` : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                      <p style={{ margin: '6px 0', fontSize: 12, color: '#475569', lineHeight: 1.4 }}>{b.description}</p>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 11, fontWeight: 700, color: '#0f172a' }}>
                        {b.isRental ? (
                          <span style={{ background: '#ffe4e6', color: '#be123c', padding: '2px 8px', borderRadius: 999 }}>
                            🏠 {b.unitCount} Rental Units
                          </span>
                        ) : (
                          <span style={{ background: '#ecfdf5', color: '#047857', padding: '2px 8px', borderRadius: 999 }}>
                            +${b.baseIncomePerMin}/min
                          </span>
                        )}
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: 999 }}>
                          +{b.populationBoost} Citizens
                        </span>
                      </div>
                    </div>

                    <button
                      className="btn btn-rose"
                      disabled={!canBuild}
                      onClick={() => {
                        if (plotId) onBuild(b.id, plotId);
                      }}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 12 }}
                    >
                      {!levelOk ? (
                        <>
                          <Lock size={13} /> Unlocks at City Lv.{b.unlockLevel}
                        </>
                      ) : !plotId ? (
                        'Unlock More Districts for Plots'
                      ) : (
                        <>
                          Build • ${b.cashCost.toLocaleString()}
                          {b.diamondCost > 0 ? ` + 💎${b.diamondCost}` : ''}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

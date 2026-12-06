import React, { useState } from 'react';
import { ArrowUpCircle, Check, GraduationCap, Home, Sparkles, Wrench, X } from 'lucide-react';
import { BUILDING_MAP } from '../data/buildings';
import { FURNITURE_MAP, ROOM_FURNITURE } from '../data/tenants';
import { calculateUnitRentPerMin, getUpgradeCost } from '../engine/gameLogic';
import { CityRoomState, PlacedBuilding } from '../types/game';

interface BuildingInspectorModalProps {
  city: CityRoomState;
  building: PlacedBuilding;
  onClose: () => void;
  onUpgrade: (instanceId: string) => void;
  onRepair: (instanceId: string) => void;
  onCollect: (instanceId: string) => void;
  onFurnishUnit: (buildingId: string, unitIndex: number, furnitureId: string) => void;
  onChangeRent: (buildingId: string, unitIndex: number, rent: number) => void;
  onApproveApp: (appId: string) => void;
  onRejectApp: (appId: string) => void;
  onResolveRequest: (reqId: string) => void;
  onOpenCollege: () => void;
}

export const BuildingInspectorModal: React.FC<BuildingInspectorModalProps> = ({
  city,
  building,
  onClose,
  onUpgrade,
  onRepair,
  onCollect,
  onFurnishUnit,
  onChangeRent,
  onApproveApp,
  onRejectApp,
  onResolveRequest,
  onOpenCollege
}) => {
  const def = BUILDING_MAP[building.defId];
  const [tab, setTab] = useState<'overview' | 'units' | 'applicants' | 'requests'>('overview');
  const [activeUnitIdx, setActiveUnitIdx] = useState<number>(0);

  if (!def) return null;

  const buildingApps = city.applications.filter((a) => a.buildingInstanceId === building.instanceId);
  const buildingReqs = city.requests.filter((r) => r.buildingInstanceId === building.instanceId);
  const pendingRent = building.units.reduce((s, u) => s + u.pendingRent, 0);
  const totalPending = Math.round(building.uncollectedIncome + pendingRent);
  const upCost = getUpgradeCost(building.defId, building.level);
  const activeUnit = building.units[activeUnitIdx] ?? building.units[0];

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                background: def.accentColor,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Home size={20} />
            </div>
            <div>
              <div className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>
                {def.name} <span style={{ fontSize: 12, color: '#f43f5e' }}>Lv.{building.level}/{def.maxLevel}</span>
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Condition {Math.round(building.condition)}% • {def.isRental ? `${building.units.filter((u) => u.tenant).length}/${building.units.length} Occupied` : `+$${Math.round(def.baseIncomePerMin * (1 + (building.level - 1) * 0.25))}/min`}
              </div>
            </div>
          </div>
          <button className="circle-btn" style={{ width: 34, height: 34 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {def.isRental && (
            <div className="tabs-row">
              <button className={`tab-chip ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
                Overview
              </button>
              <button className={`tab-chip ${tab === 'units' ? 'active' : ''}`} onClick={() => setTab('units')}>
                Rooms & Tenants ({building.units.length})
              </button>
              <button className={`tab-chip ${tab === 'applicants' ? 'active' : ''}`} onClick={() => setTab('applicants')}>
                Applications ({buildingApps.length})
              </button>
              <button className={`tab-chip ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
                Requests ({buildingReqs.length})
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <>
              <div className="card-box">
                <p style={{ margin: '0 0 10px', fontSize: 13, color: '#334155' }}>{def.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  <span>Facility Maintenance</span>
                  <span>{Math.round(building.condition)}%</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.round(building.condition)}%`,
                      background: building.condition > 70 ? '#10b981' : '#f59e0b'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  className="btn btn-emerald"
                  disabled={totalPending <= 0}
                  onClick={() => onCollect(building.instanceId)}
                >
                  Collect ${totalPending.toLocaleString()}
                </button>
                <button
                  className="btn btn-slate"
                  disabled={building.condition >= 99}
                  onClick={() => onRepair(building.instanceId)}
                >
                  <Wrench size={15} /> Maintain (${Math.max(80, Math.round((100 - building.condition) * 4))})
                </button>
              </div>

              <div className="card-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>
                    {building.level >= def.maxLevel
                      ? 'Maximum Tier Reached!'
                      : `Next Upgrade: ${def.upgradeNotes[building.level - 1] ?? 'Modern Expansion'}`}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    Boosts rent, business income, and citizen capacity.
                  </div>
                </div>
                {building.level < def.maxLevel && (
                  <button
                    className="btn btn-rose"
                    disabled={city.cash < upCost.cash || city.diamonds < upCost.diamonds}
                    onClick={() => onUpgrade(building.instanceId)}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    <ArrowUpCircle size={15} /> ${upCost.cash.toLocaleString()}
                    {upCost.diamonds > 0 ? ` + 💎${upCost.diamonds}` : ''}
                  </button>
                )}
              </div>

              {def.isCollege && (
                <button className="btn btn-sky" onClick={onOpenCollege}>
                  <GraduationCap size={17} /> Open University Campus Life Dashboard
                </button>
              )}
            </>
          )}

          {tab === 'units' && activeUnit && (
            <>
              <div className="tabs-row">
                {building.units.map((u) => (
                  <button
                    key={u.unitIndex}
                    className={`tab-chip ${activeUnit.unitIndex === u.unitIndex ? 'active' : ''}`}
                    onClick={() => setActiveUnitIdx(u.unitIndex)}
                  >
                    {u.roomName} {u.tenant ? '👤' : '🔓'}
                  </button>
                ))}
              </div>

              <div className="card-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ fontSize: 15 }}>{activeUnit.roomName}</strong>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      Comfort: {activeUnit.comfortScore}/100 • Satisfaction: {activeUnit.satisfaction}%
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: '#059669', fontSize: 14 }}>
                      ${activeUnit.tenant ? calculateUnitRentPerMin(activeUnit, building.level) : activeUnit.rentPrice}/min
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      Pending: ${Math.round(activeUnit.pendingRent)}
                    </div>
                  </div>
                </div>

                {activeUnit.tenant ? (
                  <div style={{ background: '#ffffff', padding: 12, borderRadius: 14, border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 14 }}>{activeUnit.tenant.name} ({activeUnit.tenant.age})</strong>
                      <span style={{ fontSize: 11, background: '#ffe4e6', color: '#be123c', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>
                        {activeUnit.tenant.occupation}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                      <strong>Personality:</strong> {activeUnit.tenant.personality} • <strong>Budget:</strong> ${activeUnit.tenant.maxRentBudget}/min
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      {activeUnit.tenant.familyBackground} {activeUnit.tenant.lifestyle}
                    </div>
                  </div>
                ) : (
                  <div style={{ background: '#fef3c7', color: '#92400e', padding: 10, borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
                    Vacant room! Check the <strong>Applications</strong> tab to approve a tenant.
                  </div>
                )}

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                    <span>Set Monthly Rent Price</span>
                    <span>${activeUnit.rentPrice}/min</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={800}
                    step={20}
                    value={activeUnit.rentPrice}
                    onChange={(e) => onChangeRent(building.instanceId, activeUnit.unitIndex, Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 6 }}>
                    Furnish & Decorate Room ({activeUnit.furnitureIds.length}/{ROOM_FURNITURE.length})
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 6 }}>
                    {ROOM_FURNITURE.map((f) => {
                      const placed = activeUnit.furnitureIds.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          className={`btn ${placed ? 'btn-emerald' : 'btn-slate'}`}
                          disabled={placed || city.cash < f.cashCost || city.diamonds < f.diamondCost}
                          onClick={() => onFurnishUnit(building.instanceId, activeUnit.unitIndex, f.id)}
                          style={{ justifyContent: 'space-between', padding: '8px 10px', fontSize: 11 }}
                        >
                          <span>{f.icon} {f.name}</span>
                          <span>{placed ? <Check size={13} /> : `$${f.cashCost}`}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'applicants' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {buildingApps.length === 0 ? (
                <div className="card-box" style={{ textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                  No pending applications right now. New prospective tenants arrive automatically when rooms are vacant!
                </div>
              ) : (
                buildingApps.map((app) => (
                  <div key={app.id} className="card-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ fontSize: 14 }}>{app.tenant.name}</strong>
                        <span style={{ fontSize: 12, color: '#64748b', marginLeft: 6 }}>
                          {app.tenant.occupation} • {app.tenant.personality}
                        </span>
                      </div>
                      <span style={{ fontWeight: 800, color: '#059669', fontSize: 13 }}>
                        Offers ${app.offeredRent}/min
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#475569' }}>{app.message}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      {app.tenant.familyBackground} • {app.tenant.lifestyle}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-emerald" style={{ flex: 1 }} onClick={() => onApproveApp(app.id)}>
                        Approve Move-In (+$150 Fee)
                      </button>
                      <button className="btn btn-slate" onClick={() => onRejectApp(app.id)}>
                        Decline
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'requests' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {buildingReqs.length === 0 ? (
                <div className="card-box" style={{ textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                  <Sparkles size={18} /> All tenants are happy! No open complaints or maintenance requests.
                </div>
              ) : (
                buildingReqs.map((req) => (
                  <div key={req.id} className="card-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: req.kind === 'complaint' ? '#fee2e2' : '#e0f2fe', color: req.kind === 'complaint' ? '#b91c1c' : '#0369a1' }}>
                          {req.kind.toUpperCase()}
                        </span>
                        <strong style={{ fontSize: 13 }}>{req.title}</strong>
                      </div>
                      <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                        From <strong>{req.tenantName}</strong>: {req.description}
                      </div>
                    </div>
                    <button className="btn btn-emerald" style={{ whiteSpace: 'nowrap' }} onClick={() => onResolveRequest(req.id)}>
                      Resolve (+${req.rewardCash} & 💎{req.rewardDiamonds})
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
void FURNITURE_MAP;

import React from 'react';
import { GraduationCap, PartyPopper, Users, X } from 'lucide-react';
import { CAMPUS_FESTIVALS, COLLEGE_FACILITIES, STUDENT_CLUBS } from '../data/college';
import { CityRoomState } from '../types/game';

interface CollegeCampusModalProps {
  city: CityRoomState;
  onUpgradeFacility: (key: keyof CityRoomState['college']['facilities']) => void;
  onJoinClub: (clubId: string) => void;
  onStartFestival: (festId: string) => void;
  onClose: () => void;
}

export const CollegeCampusModal: React.FC<CollegeCampusModalProps> = ({
  city,
  onUpgradeFacility,
  onJoinClub,
  onStartFestival,
  onClose
}) => {
  const { college } = city;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, #dbeafe, #eff6ff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={22} />
            </div>
            <div>
              <div className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>
                Metro Tech University Campus
              </div>
              <div style={{ fontSize: 12, color: '#1e40af' }}>
                {college.unlocked
                  ? `${college.studentCount} Active Students • Campus Rating ${college.campusRating}/100`
                  : 'Build Metro Tech University Campus in University Heights to unlock!'}
              </div>
            </div>
          </div>
          <button className="circle-btn" style={{ width: 34, height: 34 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {!college.unlocked ? (
            <div className="card-box" style={{ textAlign: 'center', padding: 24 }}>
              <div style={{ fontSize: 40 }}>🎓🏛️</div>
              <h3 style={{ margin: '8px 0 4px' }}>Campus Not Yet Constructed</h3>
              <p style={{ fontSize: 13, color: '#475569' }}>
                Reach City Level 7, unlock <strong>University Heights</strong>, and build <strong>Metro Tech University Campus</strong> from the Build Menu to manage classrooms, libraries, labs, hostels, clubs, and campus festivals!
              </p>
            </div>
          ) : (
            <>
              {college.activeFestival && (
                <div className="card-box" style={{ background: '#fef3c7', borderColor: '#fbbf24', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>🎆 Live Festival: {college.activeFestival.name}</strong>
                    <div style={{ fontSize: 12, color: '#92400e' }}>
                      City Income Multiplier: {college.activeFestival.boostMultiplier}x
                    </div>
                  </div>
                  <PartyPopper size={22} color="#d97706" />
                </div>
              )}

              <div>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8 }}>Campus Facilities</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
                  {COLLEGE_FACILITIES.map((fac) => {
                    const lvl = college.facilities[fac.key];
                    const cost = Math.round(fac.baseUpgradeCost * (0.8 + lvl * 0.55));
                    return (
                      <div key={fac.key} className="card-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong style={{ fontSize: 13 }}>{fac.icon} {fac.name}</strong>
                            <span style={{ fontSize: 11, fontWeight: 800, color: '#2563eb' }}>Lv.{lvl}/5</span>
                          </div>
                          <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{fac.description}</div>
                        </div>
                        <button
                          className="btn btn-sky"
                          disabled={lvl >= 5 || city.cash < cost}
                          onClick={() => onUpgradeFacility(fac.key)}
                          style={{ padding: '7px 10px', fontSize: 12 }}
                        >
                          {lvl >= 5 ? 'Max Level' : `Upgrade • $${cost.toLocaleString()}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={15} /> Student Clubs & Organizations
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STUDENT_CLUBS.map((club) => {
                    const active = college.activeClubs.includes(club.id);
                    return (
                      <button
                        key={club.id}
                        className={`btn ${active ? 'btn-emerald' : 'btn-slate'}`}
                        disabled={active || city.cash < club.costCash}
                        onClick={() => onJoinClub(club.id)}
                        style={{ fontSize: 12, padding: '8px 12px' }}
                      >
                        {club.icon} {club.name} {active ? '✓' : `($${club.costCash})`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8 }}>Host College Festivals</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {CAMPUS_FESTIVALS.map((fest) => (
                    <div key={fest.id} className="card-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div>
                        <strong style={{ fontSize: 13 }}>{fest.icon} {fest.name}</strong>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {fest.boostMultiplier}x City Income Boost for {fest.durationSec}s + 💎6 Bonus
                        </div>
                      </div>
                      <button
                        className="btn btn-rose"
                        disabled={Boolean(college.activeFestival) || city.cash < fest.costCash}
                        onClick={() => onStartFestival(fest.id)}
                      >
                        Host • ${fest.costCash.toLocaleString()}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Award, CheckCircle2, Trophy, X } from 'lucide-react';
import { ALL_MISSIONS } from '../data/missions';
import { getMissionProgress } from '../engine/gameLogic';
import { CityRoomState, MissionDefinition } from '../types/game';

interface MissionsModalProps {
  city: CityRoomState;
  onClaim: (missionId: string) => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({ city, onClaim, onClose }) => {
  const [filter, setFilter] = useState<MissionDefinition['kind'] | 'all'>('milestone');

  const visible = ALL_MISSIONS.filter((m) => (filter === 'all' ? true : m.kind === filter));

  // Put claimable missions first, then active incomplete, then already claimed
  const sorted = [...visible].sort((a, b) => {
    const aClaimed = city.missions.claimedIds.includes(a.id) ? 2 : 0;
    const bClaimed = city.missions.claimedIds.includes(b.id) ? 2 : 0;
    const aReady = !aClaimed && getMissionProgress(city, a).completed ? -1 : 0;
    const bReady = !bClaimed && getMissionProgress(city, b).completed ? -1 : 0;
    return aClaimed + aReady - (bClaimed + bReady);
  });

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, #fef3c7, #fffbeb)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: '#f59e0b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={20} />
            </div>
            <div>
              <div className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>
                City Missions & Projects ({city.missions.claimedIds.length}/{ALL_MISSIONS.length})
              </div>
              <div style={{ fontSize: 12, color: '#92400e' }}>
                Level {city.level}/10 Metropolis Progression • {ALL_MISSIONS.length} Total Missions
              </div>
            </div>
          </div>
          <button className="circle-btn" style={{ width: 34, height: 34 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="tabs-row">
            <button className={`tab-chip ${filter === 'milestone' ? 'active' : ''}`} onClick={() => setFilter('milestone')}>
              Lv 1-10 Milestones
            </button>
            <button className={`tab-chip ${filter === 'project' ? 'active' : ''}`} onClick={() => setFilter('project')}>
              City Projects
            </button>
            <button className={`tab-chip ${filter === 'daily' ? 'active' : ''}`} onClick={() => setFilter('daily')}>
              Daily
            </button>
            <button className={`tab-chip ${filter === 'weekly' ? 'active' : ''}`} onClick={() => setFilter('weekly')}>
              Weekly
            </button>
            <button className={`tab-chip ${filter === 'achievement' ? 'active' : ''}`} onClick={() => setFilter('achievement')}>
              Achievements
            </button>
            <button className={`tab-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              All ({ALL_MISSIONS.length})
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sorted.slice(0, 60).map((m) => {
              const prog = getMissionProgress(city, m);
              const claimed = city.missions.claimedIds.includes(m.id);
              const pct = Math.min(100, Math.round((prog.current / prog.target) * 100));

              return (
                <div
                  key={m.id}
                  className="card-box"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    background: claimed ? '#f1f5f9' : prog.completed ? '#ecfdf5' : '#ffffff',
                    borderColor: prog.completed && !claimed ? '#34d399' : '#e2e8f0'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Award size={14} color={claimed ? '#94a3b8' : '#f59e0b'} />
                      <strong style={{ fontSize: 13 }}>{m.title}</strong>
                    </div>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{m.description}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <div className="progress-track" style={{ flex: 1, height: 6 }}>
                        <div className="progress-fill" style={{ width: `${pct}%`, background: prog.completed ? '#10b981' : '#f59e0b' }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>
                        {prog.current.toLocaleString()}/{prog.target.toLocaleString()}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#047857', fontWeight: 700, marginTop: 4 }}>
                      +${m.rewardCash.toLocaleString()} • +💎{m.rewardDiamonds} • +{m.rewardXp} XP
                    </div>
                  </div>

                  {claimed ? (
                    <span style={{ color: '#059669', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={15} /> Claimed
                    </span>
                  ) : (
                    <button
                      className="btn btn-emerald"
                      disabled={!prog.completed}
                      onClick={() => onClaim(m.id)}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {prog.completed ? 'Claim!' : 'In Progress'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

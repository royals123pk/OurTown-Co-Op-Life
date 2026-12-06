import React, { useState } from 'react';
import { Gift, Heart, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { BOND_UNLOCKS, COUPLE_GIFTS, RELATIONSHIP_TASKS } from '../data/relationship';
import { ChatMessage, CityRoomState } from '../types/game';

interface CoupleDashboardModalProps {
  city: CityRoomState;
  localUid: string;
  chatMessages: ChatMessage[];
  onRunTask: (taskId: string) => void;
  onSendGift: (giftId: string) => void;
  onSendChat: (text: string) => void;
  onTriggerPoseAnim: (kind: 'wave' | 'hug' | 'highfive' | 'dance' | 'celebrate') => void;
  onClose: () => void;
}

export const CoupleDashboardModal: React.FC<CoupleDashboardModalProps> = ({
  city,
  localUid,
  chatMessages,
  onRunTask,
  onSendGift,
  onSendChat,
  onTriggerPoseAnim,
  onClose
}) => {
  const [tab, setTab] = useState<'tasks' | 'gifts' | 'chat' | 'memories'>('tasks');
  const [chatInput, setChatInput] = useState('');
  const now = Date.now();

  const members = Object.values(city.members);
  const partner = members.find((m) => m.uid !== localUid);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, #ffe4e6, #fce7f3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: '#f43f5e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={20} fill="#fff" />
            </div>
            <div>
              <div className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>
                Couple Life & Bond Lv.{city.relationship.bondLevel}
              </div>
              <div style={{ fontSize: 12, color: '#9f1239' }}>
                {partner ? `Connected with ${partner.name}` : `Invite partner with code ${city.roomCode}`} • Understanding {city.relationship.understandingScore}%
              </div>
            </div>
          </div>
          <button className="circle-btn" style={{ width: 34, height: 34 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {/* Couple Actions Bar */}
          <div className="card-box" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
              <span>Bond XP: {city.relationship.bondXp}</span>
              <span>Dates: {city.relationship.datesCompleted} • Gifts: {city.relationship.giftsSent}</span>
            </div>
            <div className="progress-track" style={{ marginBottom: 10 }}>
              <div className="progress-fill" style={{ width: `${Math.min(100, (city.relationship.bondXp % 250) / 2.5)}%` }} />
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {BOND_UNLOCKS.map((u) => {
                const unlocked = city.relationship.bondLevel >= u.level;
                return (
                  <button
                    key={u.interaction}
                    className={`btn ${unlocked ? 'btn-rose' : 'btn-slate'}`}
                    disabled={!unlocked}
                    onClick={() => onTriggerPoseAnim(u.interaction as 'wave' | 'hug' | 'highfive' | 'dance' | 'celebrate')}
                    style={{ padding: '6px 10px', fontSize: 11, textTransform: 'capitalize' }}
                    title={u.reward}
                  >
                    {unlocked ? `✨ ${u.interaction}` : `🔒 Lv.${u.level} ${u.interaction}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="tabs-row">
            <button className={`tab-chip ${tab === 'tasks' ? 'active' : ''}`} onClick={() => setTab('tasks')}>
              Couple Tasks & Dates
            </button>
            <button className={`tab-chip ${tab === 'gifts' ? 'active' : ''}`} onClick={() => setTab('gifts')}>
              <Gift size={12} /> Send Gifts
            </button>
            <button className={`tab-chip ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>
              <MessageCircle size={12} /> Private Chat ({chatMessages.length})
            </button>
            <button className={`tab-chip ${tab === 'memories' ? 'active' : ''}`} onClick={() => setTab('memories')}>
              Memories
            </button>
          </div>

          {tab === 'tasks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {RELATIONSHIP_TASKS.map((t) => {
                const locked = city.relationship.bondLevel < t.minBondLevel;
                const readyAt = city.relationship.taskCooldowns[t.id] ?? 0;
                const waitSec = Math.max(0, Math.ceil((readyAt - now) / 1000));
                return (
                  <div key={t.id} className="card-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>
                        {t.icon} {t.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{t.description}</div>
                      <div style={{ fontSize: 11, color: '#e11d48', fontWeight: 700, marginTop: 3 }}>
                        +{t.bondXp} Bond XP • +${t.rewardCash} • +💎{t.rewardDiamonds}
                      </div>
                    </div>
                    <button
                      className="btn btn-rose"
                      disabled={locked || waitSec > 0}
                      onClick={() => onRunTask(t.id)}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {locked ? `Bond Lv.${t.minBondLevel}` : waitSec > 0 ? `${waitSec}s` : 'Do Together'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'gifts' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {COUPLE_GIFTS.map((g) => (
                <div key={g.id} className="card-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 28 }}>{g.icon}</div>
                    <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>{g.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>+{g.bondXp} Bond XP & Understanding</div>
                  </div>
                  <button
                    className="btn btn-rose"
                    disabled={city.cash < g.cashCost || city.diamonds < g.diamondCost}
                    onClick={() => onSendGift(g.id)}
                  >
                    Send • ${g.cashCost}{g.diamondCost > 0 ? ` + 💎${g.diamondCost}` : ''}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'chat' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card-box" style={{ height: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, background: '#f1f5f9' }}>
                {chatMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#64748b', fontSize: 12, marginTop: 70 }}>
                    Say hello to your partner! Messages sync live between both phones.
                  </div>
                ) : (
                  chatMessages.map((m) => {
                    const isMe = m.senderUid === localUid;
                    return (
                      <div
                        key={m.id}
                        style={{
                          alignSelf: isMe ? 'flex-end' : 'flex-start',
                          maxWidth: '80%',
                          background: m.kind === 'gift' ? '#ffe4e6' : isMe ? '#0ea5e9' : '#ffffff',
                          color: m.kind === 'gift' ? '#9f1239' : isMe ? '#ffffff' : '#0f172a',
                          padding: '8px 12px',
                          borderRadius: 14,
                          fontSize: 12,
                          boxShadow: '0 2px 6px rgba(15,23,42,0.08)'
                        }}
                      >
                        <div style={{ fontSize: 10, opacity: 0.8, fontWeight: 700 }}>{m.senderName}</div>
                        <div>{m.text}</div>
                      </div>
                    );
                  })
                )}
              </div>
              <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input-field"
                  placeholder="Write a sweet message..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="btn btn-rose">
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}

          {tab === 'memories' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {city.relationship.recentMemories.map((mem) => (
                <div key={mem.id} className="card-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      <Sparkles size={13} color="#f43f5e" /> {mem.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>By {mem.actorName}</div>
                  </div>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    {new Date(mem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

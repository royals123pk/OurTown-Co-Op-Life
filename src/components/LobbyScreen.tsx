import React, { useState } from 'react';
import { Heart, Settings, Sparkles, Users, Wifi, X } from 'lucide-react';
import { AvatarConfig, ConnectionMode, FirebaseCustomConfig } from '../types/game';
import {
  getSavedFirebaseConfig,
  getSavedWsRelayUrl,
  resetFirebaseBundle,
  saveCustomFirebaseConfig,
  saveWsRelayUrl
} from '../services/firebaseClient';
import { multiplayerService } from '../services/multiplayerService';

interface LobbyScreenProps {
  onCreateCity: (
    profile: { name: string; birthday: string; avatar: AvatarConfig },
    cityName: string
  ) => Promise<void>;
  onJoinCity: (
    roomCode: string,
    profile: { name: string; birthday: string; avatar: AvatarConfig }
  ) => Promise<void>;
}

const SKIN_OPTIONS = ['#fde2cc', '#f9d6b8', '#f0c097', '#d89b6c', '#b47448', '#7d4a2d'];
const HAIR_STYLES: AvatarConfig['hairStyle'][] = ['crop', 'bob', 'ponytail', 'curly', 'buns', 'fade'];
const HAIR_COLORS = ['#1e293b', '#451a03', '#b45309', '#ec4899', '#3b82f6'];
const OUTFIT_STYLES: AvatarConfig['outfitStyle'][] = ['casual', 'business', 'sporty', 'hoodie', 'college', 'evening'];
const OUTFIT_COLORS = ['#fb7185', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#e11d48'];
const ACCESSORIES: AvatarConfig['accessory'][] = ['none', 'glasses', 'cap', 'headphones'];

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ onCreateCity, onJoinCity }) => {
  const [name, setName] = useState(() => localStorage.getItem('ourtown_player_name') || 'Alex');
  const [birthday, setBirthday] = useState(() => localStorage.getItem('ourtown_player_bday') || '06-15');
  const [cityName, setCityName] = useState('Blossom Metro');
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCloudModal, setShowCloudModal] = useState(false);

  const [avatar, setAvatar] = useState<AvatarConfig>({
    skinTone: '#f9d6b8',
    hairStyle: 'crop',
    hairColor: '#1e293b',
    outfitStyle: 'casual',
    outfitColor: '#fb7185',
    pantsColor: '#1e293b',
    accessory: 'none'
  });

  // Cloud Settings Form
  const savedFb = getSavedFirebaseConfig();
  const [fbJsonInput, setFbJsonInput] = useState(savedFb ? JSON.stringify(savedFb, null, 2) : '');
  const [wsInput, setWsInput] = useState(getSavedWsRelayUrl());
  const [modeBadge, setModeBadge] = useState<ConnectionMode>(multiplayerService.detectPreferredMode());

  const lastCode = multiplayerService.getLastRoomCode();

  const handleSaveCloudSettings = async () => {
    setError(null);
    try {
      if (fbJsonInput.trim()) {
        const parsed = JSON.parse(fbJsonInput) as FirebaseCustomConfig;
        if (!parsed.apiKey || !parsed.projectId || !parsed.databaseURL) {
          throw new Error('Firebase config must include apiKey, projectId, and databaseURL.');
        }
        saveCustomFirebaseConfig(parsed);
      } else {
        saveCustomFirebaseConfig(null);
      }
      saveWsRelayUrl(wsInput);
      await resetFirebaseBundle();
      setModeBadge(multiplayerService.detectPreferredMode());
      setShowCloudModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid configuration.');
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Please enter your character name.');
      return;
    }
    setBusy(true);
    setError(null);
    localStorage.setItem('ourtown_player_name', name.trim());
    localStorage.setItem('ourtown_player_bday', birthday);
    try {
      await onCreateCity({ name: name.trim(), birthday, avatar }, cityName.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create city.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (overrideCode?: string) => {
    const codeToUse = (overrideCode ?? joinCode).trim();
    if (!name.trim()) {
      setError('Please enter your character name.');
      return;
    }
    if (!/^\d{6}$/.test(codeToUse)) {
      setError('Enter a 6-digit invitation code from your partner.');
      return;
    }
    setBusy(true);
    setError(null);
    localStorage.setItem('ourtown_player_name', name.trim());
    localStorage.setItem('ourtown_player_bday', birthday);
    try {
      await onJoinCity(codeToUse, { name: name.trim(), birthday, avatar });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join city.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lobby-screen">
      <div className="lobby-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#ffe4e6', color: '#e11d48', padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>
              <Sparkles size={13} /> MODERN METROPOLITAN LIFE SIM
            </div>
            <h1 className="font-display" style={{ margin: '8px 0 2px', fontSize: 30, color: '#0f172a' }}>
              OurTown 2.0
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
              Build apartments, malls, campuses & your shared life across two phones.
            </p>
          </div>
          <button
            className="pill pill-btn"
            onClick={() => setShowCloudModal(true)}
            title="Configure Firebase or WebSocket Server"
          >
            <Settings size={15} />
            <span style={{ fontSize: 11, textTransform: 'uppercase' }}>{modeBadge}</span>
          </button>
        </div>

        {/* Character Profile Builder */}
        <div className="card-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: '#1e293b' }}>1. Customize Your 3D Cartoon Character</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 8 }}>
            <input
              className="input-field"
              placeholder="Your Name"
              maxLength={16}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="input-field"
              placeholder="MM-DD"
              maxLength={5}
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              title="Birthday (MM-DD)"
            />
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Skin:</span>
            {SKIN_OPTIONS.map((c) => (
              <button
                key={c}
                onClick={() => setAvatar({ ...avatar, skinTone: c })}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  background: c,
                  border: avatar.skinTone === c ? '3px solid #0f172a' : '1px solid #cbd5e1',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Outfit:</span>
            {OUTFIT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setAvatar({ ...avatar, outfitColor: c })}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  background: c,
                  border: avatar.outfitColor === c ? '3px solid #0f172a' : '1px solid #cbd5e1',
                  cursor: 'pointer'
                }}
              />
            ))}
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginLeft: 4 }}>Hair:</span>
            {HAIR_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setAvatar({ ...avatar, hairColor: c })}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  background: c,
                  border: avatar.hairColor === c ? '3px solid #f43f5e' : '1px solid #cbd5e1',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            <select
              className="input-field"
              style={{ padding: '8px 10px', fontSize: 12 }}
              value={avatar.hairStyle}
              onChange={(e) => setAvatar({ ...avatar, hairStyle: e.target.value as AvatarConfig['hairStyle'] })}
            >
              {HAIR_STYLES.map((s) => (
                <option key={s} value={s}>Hair: {s}</option>
              ))}
            </select>
            <select
              className="input-field"
              style={{ padding: '8px 10px', fontSize: 12 }}
              value={avatar.outfitStyle}
              onChange={(e) => setAvatar({ ...avatar, outfitStyle: e.target.value as AvatarConfig['outfitStyle'] })}
            >
              {OUTFIT_STYLES.map((s) => (
                <option key={s} value={s}>Style: {s}</option>
              ))}
            </select>
            <select
              className="input-field"
              style={{ padding: '8px 10px', fontSize: 12 }}
              value={avatar.accessory}
              onChange={(e) => setAvatar({ ...avatar, accessory: e.target.value as AvatarConfig['accessory'] })}
            >
              {ACCESSORIES.map((s) => (
                <option key={s} value={s}>Gear: {s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Create New Shared City */}
        <div className="card-box" style={{ display: 'flex', flexDirection: 'column', gap: 8, background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: '#9f1239', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Heart size={15} /> 2A. Create New Couple City (Get 6-Digit Code)
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input-field"
              placeholder="City Name (e.g. Blossom Metro)"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
            />
            <button className="btn btn-rose" disabled={busy} onClick={handleCreate} style={{ whiteSpace: 'nowrap' }}>
              {busy ? 'Creating...' : 'Create City'}
            </button>
          </div>
        </div>

        {/* Join Partner via 6-Digit Code */}
        <div className="card-box" style={{ display: 'flex', flexDirection: 'column', gap: 8, background: '#f0f9ff', borderColor: '#bae6fd' }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: '#0369a1', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Users size={15} /> 2B. Join Partner's Phone (6-Digit Code)
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input-field"
              placeholder="Enter 6-digit code (e.g. 482910)"
              maxLength={6}
              inputMode="numeric"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, ''))}
            />
            <button className="btn btn-sky" disabled={busy} onClick={() => handleJoin()} style={{ whiteSpace: 'nowrap' }}>
              {busy ? 'Joining...' : 'Join Partner'}
            </button>
          </div>
          {lastCode && (
            <button
              className="btn btn-slate"
              disabled={busy}
              onClick={() => handleJoin(lastCode)}
              style={{ fontSize: 12, padding: '7px 12px' }}
            >
              Resume Last City ({lastCode})
            </button>
          )}
        </div>

        {modeBadge === 'offline' && (
          <div style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', padding: '10px 12px', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span>
              <strong>Offline / Solo Mode active.</strong> Tap <em>Cloud Settings</em> to connect Firebase or LAN WebSocket for two-phone multiplayer.
            </span>
            <button className="btn btn-slate" style={{ padding: '6px 10px', fontSize: 11 }} onClick={() => setShowCloudModal(true)}>
              <Wifi size={13} /> Setup
            </button>
          </div>
        )}

        {error && (
          <div style={{ fontSize: 13, color: '#b91c1c', background: '#fee2e2', padding: '10px 12px', borderRadius: 14, fontWeight: 600 }}>
            {error}
          </div>
        )}
      </div>

      {showCloudModal && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <div style={{ fontWeight: 800, fontSize: 16 }}>Two-Phone Multiplayer Setup</div>
              <button className="circle-btn" style={{ width: 34, height: 34 }} onClick={() => setShowCloudModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
                Connect two separate Android phones either via <strong>Firebase</strong> (works anywhere over mobile data/Wi-Fi) or the built-in <strong>Node.js WebSocket Server</strong> (same Wi-Fi/LAN or cloud URL).
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, display: 'block', marginBottom: 4 }}>
                  Option A: Firebase Config JSON (from Firebase Console)
                </label>
                <textarea
                  className="input-field"
                  rows={5}
                  placeholder={'{\n  "apiKey": "...",\n  "authDomain": "...",\n  "databaseURL": "https://...-default-rtdb.firebaseio.com",\n  "projectId": "..."\n}'}
                  value={fbJsonInput}
                  onChange={(e) => setFbJsonInput(e.target.value)}
                  style={{ fontFamily: 'monospace', fontSize: 11 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, display: 'block', marginBottom: 4 }}>
                  Option B: WebSocket Relay Server URL (LAN / Cloud)
                </label>
                <input
                  className="input-field"
                  placeholder="ws://192.168.1.50:8787"
                  value={wsInput}
                  onChange={(e) => setWsInput(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn btn-slate" onClick={() => { setFbJsonInput(''); setWsInput(''); }}>
                  Clear
                </button>
                <button className="btn btn-emerald" onClick={handleSaveCloudSettings}>
                  Save & Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

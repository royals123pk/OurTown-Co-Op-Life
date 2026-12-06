import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Coins,
  Copy,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  LogOut,
  MapPin,
  SlidersHorizontal,
  Trophy,
  Users,
  Wifi,
  WifiOff
} from 'lucide-react';
import { BUILDING_MAP } from './data/buildings';
import { ALL_MISSIONS } from './data/missions';
import { BuildCatalogDrawer } from './components/BuildCatalogDrawer';
import { BuildingInspectorModal } from './components/BuildingInspectorModal';
import { CollegeCampusModal } from './components/CollegeCampusModal';
import { CoupleDashboardModal } from './components/CoupleDashboardModal';
import { LobbyScreen } from './components/LobbyScreen';
import { MissionsModal } from './components/MissionsModal';
import { WelcomeCelebrationModal } from './components/WelcomeCelebrationModal';
import { VirtualJoystick } from './components/VirtualJoystick';
import { CityCanvas } from './engine/CityCanvas';
import {
  approveRentalApplication,
  claimDailyReward,
  claimMissionReward,
  collectAllIncome,
  collectBuildingIncome,
  constructBuilding,
  furnishRentalUnit,
  getMissionProgress,
  launchCampusFestival,
  performRelationshipTask,
  rejectRentalApplication,
  repairBuilding,
  resolveTenantRequest,
  sendCoupleGift,
  setUnitRentPrice,
  tickCityEconomy,
  unlockDistrict,
  unlockStudentClub,
  upgradeBuilding,
  upgradeCollegeFacility
} from './engine/gameLogic';
import { multiplayerService } from './services/multiplayerService';
import {
  AvatarConfig,
  CharacterAnimState,
  ChatMessage,
  CityPlot,
  CityRoomState,
  ConnectionMode,
  ConnectionStatus,
  DistrictId,
  ExpressionType,
  GraphicsQuality,
  LivePlayerState,
  NpcSnapshot
} from './types/game';

export function App() {
  const [city, setCity] = useState<CityRoomState | null>(null);
  const [localUid, setLocalUid] = useState<string>(() => multiplayerService.getUid());
  const [connStatus, setConnStatus] = useState<ConnectionStatus>('disconnected');
  const [connMode, setConnMode] = useState<ConnectionMode>('offline');
  const [remotePose, setRemotePose] = useState<LivePlayerState | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Local player movement & animation state
  const [joystickVec, setJoystickVec] = useState({ x: 0, y: 0 });
  const [localAnim, setLocalAnim] = useState<CharacterAnimState>('idle');
  const [localExpr, setLocalExpr] = useState<ExpressionType>('happy');
  const [localBubble, setLocalBubble] = useState<string | undefined>(undefined);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('medium');
  const [cameraFocus, setCameraFocus] = useState<{ x: number; z: number; nonce: number } | null>(null);

  // Modals & Drawers
  const [showBuildDrawer, setShowBuildDrawer] = useState(false);
  const [preselectedPlot, setPreselectedPlot] = useState<CityPlot | null>(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [showCoupleModal, setShowCoupleModal] = useState(false);
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [showMissionsModal, setShowMissionsModal] = useState(false);
  const [selectedNpc, setSelectedNpc] = useState<NpcSnapshot | null>(null);
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const showBubble = useCallback((text: string) => {
    setLocalBubble(text);
    window.setTimeout(() => {
      setLocalBubble((prev) => (prev === text ? undefined : prev));
    }, 3500);
  }, []);

  const syncCallbacks = useMemo(
    () => ({
      onStateChange: (incoming: CityRoomState) => {
        setCity(incoming);
      },
      onRemotePose: (pose: LivePlayerState | null) => {
        setRemotePose(pose);
      },
      onChatHistory: (msgs: ChatMessage[]) => {
        setChatMessages(msgs);
      },
      onChatMessage: (msg: ChatMessage) => {
        setChatMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      },
      onInteraction: (ev: { fromName: string; kind: string; payload?: string }) => {
        showToast(`💖 ${ev.fromName} sent a ${ev.kind}! ${ev.payload ?? ''}`);
        setLocalExpr('love');
      },
      onStatusChange: (status: ConnectionStatus, mode: ConnectionMode, errorMsg?: string) => {
        setConnStatus(status);
        setConnMode(mode);
        if (errorMsg && status === 'reconnecting') {
          showToast(errorMsg);
        }
      }
    }),
    [showToast]
  );

  // Trigger Couple Welcome Celebration whenever both players have connected for the first time
  useEffect(() => {
    if (!city) return;
    if (city.coupleWelcomeClaimed && !city.coupleWelcomeShownTo.includes(localUid)) {
      setShowWelcomePopup(true);
    }
  }, [city, localUid]);

  // Economy & NPC passive simulation loop (ticks every 2 seconds)
  useEffect(() => {
    if (!city) return;
    const timer = window.setInterval(() => {
      setCity((prev) => {
        if (!prev) return prev;
        return tickCityEconomy(prev, 2);
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [Boolean(city)]);

  const commitCityUpdate = useCallback((next: CityRoomState, pushToRemote = true) => {
    setCity(next);
    if (pushToRemote) {
      multiplayerService.pushState(next).catch(() => {
        // local state kept; sync retries on next action
      });
    } else {
      multiplayerService.saveLocalRoom(next);
    }
  }, []);

  const handleCreateCity = async (
    profile: { name: string; birthday: string; avatar: AvatarConfig },
    cityName: string
  ) => {
    const res = await multiplayerService.createRoom(profile, cityName, syncCallbacks);
    setLocalUid(multiplayerService.getUid());
    setCity(res.state);
    setConnMode(res.mode);
    showToast(`City created! Share code ${res.roomCode} with your partner.`);
  };

  const handleJoinCity = async (
    code: string,
    profile: { name: string; birthday: string; avatar: AvatarConfig }
  ) => {
    const res = await multiplayerService.joinRoom(code, profile, syncCallbacks);
    setLocalUid(multiplayerService.getUid());
    setCity(res.state);
    setConnMode(res.mode);
    showToast(`Joined ${res.state.cityName}!`);
  };

  const handleClaimWelcome = () => {
    if (!city) return;
    setShowWelcomePopup(false);
    const updated: CityRoomState = {
      ...city,
      coupleWelcomeShownTo: city.coupleWelcomeShownTo.includes(localUid)
        ? city.coupleWelcomeShownTo
        : [...city.coupleWelcomeShownTo, localUid],
      version: city.version + 1
    };
    commitCityUpdate(updated);
    triggerTempAnim('celebrate', 'love', 'Home Sweet Villa! 💖');
  };

  const triggerTempAnim = (anim: CharacterAnimState, expr: ExpressionType, bubble?: string) => {
    setLocalAnim(anim);
    setLocalExpr(expr);
    if (bubble) showBubble(bubble);
    window.setTimeout(() => {
      setLocalAnim('idle');
      setLocalExpr('happy');
    }, 2800);
  };

  const localMember = city?.members[localUid];
  const localName = localMember?.name ?? 'Player';

  const handleBuild = (defId: string, plotId: string) => {
    if (!city) return;
    const res = constructBuilding(city, defId, plotId, localUid);
    if (res.error) {
      showToast(res.error);
      return;
    }
    commitCityUpdate(res.state);
    setShowBuildDrawer(false);
    setPreselectedPlot(null);
    const def = BUILDING_MAP[defId];
    showToast(`Constructed ${def?.name ?? 'Building'}!`);
    triggerTempAnim('celebrate', 'excited', `Built ${def?.name}!`);
  };

  const handleUnlockDistrict = (districtId: DistrictId) => {
    if (!city) return;
    const res = unlockDistrict(city, districtId);
    if (res.error) {
      showToast(res.error);
      return;
    }
    commitCityUpdate(res.state);
    showToast('New Metropolitan District Unlocked!');
  };

  const handleCollectAll = () => {
    if (!city) return;
    const res = collectAllIncome(city);
    if (res.collected <= 0) {
      showToast('No income ready yet—check back in a few seconds!');
      return;
    }
    commitCityUpdate(res.state);
    showToast(`Collected +$${res.collected.toLocaleString()} Cash!`);
  };

  const handleDailyReward = () => {
    if (!city) return;
    const res = claimDailyReward(city, localUid);
    if (res.error) {
      showToast(res.error);
      return;
    }
    commitCityUpdate(res.state);
    showToast(`Day ${res.streak} Bonus: +$${res.cash} Cash & +💎${res.diamonds}!`);
    triggerTempAnim('celebrate', 'excited', `Day ${res.streak} Reward!`);
  };

  const handleSendChat = async (text: string) => {
    if (!city) return;
    const msg: ChatMessage = {
      id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderUid: localUid,
      senderName: localName,
      text,
      kind: 'chat',
      timestamp: Date.now()
    };
    setChatMessages((prev) => [...prev, msg]);
    showBubble(text);
    await multiplayerService.sendChatMessage(msg);
  };

  const handleTriggerCoupleInteraction = async (kind: 'wave' | 'hug' | 'highfive' | 'dance' | 'celebrate') => {
    if (!city) return;
    triggerTempAnim(kind, 'love', kind === 'hug' ? 'Sending warm hug! 🤗' : `✨ ${kind}!`);
    await multiplayerService.sendInteraction({
      id: `int_${Date.now()}`,
      fromUid: localUid,
      fromName: localName,
      toUid: city.partnerId ?? 'partner',
      kind,
      timestamp: Date.now()
    });
  };

  if (!city) {
    return <LobbyScreen onCreateCity={handleCreateCity} onJoinCity={handleJoinCity} />;
  }

  const pendingIncomeTotal = Math.round(
    city.buildings.reduce(
      (sum, b) => sum + b.uncollectedIncome + b.units.reduce((us, u) => us + u.pendingRent, 0),
      0
    )
  );
  const claimableMissionsCount = ALL_MISSIONS.filter(
    (m) => !city.missions.claimedIds.includes(m.id) && getMissionProgress(city, m).completed
  ).length;
  const selectedBuilding = city.buildings.find((b) => b.instanceId === selectedBuildingId) ?? null;
  const hostName = city.members[city.hostId]?.name ?? 'Host';
  const partnerName = city.partnerId ? (city.members[city.partnerId]?.name ?? 'Partner') : 'Partner';

  return (
    <div className="game-shell">
      <CityCanvas
        city={city}
        localUid={localUid}
        localName={localName}
        localAvatar={
          localMember?.avatar ?? {
            skinTone: '#f9d6b8',
            hairStyle: 'crop',
            hairColor: '#1e293b',
            outfitStyle: 'casual',
            outfitColor: '#fb7185',
            pantsColor: '#1e293b',
            accessory: 'none'
          }
        }
        localAnim={localAnim}
        localExpression={localExpr}
        localBubbleText={localBubble}
        remotePose={remotePose}
        joystickVector={joystickVec}
        graphicsQuality={graphicsQuality}
        cameraFocusTarget={cameraFocus}
        onLocalPoseChange={(pose) => multiplayerService.pushPose(pose)}
        onSelectBuilding={(id) => setSelectedBuildingId(id)}
        onSelectPlot={(plot) => {
          setPreselectedPlot(plot);
          setShowBuildDrawer(true);
        }}
        onSelectNpc={(npc) => setSelectedNpc(npc)}
      />

      {/* TOP HUD */}
      <div className="hud-top">
        <div className="hud-group">
          <div className="pill pill-dark">
            <span style={{ color: '#fb7185' }}>Lv.{city.level}</span>
            <span>{city.cityName}</span>
            <span style={{ fontSize: 11, opacity: 0.75 }}>• {city.population} 👥</span>
          </div>

          <button
            className="pill pill-btn"
            onClick={() => {
              navigator.clipboard?.writeText(city.roomCode).catch(() => {});
              showToast(`Invite Code ${city.roomCode} copied! Share with partner.`);
            }}
            title="Copy 6-digit Room Code"
          >
            {connStatus === 'connected' ? <Wifi size={14} color="#059669" /> : <WifiOff size={14} color="#ef4444" />}
            <span>Code: {city.roomCode}</span>
            <Copy size={12} color="#64748b" />
          </button>
        </div>

        <div className="hud-group">
          <div className="pill pill-cash">
            <Coins size={15} />
            <span>${city.cash.toLocaleString()}</span>
          </div>
          <div className="pill pill-diamond">
            <Gem size={15} />
            <span>{city.diamonds}</span>
          </div>
          <button
            className="pill pill-btn"
            onClick={() => {
              const nextQ: GraphicsQuality =
                graphicsQuality === 'low' ? 'medium' : graphicsQuality === 'medium' ? 'high' : 'low';
              setGraphicsQuality(nextQ);
              showToast(`Graphics Quality: ${nextQ.toUpperCase()}`);
            }}
            title="Cycle Android Graphics Quality"
          >
            <SlidersHorizontal size={14} />
            <span style={{ fontSize: 11, textTransform: 'uppercase' }}>{graphicsQuality}</span>
          </button>
          <button
            className="pill pill-btn"
            onClick={() => {
              multiplayerService.disconnect();
              setCity(null);
            }}
            title="Leave City"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* RIGHT QUICK EMOTES & CAMERA SNAP */}
      <div className="emote-strip">
        <button className="circle-btn" onClick={() => handleTriggerCoupleInteraction('wave')} title="Wave">
          👋
        </button>
        <button className="circle-btn" onClick={() => handleTriggerCoupleInteraction('hug')} title="Send Hug">
          🤗
        </button>
        <button className="circle-btn" onClick={() => handleTriggerCoupleInteraction('dance')} title="Dance">
          💃
        </button>
        <button className="circle-btn" onClick={handleDailyReward} title="Daily Reward">
          <Gift size={18} color="#f43f5e" />
        </button>
        {remotePose && (
          <button
            className="circle-btn"
            onClick={() => setCameraFocus({ x: remotePose.x, z: remotePose.z, nonce: Date.now() })}
            title="Find Partner on Map"
          >
            <MapPin size={18} color="#0ea5e9" />
          </button>
        )}
      </div>

      {/* BOTTOM MOBILE CONTROLS & DOCK */}
      <div className="hud-bottom">
        <VirtualJoystick onChange={setJoystickVec} />

        <div className="dock-bar">
          <button
            className="dock-btn primary"
            onClick={() => {
              setPreselectedPlot(null);
              setShowBuildDrawer(true);
            }}
          >
            <Building2 size={18} />
            <span>Build</span>
          </button>

          <button className="dock-btn emerald" onClick={handleCollectAll}>
            <Coins size={18} />
            <span>Collect</span>
            {pendingIncomeTotal >= 20 && <span className="badge-dot">${Math.round(pendingIncomeTotal / 10) * 10}</span>}
          </button>

          <button className="dock-btn" onClick={() => setShowCoupleModal(true)}>
            <Heart size={18} color="#f43f5e" />
            <span>Couple</span>
            <span style={{ fontSize: 9, color: '#e11d48' }}>Bond {city.relationship.bondLevel}</span>
          </button>

          <button className="dock-btn" onClick={() => setShowCollegeModal(true)}>
            <GraduationCap size={18} color="#2563eb" />
            <span>Campus</span>
          </button>

          <button className="dock-btn" onClick={() => setShowMissionsModal(true)}>
            <Trophy size={18} color="#d97706" />
            <span>Missions</span>
            {claimableMissionsCount > 0 && <span className="badge-dot">{claimableMissionsCount}</span>}
          </button>
        </div>
      </div>

      {/* CONNECTION STATUS CHIP */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          bottom: 126,
          fontSize: 11,
          fontWeight: 700,
          background: 'rgba(15,23,42,0.72)',
          color: '#f8fafc',
          padding: '4px 10px',
          borderRadius: 999,
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 5
        }}
      >
        <Users size={12} />
        {remotePose ? `${remotePose.name} is online nearby` : connMode === 'offline' ? 'Solo / Local Mode' : 'Waiting for partner...'}
      </div>

      {/* NPC INSPECTOR CARD */}
      {selectedNpc && (
        <div
          style={{
            position: 'fixed',
            bottom: 92,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#ffffff',
            borderRadius: 20,
            padding: '12px 16px',
            boxShadow: '0 14px 40px rgba(15,23,42,0.28)',
            zIndex: 45,
            minWidth: 270,
            maxWidth: '90vw'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 14 }}>{selectedNpc.name}</strong>
            <button className="btn btn-slate" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => setSelectedNpc(null)}>
              Close
            </button>
          </div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
            {selectedNpc.occupation} • {selectedNpc.personality}
          </div>
          <div style={{ fontSize: 12, color: '#0f172a', marginTop: 6, fontWeight: 600 }}>
            📍 {selectedNpc.activity}
          </div>
        </div>
      )}

      {toast && <div className="toast-banner">{toast}</div>}

      {/* MODALS */}
      {showWelcomePopup && (
        <WelcomeCelebrationModal
          cityName={city.cityName}
          hostName={hostName}
          partnerName={partnerName}
          onClaim={handleClaimWelcome}
        />
      )}

      {showBuildDrawer && (
        <BuildCatalogDrawer
          city={city}
          preselectedPlot={preselectedPlot}
          onBuild={handleBuild}
          onUnlockDistrict={handleUnlockDistrict}
          onClose={() => {
            setShowBuildDrawer(false);
            setPreselectedPlot(null);
          }}
        />
      )}

      {selectedBuilding && (
        <BuildingInspectorModal
          city={city}
          building={selectedBuilding}
          onClose={() => setSelectedBuildingId(null)}
          onUpgrade={(id) => {
            const res = upgradeBuilding(city, id);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Building Upgraded!');
          }}
          onRepair={(id) => {
            const res = repairBuilding(city, id);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Facility restored to 100%!');
          }}
          onCollect={(id) => {
            const res = collectBuildingIncome(city, id);
            if (res.collected > 0) {
              commitCityUpdate(res.state);
              showToast(`Collected +$${res.collected.toLocaleString()}!`);
            }
          }}
          onFurnishUnit={(bId, uIdx, furnId) => {
            const res = furnishRentalUnit(city, bId, uIdx, furnId);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Room furnished! Rent value increased.');
          }}
          onChangeRent={(bId, uIdx, rent) => {
            commitCityUpdate(setUnitRentPrice(city, bId, uIdx, rent));
          }}
          onApproveApp={(appId) => {
            const res = approveRentalApplication(city, appId);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Tenant moved in! +$150 Signing Bonus');
          }}
          onRejectApp={(appId) => {
            commitCityUpdate(rejectRentalApplication(city, appId));
          }}
          onResolveRequest={(reqId) => {
            const res = resolveTenantRequest(city, reqId);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Tenant request resolved! Earned Cash & Diamonds.');
          }}
          onOpenCollege={() => {
            setSelectedBuildingId(null);
            setShowCollegeModal(true);
          }}
        />
      )}

      {showCoupleModal && (
        <CoupleDashboardModal
          city={city}
          localUid={localUid}
          chatMessages={chatMessages}
          onRunTask={(taskId) => {
            const res = performRelationshipTask(city, taskId, localName);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Couple task completed! Bond & Understanding increased 💖');
            triggerTempAnim('celebrate', 'love', 'Together forever! 💖');
          }}
          onSendGift={(giftId) => {
            const res = sendCoupleGift(city, giftId, localName);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast(`Sent ${res.giftName}!`);
            multiplayerService.sendChatMessage({
              id: `gift_${Date.now()}`,
              senderUid: localUid,
              senderName: localName,
              text: `🎁 ${res.giftName}: ${res.giftMessage}`,
              kind: 'gift',
              timestamp: Date.now()
            });
          }}
          onSendChat={handleSendChat}
          onTriggerPoseAnim={handleTriggerCoupleInteraction}
          onClose={() => setShowCoupleModal(false)}
        />
      )}

      {showCollegeModal && (
        <CollegeCampusModal
          city={city}
          onUpgradeFacility={(key) => {
            const res = upgradeCollegeFacility(city, key);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Campus facility upgraded!');
          }}
          onJoinClub={(clubId) => {
            const res = unlockStudentClub(city, clubId);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Student club launched!');
          }}
          onStartFestival={(festId) => {
            const res = launchCampusFestival(city, festId);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Campus Festival started! Income boosted!');
          }}
          onClose={() => setShowCollegeModal(false)}
        />
      )}

      {showMissionsModal && (
        <MissionsModal
          city={city}
          onClaim={(id) => {
            const res = claimMissionReward(city, id);
            if (res.error) return showToast(res.error);
            commitCityUpdate(res.state);
            showToast('Mission rewards claimed!');
          }}
          onClose={() => setShowMissionsModal(false)}
        />
      )}
    </div>
  );
}

export default App;

import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  Unsubscribe
} from 'firebase/firestore';
import {
  ref,
  set,
  onValue,
  onDisconnect,
  push
} from 'firebase/database';
import {
  ChatMessage,
  CityRoomState,
  ConnectionMode,
  ConnectionStatus,
  LivePlayerState,
  MultiplayerInteractionEvent,
  PlayerProfile
} from '../types/game';
import {
  applyPartnerJoinWelcome,
  createInitialCityRoomState
} from '../engine/gameLogic';
import {
  getSavedFirebaseConfig,
  getSavedWsRelayUrl,
  initFirebaseBundle
} from './firebaseClient';

const LOCAL_UID_KEY = 'ourtown_local_uid_v1';
const LOCAL_ROOM_PREFIX = 'ourtown_room_save_';

export function getOrCreateLocalUid(): string {
  let uid = localStorage.getItem(LOCAL_UID_KEY);
  if (!uid) {
    uid = `plr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(LOCAL_UID_KEY, uid);
  }
  return uid;
}

export function generateSixDigitCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export interface RoomSyncCallbacks {
  onStateChange: (state: CityRoomState) => void;
  onRemotePose: (pose: LivePlayerState | null) => void;
  onChatMessage: (msg: ChatMessage) => void;
  onChatHistory: (msgs: ChatMessage[]) => void;
  onInteraction: (event: MultiplayerInteractionEvent) => void;
  onStatusChange: (status: ConnectionStatus, mode: ConnectionMode, errorMsg?: string) => void;
}

export class MultiplayerService {
  private mode: ConnectionMode = 'offline';
  private roomCode: string | null = null;
  private uid: string = getOrCreateLocalUid();
  private callbacks: RoomSyncCallbacks | null = null;
  private unsubscribes: Array<() => void> = [];
  private ws: WebSocket | null = null;
  private wsReconnectTimer: number | null = null;
  private lastPoseSentAt = 0;
  private lastStateVersion = 0;

  getUid(): string {
    return this.uid;
  }

  getMode(): ConnectionMode {
    return this.mode;
  }

  detectPreferredMode(): ConnectionMode {
    if (getSavedFirebaseConfig()) return 'firebase';
    if (getSavedWsRelayUrl()) return 'websocket';
    return 'offline';
  }

  async createRoom(
    hostProfileInput: Omit<PlayerProfile, 'uid' | 'role' | 'joinedAt' | 'lastSeen'>,
    cityName: string,
    callbacks: RoomSyncCallbacks
  ): Promise<{ roomCode: string; state: CityRoomState; mode: ConnectionMode }> {
    this.disconnect();
    this.callbacks = callbacks;
    const preferred = this.detectPreferredMode();
    callbacks.onStatusChange('connecting', preferred);

    if (preferred === 'firebase') {
      try {
        const fb = await initFirebaseBundle();
        if (fb) {
          this.uid = fb.user.uid;
          const roomCode = await this.findAvailableFirebaseCode(fb.firestore);
          const hostProfile: PlayerProfile = {
            ...hostProfileInput,
            uid: this.uid,
            role: 'host',
            joinedAt: Date.now(),
            lastSeen: Date.now()
          };
          const initialState = createInitialCityRoomState(roomCode, hostProfile, cityName);
          await setDoc(doc(fb.firestore, 'rooms', roomCode), initialState);
          this.roomCode = roomCode;
          this.mode = 'firebase';
          this.lastStateVersion = initialState.version;
          this.attachFirebaseListeners(roomCode, fb);
          callbacks.onStatusChange('connected', 'firebase');
          return { roomCode, state: initialState, mode: 'firebase' };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Firebase connection failed';
        callbacks.onStatusChange('error', 'firebase', msg);
        throw new Error(msg);
      }
    }

    if (preferred === 'websocket') {
      const wsUrl = getSavedWsRelayUrl();
      const roomCode = generateSixDigitCode();
      const hostProfile: PlayerProfile = {
        ...hostProfileInput,
        uid: this.uid,
        role: 'host',
        joinedAt: Date.now(),
        lastSeen: Date.now()
      };
      const initialState = createInitialCityRoomState(roomCode, hostProfile, cityName);
      const joinedState = await this.connectWebSocketAndSend(wsUrl, {
        type: 'create_room',
        roomCode,
        initialState,
        uid: this.uid
      });
      this.roomCode = roomCode;
      this.mode = 'websocket';
      this.lastStateVersion = joinedState.version;
      callbacks.onStatusChange('connected', 'websocket');
      return { roomCode, state: joinedState, mode: 'websocket' };
    }

    // Offline / Local persistent mode
    const roomCode = generateSixDigitCode();
    const hostProfile: PlayerProfile = {
      ...hostProfileInput,
      uid: this.uid,
      role: 'host',
      joinedAt: Date.now(),
      lastSeen: Date.now()
    };
    const initialState = createInitialCityRoomState(roomCode, hostProfile, cityName);
    this.saveLocalRoom(initialState);
    this.roomCode = roomCode;
    this.mode = 'offline';
    this.lastStateVersion = initialState.version;
    callbacks.onStatusChange('connected', 'offline');
    return { roomCode, state: initialState, mode: 'offline' };
  }

  async joinRoom(
    roomCode: string,
    partnerInput: Omit<PlayerProfile, 'uid' | 'role' | 'joinedAt' | 'lastSeen'>,
    callbacks: RoomSyncCallbacks
  ): Promise<{ state: CityRoomState; mode: ConnectionMode }> {
    const cleanCode = roomCode.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      throw new Error('Please enter a valid 6-digit invitation code.');
    }

    this.disconnect();
    this.callbacks = callbacks;
    const preferred = this.detectPreferredMode();
    callbacks.onStatusChange('connecting', preferred);

    if (preferred === 'firebase') {
      const fb = await initFirebaseBundle();
      if (!fb) throw new Error('Firebase configuration missing.');
      this.uid = fb.user.uid;
      const roomRef = doc(fb.firestore, 'rooms', cleanCode);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) {
        callbacks.onStatusChange('error', 'firebase', `Room ${cleanCode} not found.`);
        throw new Error(`Room ${cleanCode} not found. Check the 6-digit code.`);
      }
      const existing = snap.data() as CityRoomState;
      const isExistingMember = existing.memberIds.includes(this.uid);
      if (!isExistingMember && existing.memberIds.length >= 2) {
        throw new Error('This couple room already has 2 connected players.');
      }

      const partnerProfile: PlayerProfile = {
        ...partnerInput,
        uid: this.uid,
        role: existing.hostId === this.uid ? 'host' : 'partner',
        joinedAt: existing.members[this.uid]?.joinedAt ?? Date.now(),
        lastSeen: Date.now()
      };

      const nextState = isExistingMember
        ? {
            ...existing,
            members: { ...existing.members, [this.uid]: partnerProfile },
            updatedAt: Date.now(),
            version: existing.version + 1
          }
        : applyPartnerJoinWelcome(existing, partnerProfile);

      await setDoc(roomRef, nextState);
      this.roomCode = cleanCode;
      this.mode = 'firebase';
      this.lastStateVersion = nextState.version;
      this.attachFirebaseListeners(cleanCode, fb);
      callbacks.onStatusChange('connected', 'firebase');
      return { state: nextState, mode: 'firebase' };
    }

    if (preferred === 'websocket') {
      const wsUrl = getSavedWsRelayUrl();
      const partnerProfile: PlayerProfile = {
        ...partnerInput,
        uid: this.uid,
        role: 'partner',
        joinedAt: Date.now(),
        lastSeen: Date.now()
      };
      const rawState = await this.connectWebSocketAndSend(wsUrl, {
        type: 'join_room',
        roomCode: cleanCode,
        partnerProfile,
        uid: this.uid
      });

      const isExistingMember = rawState.memberIds.includes(this.uid);
      const nextState = isExistingMember
        ? rawState
        : applyPartnerJoinWelcome(rawState, partnerProfile);

      if (!isExistingMember) {
        this.ws?.send(JSON.stringify({ type: 'state_sync', state: nextState }));
      }
      this.roomCode = cleanCode;
      this.mode = 'websocket';
      this.lastStateVersion = nextState.version;
      callbacks.onStatusChange('connected', 'websocket');
      return { state: nextState, mode: 'websocket' };
    }

    // Offline local room resume
    const localState = this.loadLocalRoom(cleanCode);
    if (!localState) {
      throw new Error(
        `No local room ${cleanCode} found. To connect two Android phones across devices, configure Firebase or WebSocket Server in Cloud Settings.`
      );
    }
    this.roomCode = cleanCode;
    this.mode = 'offline';
    this.lastStateVersion = localState.version;
    callbacks.onStatusChange('connected', 'offline');
    return { state: localState, mode: 'offline' };
  }

  private async findAvailableFirebaseCode(firestore: NonNullable<Awaited<ReturnType<typeof initFirebaseBundle>>>['firestore']): Promise<string> {
    for (let i = 0; i < 6; i++) {
      const candidate = generateSixDigitCode();
      const snap = await getDoc(doc(firestore, 'rooms', candidate));
      if (!snap.exists()) return candidate;
    }
    return generateSixDigitCode();
  }

  private attachFirebaseListeners(
    roomCode: string,
    fb: NonNullable<Awaited<ReturnType<typeof initFirebaseBundle>>>
  ): void {
    const unsubRoom: Unsubscribe = onSnapshot(
      doc(fb.firestore, 'rooms', roomCode),
      (snap) => {
        if (!snap.exists()) return;
        const incoming = snap.data() as CityRoomState;
        if (incoming.version > this.lastStateVersion) {
          this.lastStateVersion = incoming.version;
          this.callbacks?.onStateChange(incoming);
        }
      },
      (err) => {
        this.callbacks?.onStatusChange('reconnecting', 'firebase', err.message);
      }
    );

    const chatQuery = query(
      collection(fb.firestore, 'rooms', roomCode, 'chat'),
      orderBy('timestamp', 'asc'),
      limit(60)
    );
    const unsubChat = onSnapshot(chatQuery, (snapshot) => {
      const msgs: ChatMessage[] = [];
      snapshot.forEach((d) => msgs.push(d.data() as ChatMessage));
      this.callbacks?.onChatHistory(msgs);
    });

    const playersRef = ref(fb.rtdb, `rooms/${roomCode}/players`);
    const myPoseRef = ref(fb.rtdb, `rooms/${roomCode}/players/${this.uid}`);
    onDisconnect(myPoseRef).remove().catch(() => {});

    const unsubPoses = onValue(playersRef, (snapshot) => {
      const val = snapshot.val() as Record<string, LivePlayerState> | null;
      if (!val) {
        this.callbacks?.onRemotePose(null);
        return;
      }
      const partnerEntry = Object.values(val).find((p) => p && p.uid !== this.uid);
      this.callbacks?.onRemotePose(partnerEntry ?? null);
    });

    const interactionsRef = ref(fb.rtdb, `rooms/${roomCode}/interactions`);
    let lastHandledInteractionId = '';
    const unsubInteractions = onValue(interactionsRef, (snapshot) => {
      const val = snapshot.val() as Record<string, MultiplayerInteractionEvent> | null;
      if (!val) return;
      const list = Object.values(val).sort((a, b) => a.timestamp - b.timestamp);
      const latest = list[list.length - 1];
      if (latest && latest.id !== lastHandledInteractionId && latest.fromUid !== this.uid) {
        lastHandledInteractionId = latest.id;
        this.callbacks?.onInteraction(latest);
      }
    });

    this.unsubscribes.push(unsubRoom, unsubChat, unsubPoses, unsubInteractions);
  }

  private connectWebSocketAndSend(wsUrl: string, initialPayload: Record<string, unknown>): Promise<CityRoomState> {
    return new Promise((resolve, reject) => {
      let settled = false;
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      const timeout = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          ws.close();
          reject(new Error(`Connection timed out to ${wsUrl}. Check server is running.`));
        }
      }, 7000);

      ws.onopen = () => {
        ws.send(JSON.stringify(initialPayload));
      };

      ws.onmessage = (ev) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }

        if (msg.type === 'error' && !settled) {
          settled = true;
          window.clearTimeout(timeout);
          reject(new Error(String(msg.message || 'Server error')));
          return;
        }

        if (msg.type === 'room_joined') {
          if (!settled) {
            settled = true;
            window.clearTimeout(timeout);
            const chat = (msg.chat as ChatMessage[]) || [];
            this.callbacks?.onChatHistory(chat);
            resolve(msg.state as CityRoomState);
          }
          return;
        }

        if (msg.type === 'state_sync') {
          const incoming = msg.state as CityRoomState;
          if (incoming.version > this.lastStateVersion) {
            this.lastStateVersion = incoming.version;
            this.callbacks?.onStateChange(incoming);
          }
          return;
        }

        if (msg.type === 'player_pose') {
          this.callbacks?.onRemotePose(msg.pose as LivePlayerState);
          return;
        }

        if (msg.type === 'player_left') {
          this.callbacks?.onRemotePose(null);
          return;
        }

        if (msg.type === 'interaction') {
          this.callbacks?.onInteraction(msg.event as MultiplayerInteractionEvent);
          return;
        }

        if (msg.type === 'chat') {
          this.callbacks?.onChatMessage(msg.message as ChatMessage);
        }
      };

      ws.onerror = () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timeout);
          reject(new Error(`Unable to reach WebSocket server at ${wsUrl}`));
        } else {
          this.callbacks?.onStatusChange('reconnecting', 'websocket', 'Socket connection interrupted');
        }
      };

      ws.onclose = () => {
        if (settled && this.roomCode && this.mode === 'websocket') {
          this.callbacks?.onStatusChange('reconnecting', 'websocket', 'Reconnecting to server...');
          this.scheduleWsReconnect(wsUrl, this.roomCode);
        }
      };
    });
  }

  private scheduleWsReconnect(wsUrl: string, roomCode: string): void {
    if (this.wsReconnectTimer) return;
    this.wsReconnectTimer = window.setTimeout(() => {
      this.wsReconnectTimer = null;
      if (this.mode !== 'websocket' || !this.roomCode) return;
      this.connectWebSocketAndSend(wsUrl, {
        type: 'join_room',
        roomCode,
        uid: this.uid
      })
        .then((state) => {
          this.callbacks?.onStatusChange('connected', 'websocket');
          this.callbacks?.onStateChange(state);
        })
        .catch(() => {
          this.scheduleWsReconnect(wsUrl, roomCode);
        });
    }, 3000);
  }

  async pushState(state: CityRoomState): Promise<void> {
    this.lastStateVersion = Math.max(this.lastStateVersion, state.version);
    this.saveLocalRoom(state);

    if (this.mode === 'firebase' && this.roomCode) {
      const fb = await initFirebaseBundle();
      if (fb) {
        await setDoc(doc(fb.firestore, 'rooms', this.roomCode), state);
      }
      return;
    }

    if (this.mode === 'websocket' && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'state_sync', state }));
    }
  }

  pushPose(pose: LivePlayerState): void {
    const now = Date.now();
    if (now - this.lastPoseSentAt < 65) return; // ~15Hz smooth sync optimized for mobile data
    this.lastPoseSentAt = now;

    if (this.mode === 'firebase' && this.roomCode) {
      initFirebaseBundle()
        .then((fb) => {
          if (fb && this.roomCode) {
            set(ref(fb.rtdb, `rooms/${this.roomCode}/players/${this.uid}`), pose).catch(() => {});
          }
        })
        .catch(() => {});
      return;
    }

    if (this.mode === 'websocket' && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'player_pose', pose }));
    }
  }

  async sendInteraction(event: MultiplayerInteractionEvent): Promise<void> {
    if (this.mode === 'firebase' && this.roomCode) {
      const fb = await initFirebaseBundle();
      if (fb) {
        await push(ref(fb.rtdb, `rooms/${this.roomCode}/interactions`), event);
      }
      return;
    }
    if (this.mode === 'websocket' && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'interaction', event }));
    }
  }

  async sendChatMessage(msg: ChatMessage): Promise<void> {
    if (this.mode === 'firebase' && this.roomCode) {
      const fb = await initFirebaseBundle();
      if (fb) {
        await addDoc(collection(fb.firestore, 'rooms', this.roomCode, 'chat'), msg);
      }
      return;
    }
    if (this.mode === 'websocket' && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'chat', message: msg }));
    }
  }

  saveLocalRoom(state: CityRoomState): void {
    try {
      localStorage.setItem(`${LOCAL_ROOM_PREFIX}${state.roomCode}`, JSON.stringify(state));
      localStorage.setItem('ourtown_last_room_code', state.roomCode);
    } catch {
      // ignore storage quota errors
    }
  }

  loadLocalRoom(roomCode: string): CityRoomState | null {
    try {
      const raw = localStorage.getItem(`${LOCAL_ROOM_PREFIX}${roomCode}`);
      return raw ? (JSON.parse(raw) as CityRoomState) : null;
    } catch {
      return null;
    }
  }

  getLastRoomCode(): string | null {
    return localStorage.getItem('ourtown_last_room_code');
  }

  disconnect(): void {
    for (const unsub of this.unsubscribes) {
      try {
        unsub();
      } catch {
        // ignore
      }
    }
    this.unsubscribes = [];
    if (this.wsReconnectTimer) {
      window.clearTimeout(this.wsReconnectTimer);
      this.wsReconnectTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.roomCode = null;
    this.mode = 'offline';
  }
}

export const multiplayerService = new MultiplayerService();

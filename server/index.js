import { WebSocketServer, WebSocket } from 'ws';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const PORT = Number(process.env.PORT || 8787);
const DB_PATH = path.resolve(process.cwd(), 'server', 'rooms-db.json');

/** @type {Record<string, { state: any, chat: any[] }>} */
let roomsDb = {};

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      roomsDb = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('Could not load rooms-db.json, starting fresh:', err.message);
    roomsDb = {};
  }
}

let saveTimer = null;
function scheduleSaveDb() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(roomsDb, null, 2));
    } catch (err) {
      console.error('Failed saving rooms-db.json:', err.message);
    }
  }, 500);
}

loadDb();

/** @type {Map<string, Set<{ ws: WebSocket, uid: string }>>} */
const roomClients = new Map();

function broadcast(roomCode, payload, excludeWs = null) {
  const clients = roomClients.get(roomCode);
  if (!clients) return;
  const serialized = JSON.stringify(payload);
  for (const client of clients) {
    if (client.ws !== excludeWs && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(serialized);
    }
  }
}

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(
    JSON.stringify({
      ok: true,
      service: 'OurTown Multiplayer Relay',
      activeRooms: Object.keys(roomsDb).length
    })
  );
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  let joinedRoom = null;
  let clientUid = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong', ts: Date.now() }));
      return;
    }

    if (msg.type === 'create_room') {
      const { roomCode, initialState, uid } = msg;
      if (!/^\d{6}$/.test(String(roomCode || ''))) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid 6-digit room code.' }));
        return;
      }
      if (roomsDb[roomCode]) {
        ws.send(JSON.stringify({ type: 'error', message: 'Room code already exists. Try again.' }));
        return;
      }

      roomsDb[roomCode] = { state: initialState, chat: [] };
      scheduleSaveDb();

      joinedRoom = roomCode;
      clientUid = uid;
      if (!roomClients.has(roomCode)) roomClients.set(roomCode, new Set());
      roomClients.get(roomCode).add({ ws, uid });

      ws.send(JSON.stringify({ type: 'room_joined', roomCode, state: initialState, chat: [] }));
      return;
    }

    if (msg.type === 'join_room') {
      const { roomCode, partnerProfile, uid } = msg;
      const room = roomsDb[roomCode];
      if (!room) {
        ws.send(JSON.stringify({ type: 'error', message: `Room ${roomCode} not found.` }));
        return;
      }

      const memberIds = room.state.memberIds || [];
      if (!memberIds.includes(uid) && memberIds.length >= 2) {
        ws.send(JSON.stringify({ type: 'error', message: 'This couple room already has 2 players.' }));
        return;
      }

      joinedRoom = roomCode;
      clientUid = uid;
      if (!roomClients.has(roomCode)) roomClients.set(roomCode, new Set());
      roomClients.get(roomCode).add({ ws, uid });

      if (msg.updatedState) {
        room.state = msg.updatedState;
        scheduleSaveDb();
      } else if (partnerProfile && !memberIds.includes(uid)) {
        room.state.memberIds = [...memberIds, uid];
        room.state.members = { ...room.state.members, [uid]: partnerProfile };
        room.state.partnerId = uid;
        scheduleSaveDb();
      }

      ws.send(JSON.stringify({ type: 'room_joined', roomCode, state: room.state, chat: room.chat }));
      broadcast(roomCode, { type: 'state_sync', state: room.state }, ws);
      return;
    }

    if (msg.type === 'state_sync' && joinedRoom && roomsDb[joinedRoom]) {
      const incoming = msg.state;
      const current = roomsDb[joinedRoom].state;
      if (!current || (incoming.version ?? 0) >= (current.version ?? 0)) {
        roomsDb[joinedRoom].state = incoming;
        scheduleSaveDb();
        broadcast(joinedRoom, { type: 'state_sync', state: incoming }, ws);
      }
      return;
    }

    if (msg.type === 'player_pose' && joinedRoom) {
      broadcast(joinedRoom, { type: 'player_pose', pose: msg.pose }, ws);
      return;
    }

    if (msg.type === 'interaction' && joinedRoom) {
      broadcast(joinedRoom, { type: 'interaction', event: msg.event }, ws);
      return;
    }

    if (msg.type === 'chat' && joinedRoom && roomsDb[joinedRoom]) {
      const chatList = roomsDb[joinedRoom].chat;
      chatList.push(msg.message);
      if (chatList.length > 100) chatList.splice(0, chatList.length - 100);
      scheduleSaveDb();
      broadcast(joinedRoom, { type: 'chat', message: msg.message }, ws);
    }
  });

  ws.on('close', () => {
    if (joinedRoom && roomClients.has(joinedRoom)) {
      const set = roomClients.get(joinedRoom);
      for (const entry of set) {
        if (entry.ws === ws) set.delete(entry);
      }
      if (clientUid) {
        broadcast(joinedRoom, { type: 'player_left', uid: clientUid });
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`OurTown Multiplayer Relay running on ws://0.0.0.0:${PORT}`);
});

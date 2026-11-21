import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { GRID, LANDMARKS_BY_ID, getLandmark, zoneAt } from "@amu/config";
import type {
  ChatMessage,
  ClientToServerEvents,
  InterServerEvents,
  PublicProfile,
  ServerToClientEvents,
  SocketData,
} from "@amu/shared";
import {
  COUNTS_TICK_MS,
  CORS_ORIGINS,
  DEFAULT_ZONE,
  PORT,
  PROXIMITY_RADIUS,
  PROXIMITY_TICK_MS,
} from "./config";
import { attachRedisAdapter } from "./redis";
import { presence, toPresence } from "./state";
import { chatSchema, joinSchema, moveSchema } from "./validation";

type IO = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

const roomFor = (zoneId: string) => `zone:${zoneId}`;

function safeZone(zoneId?: string | null): string {
  return zoneId && LANDMARKS_BY_ID[zoneId] ? zoneId : DEFAULT_ZONE;
}

/** Spawn point: the south edge of a landmark's footprint — "at the door". */
function spawnFor(zoneId: string): { x: number; y: number } {
  const landmark = getLandmark(zoneId) ?? getLandmark(DEFAULT_ZONE);
  if (!landmark) return { x: GRID.width / 2, y: GRID.height / 2 };
  return {
    x: landmark.position.x,
    // Stay inside the 0.6-tile zone padding so the player's own zone wins on
    // the compressed grid, where neighbouring footprints can overlap.
    y: Math.min(GRID.height - 0.5, landmark.position.y + landmark.footprint.h / 2 + 0.4),
  };
}

const httpServer = createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        service: "amu-realtime",
        sessions: presence.size,
        zones: presence.counts(),
        uptime: Math.round(process.uptime()),
        proximityRadius: PROXIMITY_RADIUS,
      }),
    );
    return;
  }
  res.writeHead(404, { "content-type": "text/plain" });
  res.end("Not found");
});

const io: IO = new Server(httpServer, {
  cors: {
    origin: CORS_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  },
  pingInterval: 20_000,
  pingTimeout: 25_000,
  maxHttpBufferSize: 1e5,
});

io.on("connection", (socket) => {
  socket.data.sessionId = randomUUID();
  socket.data.profile = null;
  socket.data.zoneId = null;
  socket.data.x = 0;
  socket.data.y = 0;
  socket.data.lastNearby = [];

  const chatTimes: number[] = [];

  socket.emit("system:notice", {
    message: "Connected to the Virtual AMU. Walk up to a building to join its room.",
    at: Date.now(),
  });

  socket.on("zone:join", (payload) => {
    const parsed = joinSchema.safeParse(payload);
    if (!parsed.success) {
      socket.emit("system:notice", {
        message: "That profile could not be verified. Please refresh and try again.",
        at: Date.now(),
      });
      return;
    }

    const zoneId = safeZone(parsed.data.zoneId);
    const profile: PublicProfile = parsed.data.profile;
    const previous = presence.get(socket.id);

    if (previous && previous.zoneId !== zoneId) {
      void socket.leave(roomFor(previous.zoneId));
      socket.to(roomFor(previous.zoneId)).emit("presence:left", { id: previous.profile.id });
    }

    const spawn = spawnFor(zoneId);
    const session = presence.upsert(
      socket.id,
      profile,
      zoneId,
      previous?.zoneId === zoneId ? previous.x : spawn.x,
      previous?.zoneId === zoneId ? previous.y : spawn.y,
    );

    socket.data.profile = profile;
    socket.data.zoneId = zoneId;
    socket.data.x = session.x;
    socket.data.y = session.y;

    void socket.join(roomFor(zoneId));

    socket.emit("zone:state", {
      zoneId,
      users: presence.inZone(zoneId).filter((user) => user.id !== profile.id),
      count: presence.inZone(zoneId).length,
    });
    socket.to(roomFor(zoneId)).emit("presence:joined", toPresence(session));
    io.emit("zone:counts", presence.counts());
  });

  socket.on("avatar:move", (payload) => {
    const parsed = moveSchema.safeParse(payload);
    const session = presence.get(socket.id);
    if (!parsed.success || !session) return;

    const x = Math.min(GRID.width - 0.5, Math.max(0.5, parsed.data.x));
    const y = Math.min(GRID.height - 0.5, Math.max(0.5, parsed.data.y));
    presence.move(socket.id, x, y);
    socket.data.x = x;
    socket.data.y = y;

    const zone = zoneAt({ x, y }, 1.6);
    if (zone && zone.id !== session.zoneId) {
      const previousZone = session.zoneId;
      void socket.leave(roomFor(previousZone));
      socket.to(roomFor(previousZone)).emit("presence:left", { id: session.profile.id });

      presence.setZone(socket.id, zone.id);
      socket.data.zoneId = zone.id;
      void socket.join(roomFor(zone.id));
      socket.to(roomFor(zone.id)).emit("presence:joined", toPresence(session));
      socket.emit("zone:state", {
        zoneId: zone.id,
        users: presence.inZone(zone.id).filter((user) => user.id !== session.profile.id),
        count: presence.inZone(zone.id).length,
      });
      io.emit("zone:counts", presence.counts());
    }

    socket.to(roomFor(session.zoneId)).emit("avatar:moved", {
      id: session.profile.id,
      x,
      y,
      zoneId: session.zoneId,
    });
  });

  socket.on("chat:send", (payload) => {
    const parsed = chatSchema.safeParse(payload);
    const session = presence.get(socket.id);
    if (!parsed.success || !session) return;
    if (parsed.data.zoneId !== session.zoneId) return;

    const now = Date.now();
    while (chatTimes.length && now - chatTimes[0] > 10_000) chatTimes.shift();
    if (chatTimes.length >= 6) {
      socket.emit("system:notice", { message: "Easy there — take a breath between messages.", at: now });
      return;
    }
    chatTimes.push(now);

    const message: ChatMessage = {
      id: randomUUID(),
      zoneId: session.zoneId,
      authorId: session.profile.id,
      authorName: session.profile.name,
      authorRole: session.profile.role,
      body: parsed.data.body,
      createdAt: now,
    };

    // Phase 2: persist to Postgres here, then broadcast the stored row.
    io.to(roomFor(session.zoneId)).emit("chat:new", message);
  });

  socket.on("zone:leave", () => {
    const session = presence.get(socket.id);
    if (!session) return;
    void socket.leave(roomFor(session.zoneId));
    socket.to(roomFor(session.zoneId)).emit("presence:left", { id: session.profile.id });
    presence.remove(socket.id);
    socket.data.zoneId = null;
    io.emit("zone:counts", presence.counts());
  });

  socket.on("disconnect", () => {
    const session = presence.remove(socket.id);
    if (!session) return;
    socket.to(roomFor(session.zoneId)).emit("presence:left", { id: session.profile.id });
    io.emit("zone:counts", presence.counts());
  });
});

// Proximity sweep: only notify when the neighbour set actually changes.
setInterval(() => {
  for (const session of presence.all()) {
    const result = presence.nearby(session.socketId, PROXIMITY_RADIUS);
    const ids = result.nearby.map((user) => user.id).sort();
    const changed =
      ids.length !== session.lastNearby.length ||
      ids.some((id, index) => id !== session.lastNearby[index]);

    if (changed) {
      session.lastNearby = ids;
      io.to(session.socketId).emit("proximity:update", result);
    }
  }
}, PROXIMITY_TICK_MS);

let lastCounts = "";
setInterval(() => {
  const serialised = JSON.stringify(presence.counts());
  if (serialised !== lastCounts) {
    lastCounts = serialised;
    io.emit("zone:counts", presence.counts());
  }
}, COUNTS_TICK_MS);

async function start() {
  await attachRedisAdapter(io);
  httpServer.listen(PORT, () => {
    console.log(`[realtime] The Virtual AMU is live on :${PORT}`);
    console.log(`[realtime] CORS: ${CORS_ORIGINS.join(", ")}`);
  });
}

function shutdown(signal: string) {
  console.log(`[realtime] ${signal} received, closing…`);
  io.close(() => {
    httpServer.close(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

void start();

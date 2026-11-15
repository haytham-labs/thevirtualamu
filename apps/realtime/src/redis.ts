import type { Server } from "socket.io";
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "@amu/shared";

type IO = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

/**
 * Optional horizontal scaling. Without REDIS_URL the service runs happily as a
 * single node — perfect for Phase 1/2. On Fly.io or Railway, add a Redis add-on
 * and the same binary becomes a multi-instance room server.
 */
export async function attachRedisAdapter(io: IO): Promise<boolean> {
  const url = process.env.REDIS_URL;
  if (!url) return false;

  try {
    const [{ createAdapter }, { createClient }] = await Promise.all([
      import("@socket.io/redis-adapter"),
      import("redis"),
    ]);

    const pubClient = createClient({ url });
    const subClient = pubClient.duplicate();

    pubClient.on("error", (error) => console.error("[redis:pub]", error.message));
    subClient.on("error", (error) => console.error("[redis:sub]", error.message));

    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    console.log("[realtime] Redis adapter attached — horizontal scaling enabled");
    return true;
  } catch (error) {
    console.warn("[realtime] Redis adapter unavailable, continuing single-node:", error);
    return false;
  }
}

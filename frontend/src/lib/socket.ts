import { io, Socket } from "socket.io-client";

const SOCKET_BASE = import.meta.env.VITE_SOCKET_BASE ?? "";

let socket: Socket | null = null;
let activeToken: string | null = null;

export type SocketEventHandler<T = unknown> = (payload: T) => void;

function createSocket(token: string): Socket {
  if (!SOCKET_BASE) {
    throw new Error("VITE_SOCKET_BASE is not configured");
  }

  const instance = io(SOCKET_BASE, {
    auth: { token },
    autoConnect: false,
    transports: ["websocket"],
  });

  instance.connect();
  return instance;
}

export function ensureSocket(token: string | null): Socket | null {
  if (!token) {
    if (socket) {
      socket.disconnect();
    }
    socket = null;
    activeToken = null;
    return null;
  }

  if (!socket || activeToken !== token) {
    if (socket) {
      socket.disconnect();
    }
    socket = createSocket(token);
    activeToken = token;
  }

  if (socket && !socket.connected) {
    socket.connect();
  }

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function subscribeToSocket<T = unknown>(
  event: string,
  handler: SocketEventHandler<T>
): () => void {
  if (!socket) {
    return () => undefined;
  }

  socket.on(event, handler as SocketEventHandler);
  return () => {
    socket?.off(event, handler as SocketEventHandler);
  };
}

export function emitSocket(event: string, payload?: unknown): void {
  socket?.emit(event, payload);
}

export function onSocketLifecycle(
  lifecycle: "connect" | "disconnect" | "connect_error" | "reconnect",
  handler: () => void
): () => void {
  if (!socket) {
    return () => undefined;
  }

  socket.on(lifecycle, handler);
  return () => {
    socket?.off(lifecycle, handler);
  };
}

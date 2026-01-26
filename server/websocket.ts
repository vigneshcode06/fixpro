import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import type { IncomingMessage } from "http";
import { parse } from "url";
import cookie from "cookie";
import { storage } from "./storage";

interface AuthenticatedSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

const clients = new Map<string, Set<AuthenticatedSocket>>();

export function setupWebSocket(httpServer: Server, sessionParser: any) {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on("upgrade", (request: IncomingMessage, socket, head) => {
    const { pathname } = parse(request.url || "");
    
    if (pathname !== "/ws") {
      socket.destroy();
      return;
    }

    sessionParser(request, {} as any, () => {
      const session = (request as any).session;
      
      if (!session?.userId) {
        socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
        socket.destroy();
        return;
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request, session.userId);
      });
    });
  });

  wss.on("connection", (ws: AuthenticatedSocket, request: IncomingMessage, userId: string) => {
    ws.userId = userId;
    ws.isAlive = true;

    if (!clients.has(userId)) {
      clients.set(userId, new Set());
    }
    clients.get(userId)!.add(ws);

    console.log(`WebSocket connected: user ${userId}`);

    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === "ping") {
          ws.send(JSON.stringify({ type: "pong" }));
          return;
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    });

    ws.on("close", () => {
      console.log(`WebSocket disconnected: user ${userId}`);
      const userClients = clients.get(userId);
      if (userClients) {
        userClients.delete(ws);
        if (userClients.size === 0) {
          clients.delete(userId);
        }
      }
    });

    ws.on("error", (err) => {
      console.error("WebSocket error:", err);
    });
  });

  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      const authWs = ws as AuthenticatedSocket;
      if (authWs.isAlive === false) {
        return authWs.terminate();
      }
      authWs.isAlive = false;
      authWs.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });

  return wss;
}

export function broadcastToUser(userId: string, data: any) {
  const userClients = clients.get(userId);
  if (!userClients) return;

  const message = JSON.stringify(data);
  userClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

export function broadcastNewMessage(senderId: string, receiverId: string, message: any) {
  broadcastToUser(receiverId, {
    type: "new_message",
    message,
    senderId,
  });
  
  broadcastToUser(senderId, {
    type: "message_sent",
    message,
  });
}

export function broadcastMissionUpdate(userId: string, missionId: string, status: string, details?: any) {
  broadcastToUser(userId, {
    type: "mission_update",
    missionId,
    status,
    ...details,
  });
}

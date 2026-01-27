import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { setupSocketHandlers } from './socketHandlers';
import { startCleanup, getRoomCount, getPlayerCount } from './roomManager';

const app = express();
const httpServer = createServer(app);

// CORS configuration - restrict to frontend URL in production
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ['http://localhost:3000']; // Default for local development only

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json());

// Health check with stats
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    stats: {
      activeRooms: getRoomCount(),
      activePlayers: getPlayerCount(),
    },
  });
});

// Setup socket handlers
setupSocketHandlers(io);

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

httpServer.listen(Number(PORT), HOST, () => {
  console.log(`🏴‍☠️ The Pirates Backend Server running on ${HOST}:${PORT}`);
  console.log(`   WebSocket ready for connections`);
  console.log(`   For LAN play, friends can connect to http://<your-ip>:${PORT}`);

  // Start garbage collection for stale/old rooms
  startCleanup();
});

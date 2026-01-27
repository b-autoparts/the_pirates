# The Gang Online

A web-based multiplayer cooperative poker game where 3-6 players work together to complete heists using poker hand evaluations. Based on the board game "The Gang" - you win or lose as a team.

## Prerequisites

- Node.js 18+
- npm

## Installation

Install all dependencies from the project root:

```bash
npm run install:all
```

Or install separately:

```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

## Configuration

### Backend

Create `backend/.env`:

```env
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Running the Project

### Development

Run both servers in separate terminals:

```bash
# Terminal 1 - Backend (http://localhost:3001)
npm run dev:backend

# Terminal 2 - Frontend (http://localhost:3000)
npm run dev:frontend
```

Then open http://localhost:3000 in your browser.

### Production

Build and run:

```bash
# Build
npm run build:backend
npm run build:frontend

# Run backend
cd backend && npm start

# Run frontend
cd frontend && npm start
```

## Project Structure

```
the_gang/
├── backend/              # Express + Socket.IO server
│   └── src/
│       ├── index.ts          # Server entry point
│       ├── socketHandlers.ts # WebSocket event handlers
│       ├── roomManager.ts    # Room/player management
│       └── game/             # Game logic
├── frontend/             # Next.js 14 application
│   └── src/
│       ├── app/              # Pages and layouts
│       ├── components/       # React components
│       ├── stores/           # Zustand state management
│       └── lib/              # Socket.IO client
├── RULES.md              # Game rules
└── DEVELOPMENT_PLAN.md   # Technical documentation
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, React 18, Tailwind CSS, Zustand |
| Backend | Node.js, Express, Socket.IO |
| Language | TypeScript |

## How to Play

1. Create a room or join with a room code
2. Wait for 3-6 players to join
3. Host starts the game
4. Complete 5 heists using poker hands
5. Open 3 vaults to win, trigger 3 alarms to lose

See [RULES.md](RULES.md) for detailed game rules.

## Game Modes

| Mode | Description |
|------|-------------|
| Basic | Standard rules |
| Advanced | Challenge & Specialist cards after heists |
| Professional | Challenge cards from start |
| Master Thief | Hardest - 2 alarms to lose, no specialists |

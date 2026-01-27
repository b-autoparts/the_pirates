# The Pirates Online - Development Plan

A web-based multiplayer implementation of "The Pirates" cooperative poker game.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript |
| Backend | Next.js 14 (App Router) |
| Real-time | Socket.io |
| State Management | Zustand (client) |
| Styling | Tailwind CSS |
| Database | Redis (game state & rooms) |
| Deployment | Vercel (frontend) + Railway/Fly.io (WebSocket server) |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ Player 1 │  │ Player 2 │  │ Player 3 │  │ Player 4 │        │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘        │
│       │             │             │             │                │
└───────┼─────────────┼─────────────┼─────────────┼────────────────┘
        │             │             │             │
        └─────────────┴──────┬──────┴─────────────┘
                             │
                    ┌────────▼────────┐
                    │   WebSocket     │
                    │   Connection    │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Next.js API  │   │ Socket.io     │   │    Redis      │
│   Routes      │◄──│   Server      │──►│  Game State   │
│  (REST)       │   │  (Real-time)  │   │   & Rooms     │
└───────────────┘   └───────────────┘   └───────────────┘
```

---

## Project Structure

```
the_gang/
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
│
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Landing/Home page
│   │   ├── lobby/
│   │   │   └── page.tsx              # Create/Join room
│   │   ├── room/
│   │   │   └── [roomCode]/
│   │   │       └── page.tsx          # Game room
│   │   └── api/
│   │       ├── rooms/
│   │       │   ├── route.ts          # POST: create room
│   │       │   └── [code]/
│   │       │       └── route.ts      # GET: room info
│   │       └── health/
│   │           └── route.ts
│   │
│   ├── components/
│   │   ├── ui/                       # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Chip.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Toast.tsx
│   │   │
│   │   ├── game/                     # Game-specific components
│   │   │   ├── GameBoard.tsx         # Main game area
│   │   │   ├── PlayerHand.tsx        # Player's pocket cards
│   │   │   ├── CommunityCards.tsx    # Shared cards in center
│   │   │   ├── ChipSelector.tsx      # Chip selection UI
│   │   │   ├── PlayerSlot.tsx        # Other player display
│   │   │   ├── ChipDisplay.tsx       # Shows chips a player has
│   │   │   ├── HandRanking.tsx       # Hand ranking reference
│   │   │   ├── VaultAlarmTracker.tsx # Win/lose progress
│   │   │   ├── Showdown.tsx          # Showdown reveal UI
│   │   │   └── GameLog.tsx           # Action history
│   │   │
│   │   └── lobby/
│   │       ├── CreateRoom.tsx
│   │       ├── JoinRoom.tsx
│   │       ├── PlayerList.tsx
│   │       └── RoomSettings.tsx
│   │
│   ├── hooks/
│   │   ├── useSocket.ts              # Socket.io connection
│   │   ├── useGame.ts                # Game state hook
│   │   ├── useRoom.ts                # Room management
│   │   └── usePlayer.ts              # Player state
│   │
│   ├── stores/
│   │   ├── gameStore.ts              # Zustand game state
│   │   ├── roomStore.ts              # Room/lobby state
│   │   └── playerStore.ts            # Local player state
│   │
│   ├── lib/
│   │   ├── socket.ts                 # Socket.io client setup
│   │   ├── redis.ts                  # Redis client
│   │   └── utils.ts                  # Utility functions
│   │
│   ├── game/                         # Game logic (shared)
│   │   ├── types.ts                  # TypeScript interfaces
│   │   ├── constants.ts              # Game constants
│   │   ├── deck.ts                   # Card deck utilities
│   │   ├── handEvaluator.ts          # Poker hand evaluation
│   │   ├── gameEngine.ts             # Core game logic
│   │   └── validation.ts             # Move validation
│   │
│   └── styles/
│       └── globals.css
│
├── server/                           # Custom Socket.io server
│   ├── index.ts                      # Server entry point
│   ├── socketHandlers.ts             # Socket event handlers
│   ├── roomManager.ts                # Room management
│   └── gameManager.ts                # Game state management
│
└── public/
    └── assets/
        ├── cards/                    # Card images (52 cards)
        ├── chips/                    # Chip images (4 colors)
        └── icons/                    # Vault, alarm icons
```

---

## Data Models

### TypeScript Interfaces

```typescript
// src/game/types.ts

// Card representation
interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  value: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; // 11=J, 12=Q, 13=K, 14=A
  id: string; // e.g., "hearts_14" for Ace of Hearts
}

// Chip representation
interface Chip {
  color: 'white' | 'yellow' | 'orange' | 'red';
  stars: number; // 1-6
  ownerId: string | null; // player ID or null if in center
  locked: boolean; // for dark side chips (can't change owner)
}

// Player in a room
interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isConnected: boolean;
  pocketCards: Card[]; // Only visible to this player
  chips: Chip[]; // Chips in front of this player
  revealedHand?: EvaluatedHand; // Set during showdown
}

// Hand evaluation result
interface EvaluatedHand {
  rank: HandRank;
  rankName: string;
  cards: Card[]; // The 5 cards that make up the hand
  description: string; // e.g., "Pair of Kings"
}

type HandRank =
  | 'high_card'
  | 'pair'
  | 'two_pair'
  | 'three_of_a_kind'
  | 'straight'
  | 'flush'
  | 'full_house'
  | 'four_of_a_kind'
  | 'straight_flush'
  | 'royal_flush';

// Game round
type Round = 'pre_flop' | 'flop' | 'turn' | 'river' | 'showdown';

// Current chip color for round
type ChipColor = 'white' | 'yellow' | 'orange' | 'red';

// Game state
interface GameState {
  roomCode: string;
  players: Player[];

  // Deck & Cards
  deck: Card[];
  communityCards: Card[];

  // Chips
  availableChips: Chip[]; // Chips in center of table

  // Game Progress
  currentRound: Round;
  currentHeist: number; // 1-5
  vaultsOpened: number; // 0-3
  alarmsTriggered: number; // 0-3

  // Showdown
  showdownOrder: string[]; // Player IDs in reveal order
  currentRevealIndex: number;

  // Game mode
  gameMode: 'basic' | 'advanced' | 'professional' | 'master_thief';
  activeChallengeCards: ChallengeCard[];
  activeSpecialistCard: SpecialistCard | null;

  // Status
  status: 'waiting' | 'in_progress' | 'heist_success' | 'heist_failed' | 'game_won' | 'game_lost';
}

// Room (lobby) state
interface Room {
  code: string;
  hostId: string;
  players: Player[];
  maxPlayers: number;
  gameMode: GameMode;
  gameState: GameState | null;
  createdAt: Date;
}

// Challenge card
interface ChallengeCard {
  id: number;
  name: string;
  description: string;
  effect: (game: GameState) => GameState;
}

// Specialist card
interface SpecialistCard {
  id: number;
  name: string;
  description: string;
  timing: 'immediate' | 'manual';
  effect: (game: GameState, params?: any) => GameState;
}
```

---

## Socket Events

### Client -> Server

| Event | Payload | Description |
|-------|---------|-------------|
| `room:create` | `{ playerName, gameMode }` | Create a new room |
| `room:join` | `{ roomCode, playerName }` | Join existing room |
| `room:leave` | `{ roomCode }` | Leave room |
| `game:start` | `{ roomCode }` | Host starts the game |
| `game:takeChip` | `{ roomCode, chipId }` | Take a chip |
| `game:returnChip` | `{ roomCode, chipId }` | Return chip to center |
| `game:confirmReady` | `{ roomCode }` | Confirm chip selection |
| `game:revealHand` | `{ roomCode }` | Reveal hand in showdown |
| `game:useSpecialist` | `{ roomCode, params }` | Use specialist card |

### Server -> Client

| Event | Payload | Description |
|-------|---------|-------------|
| `room:created` | `{ roomCode, player }` | Room creation confirmed |
| `room:joined` | `{ room, player }` | Successfully joined |
| `room:playerJoined` | `{ player }` | Another player joined |
| `room:playerLeft` | `{ playerId }` | Player left room |
| `room:error` | `{ message }` | Error occurred |
| `game:started` | `{ gameState }` | Game has started |
| `game:stateUpdate` | `{ gameState }` | Game state changed |
| `game:chipTaken` | `{ playerId, chip }` | Chip was taken |
| `game:roundComplete` | `{ round, nextRound }` | Round finished |
| `game:showdownStart` | `{ order }` | Showdown begins |
| `game:handRevealed` | `{ playerId, hand }` | Player revealed hand |
| `game:heistResult` | `{ success, vaults, alarms }` | Heist outcome |
| `game:ended` | `{ won, finalState }` | Game over |

---

## Core Game Logic

### Hand Evaluator (src/game/handEvaluator.ts)

```typescript
// Evaluates the best 5-card hand from 7 cards
function evaluateHand(pocketCards: Card[], communityCards: Card[]): EvaluatedHand;

// Compares two hands, returns: -1 (a < b), 0 (tie), 1 (a > b)
function compareHands(handA: EvaluatedHand, handB: EvaluatedHand): number;

// Gets all possible 5-card combinations from 7 cards
function getCombinations(cards: Card[]): Card[][];

// Checks for specific hand types
function isRoyalFlush(cards: Card[]): boolean;
function isStraightFlush(cards: Card[]): boolean;
function isFourOfAKind(cards: Card[]): boolean;
function isFullHouse(cards: Card[]): boolean;
function isFlush(cards: Card[]): boolean;
function isStraight(cards: Card[]): boolean;
function isThreeOfAKind(cards: Card[]): boolean;
function isTwoPair(cards: Card[]): boolean;
function isPair(cards: Card[]): boolean;
```

### Game Engine (src/game/gameEngine.ts)

```typescript
// Initialize a new game
function createGame(players: Player[], mode: GameMode): GameState;

// Start a new heist
function startHeist(game: GameState): GameState;

// Deal pocket cards to all players
function dealPocketCards(game: GameState): GameState;

// Advance to next round
function advanceRound(game: GameState): GameState;

// Handle chip actions
function takeChip(game: GameState, playerId: string, chipId: string): GameState;
function returnChip(game: GameState, playerId: string, chipId: string): GameState;

// Check if all players have chips
function allPlayersHaveChips(game: GameState): boolean;

// Process showdown
function processShowdown(game: GameState): { success: boolean; results: ShowdownResult[] };

// Apply challenge card effects
function applyChallenge(game: GameState, challenge: ChallengeCard): GameState;

// Apply specialist card effects
function applySpecialist(game: GameState, specialist: SpecialistCard, params?: any): GameState;
```

---

## Implementation Phases

### Phase 1: Project Setup & Infrastructure
- [ ] Initialize Next.js project with TypeScript
- [ ] Configure Tailwind CSS
- [ ] Set up project structure
- [ ] Configure ESLint & Prettier
- [ ] Set up Redis connection
- [ ] Create Socket.io server
- [ ] Basic deployment pipeline

**Deliverables:**
- Running Next.js app
- Socket.io server with connection handling
- Redis storing test data

---

### Phase 2: Room/Lobby System
- [ ] Create room API endpoint
- [ ] Join room API endpoint
- [ ] Room code generation (6 chars, alphanumeric)
- [ ] Lobby UI components
- [ ] Player list with ready status
- [ ] Host controls (start game, kick player)
- [ ] Room persistence in Redis (TTL: 24 hours)

**Deliverables:**
- Players can create/join rooms
- Room codes work
- Player list updates in real-time

---

### Phase 3: Core Game Logic
- [ ] Card deck implementation
- [ ] Deck shuffling
- [ ] Card dealing
- [ ] Hand evaluation algorithm
- [ ] Hand comparison logic
- [ ] Chip management
- [ ] Round progression
- [ ] Showdown logic
- [ ] Win/lose conditions

**Deliverables:**
- Complete game engine (testable independently)
- Unit tests for hand evaluation
- Unit tests for game flow

---

### Phase 4: Game UI Components
- [ ] Card component (front/back)
- [ ] Chip component (all colors, star counts)
- [ ] Player hand display
- [ ] Community cards area
- [ ] Chip selection interface
- [ ] Other players' chip display
- [ ] Vault/Alarm tracker
- [ ] Hand ranking reference panel
- [ ] Game log/history

**Deliverables:**
- All visual components
- Responsive layout
- Card/chip animations

---

### Phase 5: Real-time Game Integration
- [ ] Connect UI to game state
- [ ] Chip taking/returning real-time sync
- [ ] Round transitions
- [ ] Showdown reveal sequence
- [ ] Heist result display
- [ ] Next heist flow
- [ ] Game end screens

**Deliverables:**
- Playable basic game
- Real-time synchronization
- Complete game loop

---

### Phase 6: Advanced Features
- [ ] Challenge cards implementation
- [ ] Specialist cards implementation
- [ ] Advanced mode logic
- [ ] Professional mode logic
- [ ] Master Thief mode logic
- [ ] Card effect UI overlays

**Deliverables:**
- All game modes playable
- All 10 challenge cards working
- All 10 specialist cards working

---

### Phase 7: Polish & UX
- [ ] Sound effects
- [ ] Animations (card dealing, chip movement)
- [ ] Toast notifications
- [ ] Connection status indicator
- [ ] Reconnection handling
- [ ] Mobile responsive design
- [ ] Tutorial/How to play
- [ ] Loading states

**Deliverables:**
- Polished user experience
- Works on mobile
- Handles disconnections gracefully

---

### Phase 8: Testing & Deployment
- [ ] Unit tests for game logic
- [ ] Integration tests for socket events
- [ ] E2E tests for critical flows
- [ ] Performance optimization
- [ ] Production deployment
- [ ] Monitoring setup

**Deliverables:**
- Deployed, production-ready application
- Test coverage > 80% for game logic

---

## UI Wireframes

### Home Page
```
┌────────────────────────────────────────────┐
│                                            │
│              THE Pirates                   │
│        The Cooperative Poker Game          │
│                                            │
│    ┌──────────────────────────────┐        │
│    │       CREATE ROOM            │        │
│    └──────────────────────────────┘        │
│                                            │
│    ┌──────────────────────────────┐        │
│    │        JOIN ROOM             │        │
│    └──────────────────────────────┘        │
│                                            │
│              [How to Play]                 │
│                                            │
└────────────────────────────────────────────┘
```

### Lobby
```
┌────────────────────────────────────────────┐
│  Room: ABC123            [Copy Code]       │
├────────────────────────────────────────────┤
│                                            │
│  Players (3/6):                            │
│  ┌────────────────────────────────────┐    │
│  │ 👑 Player 1 (Host)          Ready │    │
│  │    Player 2                 Ready │    │
│  │    Player 3                 ...   │    │
│  │    [Empty Slot]                   │    │
│  │    [Empty Slot]                   │    │
│  │    [Empty Slot]                   │    │
│  └────────────────────────────────────┘    │
│                                            │
│  Game Mode: [Basic ▼]                      │
│                                            │
│    ┌──────────────────────────────┐        │
│    │        START GAME            │        │
│    └──────────────────────────────┘        │
│                                            │
└────────────────────────────────────────────┘
```

### Game Board
```
┌─────────────────────────────────────────────────────────────────┐
│  Heist 1/5    Vaults: ○○○    Alarms: ○○○    Round: Pre-Flop    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│      [P2 Cards]  [P2 Chips]     [P3 Cards]  [P3 Chips]         │
│         ██ ██    ○○○○              ██ ██    ○○○○                │
│                                                                 │
│  [P1]                                                    [P4]   │
│  ██ ██     ┌─────────────────────────────────────┐      ██ ██  │
│  ○○○○      │                                     │      ○○○○   │
│            │      COMMUNITY CARDS                │              │
│            │      [  ] [  ] [  ] [  ] [  ]       │              │
│            │                                     │              │
│            │      AVAILABLE CHIPS                │              │
│            │      (○)(○)(○)(○)(○)(○)             │              │
│            │       1  2  3  4  5  6              │              │
│            └─────────────────────────────────────┘              │
│                                                                 │
│            [P5 Cards]  [P5 Chips]                               │
│               ██ ██    ○○○○                                     │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   YOUR HAND:    [K♠] [Q♥]        YOUR CHIPS: ○ ○ ○ ○           │
│                                                                 │
│   [Hand Ranking Reference]                    [Game Log]        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Chip Selection
```
┌─────────────────────────────────────┐
│     Select Your Chip                │
│                                     │
│   ┌───┐ ┌───┐ ┌───┐ ┌───┐         │
│   │ ★ │ │★★ │ │★★★│ │★★★★│         │
│   │ 1 │ │ 2 │ │ 3 │ │ 4 │         │
│   └───┘ └───┘ └───┘ └───┘         │
│                                     │
│   Taken: P2 has ★★, P3 has ★★★★    │
│                                     │
│   [ Take ★ chip ]                   │
│                                     │
└─────────────────────────────────────┘
```

### Showdown
```
┌─────────────────────────────────────────────────────────────────┐
│                         SHOWDOWN                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Community Cards:  [7♣] [7♦] [A♥] [5♠] [5♣]                   │
│                                                                 │
│   ─────────────────────────────────────────────────────────     │
│                                                                 │
│   ★ (1-star) - Player 2                                        │
│   Hand: [K♦] [3♠]                                              │
│   Result: TWO PAIR (7s and 5s)  ✓                              │
│                                                                 │
│   ─────────────────────────────────────────────────────────     │
│                                                                 │
│   ★★ (2-star) - Player 1 (YOU)                                 │
│   Hand: [A♠] [2♦]                                              │
│   Result: TWO PAIR (Aces and 5s)  ✓ STRONGER                   │
│                                                                 │
│   ─────────────────────────────────────────────────────────     │
│                                                                 │
│   ★★★ (3-star) - Waiting to reveal...                          │
│                                                                 │
│                    [REVEAL YOUR HAND]                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## API Endpoints

### REST Endpoints (Next.js API Routes)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/rooms` | Create a new room |
| GET | `/api/rooms/[code]` | Get room info |
| DELETE | `/api/rooms/[code]` | Delete room (host only) |
| GET | `/api/health` | Health check |

### Request/Response Examples

**Create Room**
```json
// POST /api/rooms
// Request
{
  "playerName": "John",
  "gameMode": "basic"
}

// Response
{
  "roomCode": "ABC123",
  "player": {
    "id": "uuid",
    "name": "John",
    "isHost": true
  }
}
```

**Join Room**
```json
// Socket: room:join
// Request
{
  "roomCode": "ABC123",
  "playerName": "Jane"
}

// Response (room:joined)
{
  "room": { ... },
  "player": {
    "id": "uuid",
    "name": "Jane",
    "isHost": false
  }
}
```

---

## Redis Data Schema

```
# Room data (Hash)
room:{roomCode}
  - hostId: string
  - maxPlayers: number
  - gameMode: string
  - createdAt: timestamp
  - status: string

# Room players (Set)
room:{roomCode}:players -> Set of player IDs

# Player data (Hash)
player:{playerId}
  - name: string
  - roomCode: string
  - isConnected: boolean
  - socketId: string

# Game state (String - JSON)
game:{roomCode} -> JSON stringified GameState

# Room TTL: 24 hours
# Game TTL: 6 hours after last activity
```

---

## Security Considerations

1. **Room Codes**: Use cryptographically random 6-character codes
2. **Rate Limiting**: Limit room creation to prevent abuse
3. **Input Validation**: Sanitize all player inputs (names, etc.)
4. **Socket Authentication**: Validate player belongs to room on each event
5. **State Validation**: Server authoritative - validate all moves server-side
6. **No Cheating**: Never send other players' pocket cards to client

---

## Deployment Architecture

```
                    ┌─────────────────┐
                    │   Cloudflare    │
                    │      CDN        │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
       ┌──────────┐   ┌──────────┐   ┌──────────┐
       │  Vercel  │   │ Railway  │   │  Upstash │
       │ (Next.js)│   │(Socket.io│   │  Redis   │
       │          │   │  Server) │   │          │
       └──────────┘   └──────────┘   └──────────┘
```

**Services:**
- **Vercel**: Next.js frontend + API routes
- **Railway/Fly.io**: Dedicated Socket.io server (WebSockets need persistent connections)
- **Upstash Redis**: Serverless Redis for game state

---

## Estimated Effort by Phase

| Phase | Description | Complexity |
|-------|-------------|------------|
| 1 | Setup & Infrastructure | Low |
| 2 | Room/Lobby System | Medium |
| 3 | Core Game Logic | High |
| 4 | Game UI Components | Medium |
| 5 | Real-time Integration | High |
| 6 | Advanced Features | Medium |
| 7 | Polish & UX | Medium |
| 8 | Testing & Deployment | Medium |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm
- Redis instance (local or Upstash)

### Initial Commands
```bash
# Create Next.js project
npx create-next-app@latest the-gang-online --typescript --tailwind --app

# Install dependencies
npm install socket.io socket.io-client zustand redis ioredis

# Development dependencies
npm install -D @types/node

# Run development
npm run dev
```

---

## Next Steps

1. **Start Phase 1**: Set up the project structure and basic infrastructure
2. **Create basic Socket.io server**: Get real-time communication working
3. **Build room system**: Allow creating and joining rooms
4. **Implement game logic**: Build the poker hand evaluator and game engine
5. **Connect everything**: Wire up the UI to the real-time game state

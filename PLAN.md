# WW2 Grand Strategy Board Game — Project Plan

## Overview

A digital adaptation of **Advanced Third Reich** (European theater), playable online with up to **6 players** as a **native mobile app** (iOS + Android). Turn-based with simultaneous alliance submission or timed turns.

---

## 1. Game Systems Breakdown

### 1.1 Hex Map & Geography
- **Coordinate system**: Row letter (A–NN) + diagonal column number (e.g., Rome = Y22, Berlin = L31)
- **Terrain types**: Plain (2x defense), Mountain (3x), Swamp (3x), River hexsides (3x), Beach (3x vs invasion, 2x otherwise), Fortress (4x), Crossing arrows (3x)
- **Three fronts** separated by red boundary lines: Western, Eastern, Mediterranean
- **Countries & borders**: ~30+ nations with thick black national boundaries
- **Impassable**: Switzerland, solid gray hexes, Qattara Depression hexsides
- **Special hexes**: Capitals (star), Objectives (red), Ports (open circle), Cities (dot), Fortresses (special symbols)
- **Islands, straits, canals**: Suez, Turkish Straits, Messina, Kerch, Denmark crossings

### 1.2 Units
| Type | Display | Stats | Notes |
|------|---------|-------|-------|
| Infantry | Square counter | Combat-Movement (e.g., 3-3) | Basic ground unit |
| Armor | Square counter | Combat-Movement (e.g., 5-5) | ZOC on 6 adjacent hexes, breakthrough/exploitation |
| Airborne | Square counter | Combat-Movement | Can paradrop, special stacking |
| Replacement | Square counter | Combat only | Cannot move or attack |
| Air | Square counter | Combat-Movement (e.g., 5-4) | 4-hex range, breakable into partials |
| Fleet | Square counter | Combat factor only (e.g., 9) | Unlimited range on front, multiple mission types |
| Strategic Warfare | SW counters | Strength factor | Subs, ASW, SAC bombers, Interceptors |
| Partisan | Square counter | Combat factor | Special placement/movement rules |

**Nation colors**: Germany (black), Italy (blue-gray), USSR (red), UK (dark blue), France (light blue), USA (green/olive), Minor neutrals (tan/green)

### 1.3 Economic System (BRPs)
- Each nation has a **BRP Base** that grows via growth rate percentage
- BRPs spent on: Declarations of War (10 minor / 35 major), Offensive Options (15 per front), Unit Construction, BRP Grants, Strategic Warfare, Intelligence
- **Spending limit**: Half of total BRPs per player turn
- Conquered countries add BRP value to conqueror at Year Start Sequence
- Strategic Warfare (subs/bombers) reduces BRPs annually

### 1.4 Turn Structure
```
YEAR START SEQUENCE (between Winter and Spring):
  1. Strategic Warfare Resolution
  2. BRP Calculations  
  3. Strategic Warfare Construction

GAME TURN (= 1 season / 3 months):
  ├── Determine Initiative (higher total BRP side moves first)
  ├── FIRST PLAYER TURN (Axis or Allies):
  │   ├── Declarations of War
  │   ├── Option Selection (Offensive/Attrition/Pass per front)
  │   ├── Movement Phase
  │   ├── Combat Phase
  │   │   ├── Air/Naval mission announcements
  │   │   ├── Defensive allocations & interceptions
  │   │   ├── Sea Transport resolution
  │   │   ├── Airborne drops
  │   │   ├── Ground combat resolution (CRT)
  │   │   ├── Breakthrough → Exploitation movement → Exploitation combat
  │   │   └── Air attacks on naval in port
  │   ├── Unit Construction Phase
  │   └── Strategic Redeployment Phase
  ├── SECOND PLAYER TURN (other side):
  │   └── (same sub-phases)
  └── End of Game Turn → advance season marker
```

### 1.5 Combat System
- **Offensive Combat**: Odds-based CRT (1:4 through 5:1+)
- Results: A (attacker eliminated), D (defender eliminated), EX (exchange), CA/CA1/CA2/CA3 (counterattack)
- **Attrition Combat**: Separate Attrition Resolution Table based on total factors in contact
- **Breakthrough/Exploitation**: Armor-driven mechanic allowing deep penetration
- **Air Combat**: Counterair, Ground Support, DAS, naval attack, interception
- **Naval Combat**: Shore Bombardment, Sea Transport, Seaborne Invasion, Interception (with range-based interception table)

### 1.6 Supply System
- Units must trace supply to a supply source at start of their turn
- **Sources**: National capitals, fortress hexes (limited), east edge of board (Russia)
- **Supply lines**: Through controlled hexes, not through enemy ZOC (armor only)
- **Naval supply**: Fleets can carry supply (3 factors per ground unit)
- Unsupplied units: Cannot attack, cannot advance, eliminated if still unsupplied at end of turn

### 1.7 Diplomacy & Minor Countries
- Minor country forces set up by opponent when DoW declared
- Intervention mechanics (major power sends forces to aid minor)
- Axis Minor Allies (Finland, Hungary, Romania, Bulgaria) — activated Summer 1941
- Foreign Aid system to influence minor nation alignment
- Vichy France special rules
- Conquest rules (occupy capital, survive one opposition turn)

---

## 2. Technical Architecture

### 2.1 Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Mobile App** | React Native + Expo | Cross-platform iOS/Android, large ecosystem |
| **Map Rendering** | react-native-skia or WebView + Canvas | High-performance 2D rendering for hex map |
| **Game Engine** | TypeScript (shared library) | Runs on both client (validation preview) and server (authoritative) |
| **Backend API** | Node.js + NestJS | TypeScript end-to-end, WebSocket support built-in |
| **Real-time** | Socket.IO | Turn notifications, live game state updates |
| **Database** | PostgreSQL | Complex relational game state, JSONB for flexible data |
| **Auth** | Firebase Auth or Supabase Auth | Social login, email/password, easy mobile integration |
| **Push Notifications** | Firebase Cloud Messaging | "It's your turn" alerts |
| **Hosting** | Railway / Render / AWS | Scalable Node.js hosting with managed Postgres |

### 2.2 Project Structure
```
ww2-game/
├── packages/
│   ├── engine/              # Shared game logic (TypeScript)
│   │   ├── src/
│   │   │   ├── map/         # Hex grid, coordinates, terrain, pathfinding
│   │   │   ├── units/       # Unit types, stats, movement rules
│   │   │   ├── combat/      # CRT, attrition, air/naval combat
│   │   │   ├── economy/     # BRP system, construction, spending
│   │   │   ├── turns/       # Turn state machine, phase management
│   │   │   ├── supply/      # Supply line tracing, naval supply
│   │   │   ├── diplomacy/   # DoW, minor countries, intervention
│   │   │   └── scenarios/   # 1939, 1942, 1944 setups
│   │   └── package.json
│   │
│   ├── server/              # Backend API + WebSocket
│   │   ├── src/
│   │   │   ├── auth/        # Authentication
│   │   │   ├── games/       # Game CRUD, lobby
│   │   │   ├── turns/       # Turn submission, validation, resolution
│   │   │   ├── realtime/    # Socket.IO gateway
│   │   │   └── notifications/ # Push notifications
│   │   └── package.json
│   │
│   └── mobile/              # React Native app
│       ├── src/
│       │   ├── screens/     # Lobby, Game, Settings, etc.
│       │   ├── components/  # UI components
│       │   │   ├── map/     # Hex map renderer, zoom/pan
│       │   │   ├── units/   # Unit display, selection
│       │   │   ├── panels/  # BRP tracker, turn info, combat log
│       │   │   └── common/  # Buttons, modals, etc.
│       │   ├── store/       # State management (Zustand)
│       │   ├── api/         # REST + Socket.IO client
│       │   └── assets/      # Map tiles, unit sprites, sounds
│       └── package.json
│
├── data/
│   ├── map/                 # Hex definitions, terrain, borders
│   ├── scenarios/           # Starting positions, BRP values
│   └── units/               # Force pools per nation per scenario
│
├── PLAN.md
└── package.json             # Monorepo root (npm workspaces)
```

### 2.3 Data Model (Key Entities)

```
User
  - id, email, displayName, avatar, rating

Game
  - id, scenario, status (lobby/active/completed)
  - settings (turnTimer, simultaneousSubmission)
  - currentTurn (year, season, phase, activeSide)
  - createdBy, createdAt

GamePlayer
  - gameId, userId, nation (Germany/UK/USSR/Italy/France/USA)
  - side (Axis/Allied), isReady, turnSubmitted

GameState (snapshot per turn)
  - gameId, turnNumber
  - units: [{ id, type, nation, hex, strength, status, isInverted }]
  - hexControl: { [hexId]: nation }
  - brpLevels: { [nation]: { base, current, spent } }
  - diplomaticState: { [nation]: warWith[], minorAllies[] }
  - swBox: { subs, asw, sac, interceptors }
  - turnLog: [{ action, details, timestamp }]

TurnAction (player's submitted orders)
  - gameId, turnNumber, phase, nation
  - actions: [{ type, params }]  // e.g., { type: "move", unitId, toHex }
```

---

## 3. Multiplayer Turn System Design

### 3.1 Alliance-Based Simultaneous Turns
Within a **player turn** (e.g., "Axis turn"), all Axis players act simultaneously:
1. Each Axis player submits their **Declarations of War** and **Option selections**
2. All Axis players submit **movement orders** for their units
3. Server validates & resolves movement, then broadcasts updated state
4. Each Axis player submits **combat orders** (attack declarations, air missions)
5. Server resolves combat sequentially, broadcasting results
6. Construction & SR phases similarly

### 3.2 Turn Timer Options
- **Timed**: Each player has N hours to submit (configurable: 12h, 24h, 48h, 72h)
- **Live**: Short timer (5–15 min per phase) for real-time play sessions
- **Ready-based**: Turn advances when all players on active side click "Ready"
- Auto-pass if timer expires (with configurable behavior: auto-pass vs auto-attrition)

### 3.3 Notifications
- Push notification when it's your alliance's turn
- Push when waiting players submit (e.g., "2/3 Axis players ready")
- Push when opponent completes their turn
- In-app notification for combat results

---

## 4. Phased Development Roadmap

### Phase 1: Foundation (Weeks 1–4)
**Goal**: Render the map, place units, basic movement

- [ ] Set up monorepo (npm workspaces, TypeScript config)
- [ ] Define hex map data structure with coordinates
- [ ] Digitize European theater map (terrain, borders, cities, ports)
- [ ] Build hex map renderer (React Native + Skia/Canvas)
  - Zoom, pan, pinch gestures
  - Terrain coloring (land/sea/mountain/swamp)
  - Country borders, front boundaries
  - City/port/capital markers
- [ ] Define unit data model
- [ ] Render unit counters on map (nation-colored squares with stats)
- [ ] Implement basic ground movement (movement factors, ZOC costs)
- [ ] Unit selection, move preview (highlight reachable hexes)
- [ ] Hot-seat mode (two players, same device)

### Phase 2: Core Combat (Weeks 5–8)
**Goal**: Playable combat with CRT

- [ ] Implement Combat Results Table (odds calculation, die roll)
- [ ] Terrain defense multipliers (doubled/tripled/quadrupled)
- [ ] Counterattack chain resolution
- [ ] Breakthrough and Exploitation mechanics
- [ ] Attrition combat (Attrition Resolution Table)
- [ ] Basic air combat (Ground Support, DAS, Counterair)
- [ ] Combat animation and result display
- [ ] Turn phase state machine (Movement → Combat → Construction → SR)

### Phase 3: Economy & Production (Weeks 9–11)
**Goal**: Full BRP system

- [ ] BRP tracking per nation
- [ ] Spending limits (half-of-total rule)
- [ ] Unit construction from Force Pool
- [ ] Offensive Option costs (15 BRP per front)
- [ ] Year Start Sequence (BRP calculation, growth)
- [ ] Strategic Warfare (SW box, resolution, BRP losses)
- [ ] BRP grants between allies

### Phase 4: Naval & Air Warfare (Weeks 12–15)
**Goal**: Full naval and air rules

- [ ] Fleet basing, movement, front restrictions
- [ ] Naval missions: Shore Bombardment, Sea Transport, Seaborne Invasion
- [ ] Naval Interception (interception table, range-based die rolls)
- [ ] Air unit staging, 4-hex range, partial counters (breakdown/buildup)
- [ ] Air missions: Counterair, Ground Support, DAS, naval attack
- [ ] Air interception mechanics
- [ ] Supply by sea (fleet-carried supply)

### Phase 5: Diplomacy & Special Rules (Weeks 16–18)
**Goal**: Full diplomatic and special rules

- [ ] Declaration of War system (BRP costs, restrictions)
- [ ] Minor country operations (setup, independent turns, conquest)
- [ ] Intervention mechanics
- [ ] Axis Minor Allies (activation, placement restrictions, Foreign Aid)
- [ ] Vichy France (fall of France, Vichy colonies, activation table)
- [ ] Conquest of major powers
- [ ] Supply rules (full: naval supply, fortress supply, Africa limits)
- [ ] Murmansk convoys, Lend-Lease route
- [ ] Gibraltar, Malta, Suez special rules

### Phase 6: Online Multiplayer (Weeks 19–22)
**Goal**: Playable online with friends

- [ ] User authentication (email + social login)
- [ ] Game lobby (create/join/invite via code or link)
- [ ] Server-side game state management
- [ ] Turn submission and validation
- [ ] Real-time updates via WebSocket
- [ ] Turn timer system
- [ ] Push notifications ("Your turn!")
- [ ] Chat/messaging between players
- [ ] Game history and replay

### Phase 7: Scenarios & Polish (Weeks 23–26)
**Goal**: All scenarios, polished UX

- [ ] 1939 Campaign Game scenario setup
- [ ] 1942 scenario setup
- [ ] 1944 scenario setup
- [ ] Variant counters system
- [ ] Intelligence table
- [ ] Victory condition tracking and display
- [ ] Combat log / turn history viewer
- [ ] Tutorial / rules reference in-app
- [ ] Sound effects, haptic feedback
- [ ] Performance optimization

---

## 5. Map Digitization Strategy

The hex map is the single largest data task. Approach:

1. **Define hex grid geometry**: Each hex identified by row letter + column number
2. **Manual data entry** for ~2000 hexes covering:
   - Terrain type (plain, mountain, swamp, sea, impassable)
   - Country assignment
   - Front assignment (Western/Eastern/Mediterranean)
   - City type (none, city, port, capital, capital-port, objective)
   - City name (if any)
   - Fortress status
   - Beach hexsides
   - River hexsides
   - Special features (crossing arrows, Qattara, Suez Canal)
3. **Adjacency data**: Auto-computed from hex geometry, with manual overrides for coastline ambiguities (per rule 5.37)
4. **BRP values**: Per country as printed on map
5. **Border data**: National boundaries, front boundaries

This can be partially automated by cross-referencing existing VASSAL module data if available, then hand-verified against the map images.

---

## 6. Key Technical Challenges

| Challenge | Approach |
|-----------|----------|
| Complex hex map with 2000+ hexes | Tile-based rendering with viewport culling; pre-computed adjacency |
| Multiple terrain types per hex/hexside | Rich hex data model with per-hexside properties |
| Deep combat resolution (CA chains) | Recursive resolver in game engine with full state rollback |
| Naval interception cascades | Event-driven resolution with priority queue |
| Supply line tracing | BFS/DFS pathfinding with ZOC obstacles |
| 6-player simultaneous turns | Server-authoritative state, per-player action queues, merge & validate |
| Offline resilience | Optimistic local state, sync on reconnect |
| Map digitization | Largest upfront investment; consider community contributions |

---

## 7. MVP Definition

The **Minimum Viable Product** is a game where:
- 2 players can play the **1944 scenario** (simplest, per rules section 1.2)
- European map with correct terrain and hexes
- Ground unit movement with ZOC
- Offensive combat using CRT
- Basic BRP tracking (spending on offensives and construction)
- Turn structure: Movement → Combat → Construction → SR
- Hot-seat on a single device first, then online

This lets us validate the core loop before adding the full complexity.

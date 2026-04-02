import { GameState, Unit, NationState, HexCoord } from "../engine/types";

/**
 * 1939 Campaign Game starting BRPs and growth rates.
 * From the scenario cards in the A3R rulebook.
 */
const NATION_DEFAULTS_1939: Record<string, NationState> = {
  germany: {
    brpBase: 150,
    brpCurrent: 150,
    brpSpentThisTurn: 0,
    growthRate: 0.5,
    isAtWar: true,
    atWarWith: ["britain", "france", "poland"],
    isConquered: false,
    frontOptions: { western: "pass", eastern: "offensive", mediterranean: "pass" },
  },
  italy: {
    brpBase: 75,
    brpCurrent: 75,
    brpSpentThisTurn: 0,
    growthRate: 0.33,
    isAtWar: false,
    atWarWith: [],
    isConquered: false,
    frontOptions: { western: "pass", eastern: "pass", mediterranean: "pass" },
  },
  britain: {
    brpBase: 125,
    brpCurrent: 125,
    brpSpentThisTurn: 0,
    growthRate: 0.5,
    isAtWar: true,
    atWarWith: ["germany"],
    isConquered: false,
    frontOptions: { western: "pass", eastern: "pass", mediterranean: "pass" },
  },
  france: {
    brpBase: 85,
    brpCurrent: 85,
    brpSpentThisTurn: 0,
    growthRate: 0.33,
    isAtWar: true,
    atWarWith: ["germany"],
    isConquered: false,
    frontOptions: { western: "pass", eastern: "pass", mediterranean: "pass" },
  },
  ussr: {
    brpBase: 90,
    brpCurrent: 90,
    brpSpentThisTurn: 0,
    growthRate: 0.5,
    isAtWar: false,
    atWarWith: [],
    isConquered: false,
    frontOptions: { western: "pass", eastern: "pass", mediterranean: "pass" },
  },
  usa: {
    brpBase: 150,
    brpCurrent: 150,
    brpSpentThisTurn: 0,
    growthRate: 0.5,
    isAtWar: false,
    atWarWith: [],
    isConquered: false,
    frontOptions: { western: "pass", eastern: "pass", mediterranean: "pass" },
  },
};

/**
 * Abbreviated 1939 starting unit positions.
 * These are approximate positions from the scenario cards.
 * Will be refined with exact hex positions during calibration.
 */
function make1939Units(): Unit[] {
  let nextId = 1;
  const u = (
    type: Unit["type"],
    nation: Unit["nation"],
    combat: number,
    movement: number,
    hex: HexCoord,
    label?: string
  ): Unit => ({
    id: `u${nextId++}`,
    type,
    nation,
    combat,
    movement,
    hex,
    isInverted: false,
    label,
  });

  return [
    // === GERMANY - at start positions ===
    // Ground forces in East Prussia / Poland border
    u("armor", "germany", 5, 5, { row: 10, col: 35 }, "1st Pz"),
    u("armor", "germany", 5, 5, { row: 10, col: 36 }, "2nd Pz"),
    u("armor", "germany", 5, 5, { row: 11, col: 35 }, "3rd Pz"),
    u("infantry", "germany", 3, 3, { row: 10, col: 34 }, "1st Inf"),
    u("infantry", "germany", 3, 3, { row: 11, col: 34 }, "2nd Inf"),
    u("infantry", "germany", 3, 3, { row: 11, col: 36 }, "3rd Inf"),
    u("infantry", "germany", 3, 3, { row: 12, col: 35 }, "4th Inf"),
    u("infantry", "germany", 3, 3, { row: 12, col: 34 }, "5th Inf"),
    u("infantry", "germany", 3, 3, { row: 9, col: 36 }, "6th Inf"),
    // Western border garrison
    u("infantry", "germany", 3, 3, { row: 12, col: 29 }, "7th Inf"),
    u("infantry", "germany", 3, 3, { row: 12, col: 30 }, "8th Inf"),
    u("infantry", "germany", 3, 3, { row: 13, col: 29 }, "9th Inf"),
    // Air
    u("air", "germany", 5, 4, { row: 11, col: 31 }, "Luftflotte 1"),
    u("air", "germany", 5, 4, { row: 11, col: 33 }, "Luftflotte 2"),
    u("air", "germany", 5, 4, { row: 12, col: 32 }, "Luftflotte 3"),
    // Navy
    u("fleet", "germany", 9, 0, { row: 8, col: 32 }, "Kriegsmarine"),

    // === BRITAIN ===
    u("infantry", "britain", 4, 3, { row: 8, col: 22 }, "BEF"),
    u("infantry", "britain", 3, 3, { row: 10, col: 21 }, "Home Guard"),
    u("air", "britain", 5, 4, { row: 9, col: 21 }, "RAF"),
    u("air", "britain", 5, 4, { row: 9, col: 22 }, "Coastal Cmd"),
    u("fleet", "britain", 9, 0, { row: 9, col: 20 }, "Home Fleet"),
    u("fleet", "britain", 9, 0, { row: 7, col: 20 }, "Force H"),

    // === FRANCE ===
    u("infantry", "france", 3, 3, { row: 14, col: 23 }, "1st Army"),
    u("infantry", "france", 3, 3, { row: 14, col: 24 }, "2nd Army"),
    u("infantry", "france", 3, 3, { row: 14, col: 25 }, "3rd Army"),
    u("infantry", "france", 3, 3, { row: 15, col: 23 }, "4th Army"),
    u("infantry", "france", 3, 3, { row: 15, col: 24 }, "5th Army"),
    u("armor", "france", 4, 5, { row: 15, col: 25 }, "DCR"),
    u("air", "france", 1, 4, { row: 16, col: 22 }, "Armée de l'Air"),
    u("fleet", "france", 9, 0, { row: 17, col: 18 }, "Marine Nat."),

    // === POLAND ===
    u("infantry", "poland", 3, 3, { row: 10, col: 37 }, "Poznań"),
    u("infantry", "poland", 3, 3, { row: 11, col: 37 }, "Łódź"),
    u("infantry", "poland", 3, 3, { row: 11, col: 38 }, "Kraków"),
    u("infantry", "poland", 3, 3, { row: 10, col: 38 }, "Modlin"),
    u("infantry", "poland", 1, 3, { row: 11, col: 39 }, "Lublin"),
    u("air", "poland", 2, 4, { row: 11, col: 38 }, "Lotnictwo"),

    // === USSR (deployed but not at war) ===
    u("infantry", "ussr", 3, 3, { row: 5, col: 47 }, "Leningrad MD"),
    u("infantry", "ussr", 3, 3, { row: 7, col: 47 }, "Moscow MD"),
    u("armor", "ussr", 5, 5, { row: 8, col: 48 }, "1st Tank"),
    u("infantry", "ussr", 3, 3, { row: 10, col: 47 }, "Kiev MD"),

    // === ITALY (neutral) ===
    u("infantry", "italy", 3, 3, { row: 24, col: 23 }, "1st Army"),
    u("infantry", "italy", 3, 3, { row: 25, col: 22 }, "2nd Army"),
    u("armor", "italy", 3, 5, { row: 24, col: 22 }, "Ariete"),
    u("air", "italy", 3, 4, { row: 24, col: 23 }, "Regia Aeron."),
    u("fleet", "italy", 9, 0, { row: 27, col: 25 }, "Regia Marina"),
  ];
}

export function createInitial1939Game(): GameState {
  return {
    turn: {
      year: 1939,
      season: "fall",
      phase: "dow_and_options",
      activeSide: "axis",
    },
    nations: { ...NATION_DEFAULTS_1939 },
    units: make1939Units(),
    selectedUnitId: null,
    selectedHex: null,
  };
}

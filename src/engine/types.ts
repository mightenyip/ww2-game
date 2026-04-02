// --- Hex Grid ---

export interface HexCoord {
  row: number; // 0-based index: A=0, B=1, ... Z=25, AA=26, ... NN=39
  col: number; // 1-based column number as printed on the map
}

export interface Point {
  x: number;
  y: number;
}

export interface HexGridConfig {
  hexSize: number;   // circumradius (center to vertex distance) in pixels
  originX: number;   // pixel X of hex (row=0, col=1) center
  originY: number;   // pixel Y of hex (row=0, col=1) center
}

// --- Nations ---

export type Side = "axis" | "allied";

export type Nation =
  | "germany"
  | "italy"
  | "britain"
  | "france"
  | "ussr"
  | "usa";

export type MinorNation =
  | "poland"
  | "finland"
  | "hungary"
  | "romania"
  | "bulgaria"
  | "yugoslavia"
  | "greece"
  | "turkey"
  | "spain"
  | "sweden"
  | "norway"
  | "denmark"
  | "netherlands"
  | "belgium"
  | "luxembourg"
  | "ireland"
  | "iraq"
  | "persia"
  | "vichy";

export const NATION_SIDE: Record<Nation, Side> = {
  germany: "axis",
  italy: "axis",
  britain: "allied",
  france: "allied",
  ussr: "allied",
  usa: "allied",
};

export const NATION_COLORS: Record<Nation | string, string> = {
  germany: "#1a1a1a",
  italy: "#4a6fa5",
  britain: "#1b3a6b",
  france: "#6baed6",
  ussr: "#c0392b",
  usa: "#4a7c59",
  neutral: "#8b8b6b",
};

// --- Units ---

export type UnitType =
  | "infantry"
  | "armor"
  | "airborne"
  | "replacement"
  | "air"
  | "fleet"
  | "partisan";

export interface Unit {
  id: string;
  type: UnitType;
  nation: Nation | MinorNation;
  combat: number;
  movement: number;
  hex: HexCoord;
  isInverted: boolean;
  label?: string; // e.g. "1st Pz" or "DAK"
}

// --- Game State ---

export type Season = "spring" | "summer" | "fall" | "winter";
export type Phase =
  | "year_start"
  | "initiative"
  | "dow_and_options"
  | "movement"
  | "combat"
  | "construction"
  | "strategic_redeployment";

export type FrontOption = "offensive" | "attrition" | "pass";

export interface TurnState {
  year: number;
  season: Season;
  phase: Phase;
  activeSide: Side;
}

export interface NationState {
  brpBase: number;
  brpCurrent: number;
  brpSpentThisTurn: number;
  growthRate: number;
  isAtWar: boolean;
  atWarWith: string[];
  isConquered: boolean;
  frontOptions: {
    western: FrontOption;
    eastern: FrontOption;
    mediterranean: FrontOption;
  };
}

export interface GameState {
  turn: TurnState;
  nations: Record<string, NationState>;
  units: Unit[];
  selectedUnitId: string | null;
  selectedHex: HexCoord | null;
}

// --- Row label utilities ---

const ROW_LABELS = [
  "A","B","C","D","E","F","G","H","I","J","K","L","M",
  "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
  "AA","BB","CC","DD","EE","FF","GG","HH","II","JJ","KK","LL","MM","NN",
];

export function rowIndexToLabel(index: number): string {
  return ROW_LABELS[index] ?? `?${index}`;
}

export function rowLabelToIndex(label: string): number {
  const idx = ROW_LABELS.indexOf(label.toUpperCase());
  return idx >= 0 ? idx : -1;
}

export function hexToString(hex: HexCoord): string {
  return `${rowIndexToLabel(hex.row)}${hex.col}`;
}

export function stringToHex(s: string): HexCoord | null {
  const match = s.match(/^([A-Z]{1,2})(\d+)$/i);
  if (!match) return null;
  const row = rowLabelToIndex(match[1]);
  const col = parseInt(match[2], 10);
  if (row < 0 || isNaN(col)) return null;
  return { row, col };
}

import { HexCoord, HexGridConfig, Point } from "./types";

const SQRT3 = Math.sqrt(3);

/**
 * Get the pixel width of a single hex (flat-edge to flat-edge for pointy-top).
 */
export function hexWidth(config: HexGridConfig): number {
  return SQRT3 * config.hexSize;
}

/**
 * Get the pixel height of a single hex (vertex to vertex for pointy-top).
 */
export function hexHeight(config: HexGridConfig): number {
  return 2 * config.hexSize;
}

/**
 * Vertical distance between row centers.
 */
export function rowSpacing(config: HexGridConfig): number {
  return 1.5 * config.hexSize;
}

/**
 * Convert hex grid coordinates to pixel position (center of hex).
 * Uses even-r offset: even rows are not shifted, odd rows shift right by half width.
 */
export function hexToPixel(hex: HexCoord, config: HexGridConfig): Point {
  const w = hexWidth(config);
  const offset = hex.row % 2 === 1 ? w / 2 : 0;
  return {
    x: (hex.col - 1) * w + offset + config.originX,
    y: hex.row * rowSpacing(config) + config.originY,
  };
}

/**
 * Convert pixel coordinates to the nearest hex.
 * Checks candidate hex and its neighbors to find the true closest.
 */
export function pixelToHex(px: number, py: number, config: HexGridConfig): HexCoord {
  const w = hexWidth(config);
  const rs = rowSpacing(config);

  // Approximate row
  const approxRow = (py - config.originY) / rs;
  const row = Math.round(approxRow);

  // Approximate col for this row
  const offset = row % 2 === 1 ? w / 2 : 0;
  const approxCol = (px - config.originX - offset) / w + 1;
  const col = Math.round(approxCol);

  // Check this hex and its 6 neighbors, return the closest center
  const candidates: HexCoord[] = [
    { row, col },
    { row, col: col - 1 },
    { row, col: col + 1 },
    { row: row - 1, col },
    { row: row - 1, col: col + (row % 2 === 1 ? 0 : -1) },
    { row: row - 1, col: col + (row % 2 === 1 ? 1 : 0) },
    { row: row + 1, col },
    { row: row + 1, col: col + (row % 2 === 1 ? 0 : -1) },
    { row: row + 1, col: col + (row % 2 === 1 ? 1 : 0) },
  ];

  let bestHex = candidates[0];
  let bestDist = Infinity;

  for (const candidate of candidates) {
    const center = hexToPixel(candidate, config);
    const dx = px - center.x;
    const dy = py - center.y;
    const dist = dx * dx + dy * dy;
    if (dist < bestDist) {
      bestDist = dist;
      bestHex = candidate;
    }
  }

  return bestHex;
}

/**
 * Get the 6 corner points of a pointy-top hex.
 * Corners start at top vertex and go clockwise.
 */
export function hexCorners(hex: HexCoord, config: HexGridConfig): Point[] {
  const center = hexToPixel(hex, config);
  const corners: Point[] = [];

  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i - 90; // start at top, go clockwise
    const angleRad = (Math.PI / 180) * angleDeg;
    corners.push({
      x: center.x + config.hexSize * Math.cos(angleRad),
      y: center.y + config.hexSize * Math.sin(angleRad),
    });
  }

  return corners;
}

/**
 * Get SVG polygon points string for a hex.
 */
export function hexPolygonPoints(hex: HexCoord, config: HexGridConfig): string {
  return hexCorners(hex, config)
    .map((p) => `${p.x},${p.y}`)
    .join(" ");
}

/**
 * Get the 6 neighbors of a hex in even-r offset coordinates.
 */
export function hexNeighbors(hex: HexCoord): HexCoord[] {
  const isOdd = hex.row % 2 === 1;
  if (isOdd) {
    return [
      { row: hex.row - 1, col: hex.col },     // upper-left
      { row: hex.row - 1, col: hex.col + 1 }, // upper-right
      { row: hex.row, col: hex.col - 1 },     // left
      { row: hex.row, col: hex.col + 1 },     // right
      { row: hex.row + 1, col: hex.col },     // lower-left
      { row: hex.row + 1, col: hex.col + 1 }, // lower-right
    ];
  } else {
    return [
      { row: hex.row - 1, col: hex.col - 1 }, // upper-left
      { row: hex.row - 1, col: hex.col },     // upper-right
      { row: hex.row, col: hex.col - 1 },     // left
      { row: hex.row, col: hex.col + 1 },     // right
      { row: hex.row + 1, col: hex.col - 1 }, // lower-left
      { row: hex.row + 1, col: hex.col },     // lower-right
    ];
  }
}

/**
 * Distance between two hexes in hex steps.
 */
export function hexDistance(a: HexCoord, b: HexCoord): number {
  // Convert offset to cube coordinates for distance calculation
  const aCube = offsetToCube(a);
  const bCube = offsetToCube(b);
  return Math.max(
    Math.abs(aCube.q - bCube.q),
    Math.abs(aCube.r - bCube.r),
    Math.abs(aCube.s - bCube.s)
  );
}

interface CubeCoord {
  q: number;
  r: number;
  s: number;
}

function offsetToCube(hex: HexCoord): CubeCoord {
  const col = hex.col - 1; // 0-based
  const row = hex.row;
  const q = col - (row - (row & 1)) / 2;
  const r = row;
  const s = -q - r;
  return { q, r, s };
}

/**
 * Check if a hex is within reasonable map bounds.
 */
export function isValidHex(hex: HexCoord): boolean {
  return hex.row >= 0 && hex.row <= 39 && hex.col >= 1 && hex.col <= 62;
}

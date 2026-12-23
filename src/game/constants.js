// High-contrast, vibrant marker colors that pop on the warm-cream artboard
export const MARKER_COLORS = [
  '#E11D48', // Crimson Rose
  '#2563EB', // Cobalt Blue
  '#059669', // Emerald Green
  '#EA580C', // Vivid Orange
  '#7C3AED', // Royal Purple
  '#0D9488', // Deep Teal
  '#DB2777', // Hot Magenta
  '#D97706', // Amber Gold
  '#4F46E5', // Indigo
  '#65A30D', // Apple Lime
  '#0891B2', // Ocean Cyan
  '#9333EA', // Electric Violet
];

export const DEFAULT_SETTINGS = {
  strokesPerPlayer: 2,
  rounds: 5,
  category: 'all',
};

export const STROKE_OPTIONS = [2, 3];
export const ROUND_OPTIONS = [3, 5, 8];
export const MIN_PLAYERS = 3;

export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 750;

export const LOBBY_URL = 'https://boardroomarcade.com';

export function pickDistinctColor(usedColors = [], preferredColor = null) {
  const normalizedUsed = new Set(usedColors.map((c) => String(c || '').toLowerCase()));
  if (preferredColor && !normalizedUsed.has(preferredColor.toLowerCase())) {
    return preferredColor;
  }
  const available = MARKER_COLORS.find((c) => !normalizedUsed.has(c.toLowerCase()));
  if (available) return available;
  return MARKER_COLORS[usedColors.length % MARKER_COLORS.length];
}

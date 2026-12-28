// High-contrast, vibrant marker colours that pop clearly on the cream artboard
export const MARKER_COLORS = [
  '#E11D48', // Crimson Rose
  '#2563EB', // Cobalt Blue
  '#059669', // Emerald Green
  '#EA580C', // Vivid Orange
  '#7C3AED', // Royal Purple
  '#0D9488', // Deep Teal
  '#DB2777', // Hot Magenta
  '#C97A00', // Deep Ochre Amber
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

export function getRelativeLuminance(hex) {
  const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return 0.3;
  const num = parseInt(m[1], 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const toLin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

// Remap pale yellows / high-luminance hues (> 0.72) to deep ochre so strokes are always visible on Cream paper
export function sanitizeMarkerColor(color) {
  if (!color) return '#C97A00';
  const trimmed = String(color).trim();
  const upper = trimmed.toUpperCase();
  if (upper === '#FFD166' || getRelativeLuminance(upper) > 0.72) {
    return '#C97A00';
  }
  return trimmed;
}

export function pickDistinctColor(usedColors = [], preferredColor = null) {
  const normalizedUsed = new Set(usedColors.map((c) => String(c || '').toLowerCase()));
  const safePreferred = preferredColor ? sanitizeMarkerColor(preferredColor) : null;
  if (safePreferred && !normalizedUsed.has(safePreferred.toLowerCase())) {
    return safePreferred;
  }
  const available = MARKER_COLORS.find((c) => !normalizedUsed.has(c.toLowerCase()));
  if (available) return available;
  return MARKER_COLORS[usedColors.length % MARKER_COLORS.length];
}

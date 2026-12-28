import React, { useRef, useState, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT, sanitizeMarkerColor } from '../game/constants';

// Ramer-Douglas-Peucker simplification for crisp, compact strokes
function perpendicularDistance(pt, lineStart, lineEnd) {
  const dx = lineEnd[0] - lineStart[0];
  const dy = lineEnd[1] - lineStart[1];
  const magSq = dx * dx + dy * dy;
  if (magSq === 0) {
    return Math.hypot(pt[0] - lineStart[0], pt[1] - lineStart[1]);
  }
  const t = ((pt[0] - lineStart[0]) * dx + (pt[1] - lineStart[1]) * dy) / magSq;
  const projX = lineStart[0] + t * dx;
  const projY = lineStart[1] + t * dy;
  return Math.hypot(pt[0] - projX, pt[1] - projY);
}

function simplifyRDP(points, epsilon = 2.6) {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let index = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i++) {
    const d = perpendicularDistance(points[i], points[0], points[end]);
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }
  if (maxDist > epsilon) {
    const left = simplifyRDP(points.slice(0, index + 1), epsilon);
    const right = simplifyRDP(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[end]];
}

// Convert [[x,y], ...] into a smooth quadratic Bezier SVG path
export function pointsToSvgPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    const [x, y] = points[0];
    return `M ${x} ${y} L ${x + 0.1} ${y + 0.1}`;
  }
  if (points.length === 2) {
    return `M ${points[0][0]} ${points[0][1]} L ${points[1][0]} ${points[1][1]}`;
  }
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = ((points[i][0] + points[i + 1][0]) / 2).toFixed(1);
    const midY = ((points[i][1] + points[i + 1][1]) / 2).toFixed(1);
    d += ` Q ${points[i][0]} ${points[i][1]}, ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

export default function DrawingCanvas({
  strokes = [],
  draftStroke = null,
  activeColor = '#2563EB',
  interactive = false,
  onStrokeComplete,
  strokeWidth = 10,
  className = '',
  highlightLatest = false,
  highlightedPlayerId = null,
}) {
  const svgRef = useRef(null);
  const drawingRef = useRef(false);
  const pointerIdRef = useRef(null);
  const livePointsRef = useRef([]);
  const [livePoints, setLivePoints] = useState(null);

  const safeActiveColor = sanitizeMarkerColor(activeColor);

  const getSvgPoint = useCallback((e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    const clampedX = Math.round(Math.max(6, Math.min(CANVAS_WIDTH - 6, x)) * 10) / 10;
    const clampedY = Math.round(Math.max(6, Math.min(CANVAS_HEIGHT - 6, y)) * 10) / 10;
    return [clampedX, clampedY];
  }, []);

  const handlePointerDown = (e) => {
    if (!interactive || draftStroke) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const pt = getSvgPoint(e);
    if (!pt) return;

    drawingRef.current = true;
    pointerIdRef.current = e.pointerId;
    livePointsRef.current = [pt];
    setLivePoints([pt]);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on unsupported browsers
    }
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || e.pointerId !== pointerIdRef.current) return;
    e.preventDefault();
    const pt = getSvgPoint(e);
    if (!pt) return;

    const pts = livePointsRef.current;
    const prev = pts[pts.length - 1];
    const dist = Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    if (dist < 2.2) return; // Filter micro-jitter while preserving short deliberate strokes

    pts.push(pt);
    setLivePoints([...pts]);
  };

  const finishStroke = (e) => {
    if (!drawingRef.current || e.pointerId !== pointerIdRef.current) return;
    drawingRef.current = false;
    pointerIdRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    const raw = livePointsRef.current;
    livePointsRef.current = [];
    setLivePoints(null);

    // Ignore accidental stray taps (< 3 points or < 6px total path distance)
    let totalDistance = 0;
    for (let i = 1; i < raw.length; i++) {
      totalDistance += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    }
    if (raw.length < 3 || totalDistance < 6) {
      return;
    }

    const simplified = simplifyRDP(raw, 2.5);
    const rounded = simplified.map(([x, y]) => [Math.round(x), Math.round(y)]);
    if (rounded.length < 2) return;
    onStrokeComplete?.(rounded);
  };

  return (
    <div
      className={`artboard ${interactive && !draftStroke ? 'artboard--interactive' : ''} ${className}`}
    >
      <svg
        ref={svgRef}
        className="artboard__svg"
        viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
      >
        {/* Warm Cream paper surface */}
        <rect
          x="0"
          y="0"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          fill="#F4EBD9"
        />
        {/* Crisp artist registration dots in corners */}
        <g opacity="0.2" fill="#111312">
          <circle cx="28" cy="28" r="3.2" />
          <circle cx={CANVAS_WIDTH - 28} cy="28" r="3.2" />
          <circle cx="28" cy={CANVAS_HEIGHT - 28} r="3.2" />
          <circle cx={CANVAS_WIDTH - 28} cy={CANVAS_HEIGHT - 28} r="3.2" />
        </g>

        {/* Committed strokes */}
        {strokes.map((stroke, idx) => {
          const isLatest = highlightLatest && idx === strokes.length - 1;
          const isHighlighted =
            Boolean(highlightedPlayerId) && stroke.playerId === highlightedPlayerId;
          const isDimmed =
            Boolean(highlightedPlayerId) && stroke.playerId !== highlightedPlayerId;
          const safeStrokeColor = sanitizeMarkerColor(stroke.color);
          const pathD = pointsToSvgPath(stroke.points);
          return (
            <g key={stroke.id || idx}>
              {isHighlighted && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#111312"
                  strokeWidth={strokeWidth + 8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.45"
                />
              )}
              <path
                d={pathD}
                fill="none"
                stroke={safeStrokeColor}
                strokeWidth={isHighlighted ? strokeWidth + 3 : strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={isDimmed ? 0.16 : 1}
                className={isLatest ? 'stroke-pop' : ''}
              />
            </g>
          );
        })}

        {/* Draft stroke awaiting Confirm / Redraw */}
        {draftStroke && draftStroke.length >= 2 && (
          <path
            d={pointsToSvgPath(draftStroke)}
            fill="none"
            stroke={safeActiveColor}
            strokeWidth={strokeWidth + 1}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.92"
            className="stroke-draft"
          />
        )}

        {/* Live stroke currently being drawn */}
        {livePoints && livePoints.length >= 1 && (
          <path
            d={pointsToSvgPath(livePoints)}
            fill="none"
            stroke={safeActiveColor}
            strokeWidth={strokeWidth + 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
}

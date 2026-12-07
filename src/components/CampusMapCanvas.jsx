import React, { useEffect, useRef, useState } from 'react';
import {
  CAMPUS_ZONES,
  LOCATIONS,
  MAP_CONFIG,
  PATH_SEGMENTS,
  REFERENCE_OVERLAY,
  TILE_TYPES,
} from '../data/campusConfig';
import { getLocationAtTile } from '../engine/mapGrid';
import {
  drawLocationSprite,
  drawStudentSprite,
  drawTerrainTile,
} from '../engine/pixelSprites';

/**
 * Interactive 2D HTML5 Canvas for the REVA Pokémon Campus Map.
 * Supports crisp pixel-art rendering, pan/zoom, click-to-navigate buildings,
 * highlighted walking route, animated student sprite, and editable tile grid overlay.
 */
export default function CampusMapCanvas({
  grid,
  characterPos,
  characterDir,
  walkFrame,
  route,
  selectedDestId,
  zoom,
  pan,
  showGrid,
  onPanChange,
  onZoomChange,
  onSelectLocation,
  onViewportResize,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const refImageRef = useRef(null);

  const [hoveredLocId, setHoveredLocId] = useState(null);
  const [hoveredTile, setHoveredTile] = useState(null);
  const [animTick, setAnimTick] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  // Load optional reference image if configured
  useEffect(() => {
    if (!REFERENCE_OVERLAY.imageUrl) {
      refImageRef.current = null;
      return;
    }
    const img = new Image();
    img.src = REFERENCE_OVERLAY.imageUrl;
    img.onload = () => {
      refImageRef.current = img;
    };
  }, []);

  // Ambient animation ticker (water shimmer, swaying flowers, route pulse)
  useEffect(() => {
    const id = setInterval(() => {
      setAnimTick((t) => (t + 1) % 60);
    }, 350);
    return () => clearInterval(id);
  }, []);

  // ResizeObserver for responsive canvas
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const nextW = Math.max(1, Math.floor(rect.width * dpr));
      const nextH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        setCanvasSize({ width: nextW, height: nextH });
      }
      onViewportResize?.({ width: rect.width, height: rect.height });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [onViewportResize]);

  // Convert screen/client coords to map tile coords
  const screenToTile = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    const worldX = (sx - pan.x) / zoom;
    const worldY = (sy - pan.y) / zoom;
    const tx = Math.floor(worldX / MAP_CONFIG.tileSize);
    const ty = Math.floor(worldY / MAP_CONFIG.tileSize);

    if (tx < 0 || tx >= MAP_CONFIG.cols || ty < 0 || ty >= MAP_CONFIG.rows) {
      return null;
    }
    return { x: tx, y: ty };
  };

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const S = MAP_CONFIG.tileSize;
    const mapW = MAP_CONFIG.cols * S;
    const mapH = MAP_CONFIG.rows * S;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#14261c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.scale(dpr, dpr);
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);
    ctx.imageSmoothingEnabled = false;

    const animFrame = Math.floor(animTick / 2);

    // 1. Terrain tiles
    for (let y = 0; y < MAP_CONFIG.rows; y++) {
      for (let x = 0; x < MAP_CONFIG.cols; x++) {
        drawTerrainTile(ctx, grid[y][x], x, y, x * S, y * S, S, animFrame);
      }
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(230, 225, 203, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([S * 0.7, S * 0.55]);
    for (const segment of PATH_SEGMENTS) {
      if (segment.type !== TILE_TYPES.ROAD) continue;
      ctx.beginPath();
      if (segment.w >= segment.h) {
        const centerY = (segment.y + segment.h / 2) * S;
        ctx.moveTo(segment.x * S, centerY);
        ctx.lineTo((segment.x + segment.w) * S, centerY);
      } else {
        const centerX = (segment.x + segment.w / 2) * S;
        ctx.moveTo(centerX, segment.y * S);
        ctx.lineTo(centerX, (segment.y + segment.h) * S);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Optional reference image overlay (for aligning real campus map later)
    if (refImageRef.current) {
      ctx.save();
      ctx.globalAlpha = REFERENCE_OVERLAY.opacity;
      ctx.drawImage(refImageRef.current, 0, 0, mapW, mapH);
      ctx.restore();
    }

    // 3. Buildings & Special Zones
    for (const loc of LOCATIONS) {
      drawLocationSprite(
        ctx,
        loc,
        S,
        loc.id === selectedDestId,
        loc.id === hoveredLocId
      );
    }

    ctx.save();
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const zone of CAMPUS_ZONES) {
      const labelX = zone.x * S;
      const labelY = zone.y * S;
      const labelW = ctx.measureText(zone.name).width + 10;
      ctx.fillStyle = 'rgba(17, 35, 25, 0.88)';
      ctx.fillRect(labelX, labelY, labelW, 13);
      ctx.strokeStyle = 'rgba(231, 220, 159, 0.8)';
      ctx.lineWidth = 1;
      ctx.strokeRect(labelX, labelY, labelW, 13);
      ctx.fillStyle = '#f6e8aa';
      ctx.fillText(zone.name, labelX + 5, labelY + 6.5);
    }
    ctx.restore();

    drawCampusDecorations(ctx, S);

    // 4. Highlighted Walking Route
    if (route && route.length > 1) {
      ctx.save();
      // Glowing outer path
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.45)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      route.forEach((pt, idx) => {
        const cx = pt.x * S + S / 2;
        const cy = pt.y * S + S / 2;
        if (idx === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();

      // Animated dashed inner trail
      ctx.strokeStyle = '#fff176';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = -(animTick * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Destination pulsing target ring
      const dest = route[route.length - 1];
      const pulse = 5 + (animTick % 3);
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dest.x * S + S / 2, dest.y * S + S / 2, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function drawCampusDecorations(ctx, S) {
      const benches = [
        { x: 39, y: 19 },
        { x: 49, y: 25 },
        { x: 80, y: 37 },
        { x: 80, y: 40 },
      ];
      const streetlights = [
        { x: 35, y: 31 },
        { x: 35, y: 42 },
        { x: 35, y: 56 },
        { x: 99, y: 43 },
        { x: 99, y: 57 },
        { x: 12, y: 13 },
      ];

      ctx.save();
      for (const bench of benches) {
        const x = bench.x * S;
        const y = bench.y * S;
        ctx.fillStyle = 'rgba(17, 24, 39, 0.28)';
        ctx.fillRect(x + 2, y + 10, 13, 3);
        ctx.fillStyle = '#6f4329';
        ctx.fillRect(x + 2, y + 5, 13, 4);
        ctx.fillStyle = '#b7834e';
        ctx.fillRect(x + 2, y + 4, 13, 2);
        ctx.fillStyle = '#4b3426';
        ctx.fillRect(x + 4, y + 9, 2, 4);
        ctx.fillRect(x + 12, y + 9, 2, 4);
      }

      for (const light of streetlights) {
        const x = light.x * S;
        const y = light.y * S;
        ctx.fillStyle = 'rgba(13, 20, 15, 0.3)';
        ctx.fillRect(x + 4, y + 12, 9, 2);
        ctx.fillStyle = '#3e4b46';
        ctx.fillRect(x + 8, y + 4, 2, 9);
        ctx.fillRect(x + 5, y + 3, 8, 2);
        ctx.fillStyle = '#f5dc8b';
        ctx.fillRect(x + 6, y + 1, 6, 3);
        ctx.fillStyle = 'rgba(255, 224, 138, 0.2)';
        ctx.fillRect(x + 3, y - 1, 12, 7);
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect((33 + i * 0.7) * S, 8 * S + i * 2, 3, 8);
        ctx.fillRect(97 * S + i * 2, 41 * S, 8, 3);
      }
      ctx.restore();
    }

    // 5. Student Character Sprite
    drawStudentSprite(
      ctx,
      characterPos.x * S,
      characterPos.y * S,
      S,
      characterDir,
      walkFrame
    );

    // 6. Crisp Pixel Building Labels
    ctx.save();
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const loc of LOCATIONS) {
      const { x, y, w, h } = loc.buildingRect;
      const lx = (x + w / 2) * S;
      const ly = loc.id === 'main-gate' ? (y + h) * S + 8 : y * S - 7;
      const label =
        loc.category === 'Academic Block' || loc.buildingRect.w >= 12
          ? loc.name.toUpperCase()
          : loc.shortName.toUpperCase();
      const metrics = ctx.measureText(label);
      const padX = 4;
      const boxW = metrics.width + padX * 2;
      const boxH = 11;

      ctx.fillStyle =
        loc.id === selectedDestId
          ? 'rgba(180, 83, 9, 0.92)'
          : 'rgba(17, 24, 39, 0.84)';
      ctx.fillRect(lx - boxW / 2, ly - boxH / 2, boxW, boxH);
      ctx.strokeStyle = loc.id === selectedDestId ? '#ffd700' : '#cbd5e0';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(lx - boxW / 2, ly - boxH / 2, boxW, boxH);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, lx, ly + 0.5);
    }
    ctx.restore();

    // 7. Optional Editable Grid & Tile Coordinate Inspector
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= MAP_CONFIG.cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * S, 0);
        ctx.lineTo(x * S, mapH);
        ctx.stroke();
      }
      for (let y = 0; y <= MAP_CONFIG.rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * S);
        ctx.lineTo(mapW, y * S);
        ctx.stroke();
      }

      if (hoveredTile) {
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hoveredTile.x * S, hoveredTile.y * S, S, S);
      }
      ctx.restore();
    }

    ctx.restore();
  }, [
    grid,
    characterPos,
    characterDir,
    walkFrame,
    route,
    selectedDestId,
    hoveredLocId,
    hoveredTile,
    zoom,
    pan,
    showGrid,
    animTick,
    canvasSize,
  ]);

  // Pointer handlers (Pan + Click building)
  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const tile = screenToTile(e.clientX, e.clientY);
    setHoveredTile(tile);
    if (tile) {
      const loc = getLocationAtTile(tile.x, tile.y);
      setHoveredLocId(loc?.id || null);
    } else {
      setHoveredLocId(null);
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    onPanChange({
      x: dragRef.current.origPanX + dx,
      y: dragRef.current.origPanY + dy,
    });
  };

  const handlePointerUp = (e) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (!wasMoved) {
      const tile = screenToTile(e.clientX, e.clientY);
      if (tile) {
        const loc = getLocationAtTile(tile.x, tile.y);
        if (loc) {
          onSelectLocation(loc.id);
        }
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const handleWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.9;
      onZoomChange(factor, e.clientX, e.clientY, canvas);
    };
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [onZoomChange]);

  return (
    <div ref={containerRef} className="campus-canvas-container">
      <canvas
        ref={canvasRef}
        className={`campus-canvas ${hoveredLocId ? 'is-pointer' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          setHoveredTile(null);
          setHoveredLocId(null);
        }}
      />

      {showGrid && hoveredTile && (
        <div className="tile-coord-badge">
          Tile ({hoveredTile.x}, {hoveredTile.y})
          {hoveredLocId ? ` • ${hoveredLocId}` : ''}
        </div>
      )}
    </div>
  );
}

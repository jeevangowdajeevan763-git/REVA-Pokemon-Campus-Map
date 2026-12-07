import { TILE_TYPES } from '../data/campusConfig';

/**
 * 16-bit GBA Pokémon FireRed / Emerald inspired pixel-art renderer.
 * Draws crisp pixel-aligned tiles, buildings, props, and animated student sprite.
 */

// Deterministic pseudo-random helper for tile texture variation
function hash2d(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Draw a single 16x16 terrain tile at pixel coordinates (px, py).
 */
export function drawTerrainTile(ctx, type, x, y, px, py, S, animFrame) {
  const h = hash2d(x, y);

  switch (type) {
    case TILE_TYPES.GRASS: {
      ctx.fillStyle = '#58b848';
      ctx.fillRect(px, py, S, S);
      // Subtle FireRed grass blades
      ctx.fillStyle = '#48a038';
      if (h > 0.35) {
        ctx.fillRect(px + 3, py + 4, 2, 2);
        ctx.fillRect(px + 10, py + 11, 2, 2);
      }
      if (h > 0.72) {
        ctx.fillStyle = '#70d058';
        ctx.fillRect(px + 11, py + 3, 2, 1);
        ctx.fillRect(px + 4, py + 12, 2, 1);
      }
      break;
    }

    case TILE_TYPES.FLOWERS: {
      ctx.fillStyle = '#58b848';
      ctx.fillRect(px, py, S, S);
      const sway = animFrame % 2 === 0 ? 0 : 1;
      // Flower stems
      ctx.fillStyle = '#2d7a24';
      ctx.fillRect(px + 3 + sway, py + 5, 1, 3);
      ctx.fillRect(px + 10 - sway, py + 11, 1, 3);
      // Petals (alternating red/yellow Pokémon flowers)
      const isRed = (x + y) % 2 === 0;
      ctx.fillStyle = isRed ? '#e53e3e' : '#f6e05e';
      ctx.fillRect(px + 2 + sway, py + 3, 3, 3);
      ctx.fillRect(px + 9 - sway, py + 9, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 3 + sway, py + 4, 1, 1);
      ctx.fillRect(px + 10 - sway, py + 10, 1, 1);
      break;
    }

    case TILE_TYPES.TREE: {
      // Grass base
      ctx.fillStyle = '#48a038';
      ctx.fillRect(px, py, S, S);
      // Trunk shadow
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(px + 6, py + 11, 4, 5);
      // Outer dark canopy
      ctx.fillStyle = '#1e5c2e';
      ctx.fillRect(px + 2, py + 2, 12, 10);
      ctx.fillRect(px + 1, py + 4, 14, 7);
      // Mid green canopy
      ctx.fillStyle = '#2e803c';
      ctx.fillRect(px + 3, py + 2, 10, 8);
      ctx.fillRect(px + 2, py + 4, 12, 5);
      // Top highlight
      ctx.fillStyle = '#48a84c';
      ctx.fillRect(px + 4, py + 3, 7, 3);
      ctx.fillRect(px + 3, py + 4, 4, 2);
      break;
    }

    case TILE_TYPES.PATH_STONE: {
      ctx.fillStyle = '#c8c4b8';
      ctx.fillRect(px, py, S, S);
      // Cobblestone grid lines
      ctx.fillStyle = '#a8a296';
      ctx.fillRect(px, py + 7, S, 1);
      ctx.fillRect(px, py + 15, S, 1);
      ctx.fillRect(px + 7, py, 1, 7);
      ctx.fillRect(px + 15, py + 8, 1, 7);
      // Light highlights
      ctx.fillStyle = '#dedad0';
      ctx.fillRect(px + 2, py + 2, 4, 2);
      ctx.fillRect(px + 9, py + 10, 4, 2);
      break;
    }

    case TILE_TYPES.PLAZA: {
      ctx.fillStyle = '#d8d2c5';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#b8b0a0';
      ctx.fillRect(px, py + 15, S, 1);
      ctx.fillRect(px + 15, py, 1, S);
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = '#e6e0d4';
        ctx.fillRect(px + 2, py + 2, 11, 11);
      } else {
        ctx.fillStyle = '#c7bfae';
        ctx.fillRect(px + 2, py + 2, 11, 11);
      }
      break;
    }

    case TILE_TYPES.PATH_DIRT: {
      ctx.fillStyle = '#d4a86a';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#ba8e52';
      if (h > 0.3) {
        ctx.fillRect(px + 3, py + 4, 2, 1);
        ctx.fillRect(px + 10, py + 11, 3, 1);
      }
      ctx.fillStyle = '#e4be84';
      if (h > 0.6) {
        ctx.fillRect(px + 9, py + 3, 2, 1);
        ctx.fillRect(px + 4, py + 12, 2, 1);
      }
      break;
    }

    case TILE_TYPES.WATER: {
      ctx.fillStyle = '#3890e8';
      ctx.fillRect(px, py, S, S);
      // Animated Pokémon water shimmer
      const shift = (animFrame % 4) * 2;
      ctx.fillStyle = '#68b8f8';
      ctx.fillRect(px + ((2 + shift) % 12), py + 4, 4, 1);
      ctx.fillRect(px + ((8 + shift) % 12), py + 11, 4, 1);
      ctx.fillStyle = '#98d8ff';
      ctx.fillRect(px + ((3 + shift) % 12), py + 4, 2, 1);
      break;
    }

    case TILE_TYPES.SPORTS_TRACK: {
      ctx.fillStyle = '#c05621';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 1, py + 7, S - 2, 1);
      break;
    }

    case TILE_TYPES.SPORTS_TURF: {
      // Alternating mowed grass stripes
      ctx.fillStyle = x % 2 === 0 ? '#38a169' : '#2f855a';
      ctx.fillRect(px, py, S, S);
      break;
    }

    case TILE_TYPES.PARKING: {
      ctx.fillStyle = '#4a5568';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#3c4556';
      if (h > 0.5) ctx.fillRect(px + 4, py + 6, 2, 2);
      break;
    }

    case TILE_TYPES.ROAD: {
      ctx.fillStyle = '#3b4252';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#4c566a';
      if (h > 0.65) ctx.fillRect(px + 3, py + 5, 2, 1);
      if (h > 0.82) ctx.fillRect(px + 10, py + 12, 3, 1);
      break;
    }

    case TILE_TYPES.COURT: {
      ctx.fillStyle = '#c05621';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#dd6b20';
      ctx.fillRect(px + 1, py + 1, S - 2, S - 2);
      break;
    }

    default: {
      ctx.fillStyle = '#58b848';
      ctx.fillRect(px, py, S, S);
    }
  }
}

/**
 * Draws detailed 16-bit pixel-art university buildings & special zones.
 */
export function drawLocationSprite(ctx, loc, S, isSelected, isHovered) {
  const { x, y, w, h } = loc.buildingRect;
  const px = x * S;
  const py = y * S;
  const pw = w * S;
  const ph = h * S;
  const pal = loc.palette;

  // Special non-building zones: Sports Ground, Courts, Park, Parking, Main Gate
  if (loc.id === 'sports-ground') {
    drawSportsGroundDetails(ctx, px, py, pw, ph, S);
  } else if (loc.id === 'basketball-courts' || loc.id === 'badminton-court') {
    drawCourtDetails(ctx, px, py, pw, ph, S, loc.id);
  } else if (loc.id === 'green-park') {
    drawParkDetails(ctx, px, py, pw, ph, S);
  } else if (
    loc.id === 'parking-north' ||
    loc.id === 'parking-west' ||
    loc.id === 'bus-transport-area'
  ) {
    drawParkingDetails(ctx, px, py, pw, ph, S);
  } else if (loc.id === 'main-gate') {
    drawMainGate(ctx, px, py, pw, ph, S, pal);
  } else {
    drawPixelBuilding(ctx, px, py, pw, ph, S, loc);
  }

  // Selection or hover highlight border + unverified indicator
  if (isSelected || isHovered) {
    ctx.save();
    ctx.strokeStyle = isSelected ? '#ffd700' : '#ffffff';
    ctx.lineWidth = isSelected ? 2.5 : 1.5;
    ctx.strokeRect(px - 2, py - 2, pw + 4, ph + 4);
    ctx.restore();
  }
}

function drawCourtDetails(ctx, px, py, pw, ph, S, id) {
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
  const midY = py + ph / 2;
  ctx.beginPath();
  ctx.moveTo(px + 3, midY);
  ctx.lineTo(px + pw - 3, midY);
  ctx.stroke();
  if (id === 'basketball-courts') {
    ctx.beginPath();
    ctx.arc(px + pw / 2, midY, S * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawParkDetails(ctx, px, py, pw, ph, S) {
  // Saugandhika Open-Air Stage & two cylindrical gazebos
  const stageX = px + pw / 2 - 14;
  const stageY = py + ph / 2 - 8;
  ctx.fillStyle = '#cbd5e0';
  ctx.fillRect(stageX, stageY, 28, 16);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(stageX + 2, stageY + 2, 24, 12);
  // Two gazebos
  ctx.fillStyle = '#b83b3b';
  ctx.fillRect(stageX - 12, stageY + 2, 10, 10);
  ctx.fillRect(stageX + 30, stageY + 2, 10, 10);
  // Park benches
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(px + 8, py + ph - 12, 12, 4);
  ctx.fillRect(px + pw - 20, py + ph - 12, 12, 4);
}

function drawMainGate(ctx, px, py, pw, ph, S, pal) {
  // Left & Right Brick Pillars
  const pillarW = 2 * S;
  // Left pillar
  ctx.fillStyle = pal.wallShadow;
  ctx.fillRect(px + 2, py + 4, pillarW - 4, ph - 4);
  ctx.fillStyle = pal.wall;
  ctx.fillRect(px + 3, py + 4, pillarW - 6, ph - 6);
  ctx.fillStyle = pal.roof;
  ctx.fillRect(px, py, pillarW, 8);
  ctx.fillStyle = pal.roofDark;
  ctx.fillRect(px, py + 7, pillarW, 2);

  // Right pillar
  const rx = px + pw - pillarW;
  ctx.fillStyle = pal.wallShadow;
  ctx.fillRect(rx + 2, py + 4, pillarW - 4, ph - 4);
  ctx.fillStyle = pal.wall;
  ctx.fillRect(rx + 3, py + 4, pillarW - 6, ph - 6);
  ctx.fillStyle = pal.roof;
  ctx.fillRect(rx, py, pillarW, 8);
  ctx.fillStyle = pal.roofDark;
  ctx.fillRect(rx, py + 7, pillarW, 2);

  // Overhead REVA Archway Banner
  ctx.fillStyle = '#1a365d';
  ctx.fillRect(px + pillarW - 2, py + 2, pw - pillarW * 2 + 4, 12);
  ctx.fillStyle = '#d69e2e';
  ctx.fillRect(px + pillarW - 2, py + 2, pw - pillarW * 2 + 4, 2);
  ctx.fillRect(px + pillarW - 2, py + 12, pw - pillarW * 2 + 4, 2);
}

function drawSportsGroundDetails(ctx, px, py, pw, ph, S) {
  // White field boundary & center circle
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px + S + 4, py + S + 4, pw - 2 * S - 8, ph - 2 * S - 8);

  // Center line
  const midX = px + pw / 2;
  const midY = py + ph / 2;
  ctx.beginPath();
  ctx.moveTo(midX, py + S + 4);
  ctx.lineTo(midX, py + ph - S - 4);
  ctx.stroke();

  // Center circle
  ctx.beginPath();
  ctx.arc(midX, midY, S * 1.1, 0, Math.PI * 2);
  ctx.stroke();

  // Goalposts
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + S + 2, midY - 10, 4, 20);
  ctx.fillRect(px + pw - S - 6, midY - 10, 4, 20);
}

function drawParkingDetails(ctx, px, py, pw, ph, S) {
  // White parking bay lines
  ctx.fillStyle = '#e2e8f0';
  for (let i = 1; i < 6; i++) {
    const lx = px + i * (pw / 6);
    ctx.fillRect(lx, py + 4, 1.5, 18);
    ctx.fillRect(lx, py + ph - 22, 1.5, 18);
  }
  // Pixel cars in a few bays
  const carColors = ['#e53e3e', '#3182ce', '#ecc94b', '#38a169'];
  carColors.forEach((color, idx) => {
    const cx = px + 8 + idx * 28;
    const cy = py + 7;
    ctx.fillStyle = '#1a202c';
    ctx.fillRect(cx - 1, cy + 2, 12, 10);
    ctx.fillStyle = color;
    ctx.fillRect(cx, cy, 10, 12);
    ctx.fillStyle = '#bee3f8';
    ctx.fillRect(cx + 2, cy + 3, 6, 4);
  });
}

function drawPixelBuilding(ctx, px, py, pw, ph, S, loc) {
  const { palette: pal, roofStyle, entranceTile } = loc;
  const isInstitutional = loc.category === 'Academic Block' || (pw >= S * 12 && ph >= S * 8);

  ctx.fillStyle = 'rgba(17, 24, 39, 0.36)';
  ctx.fillRect(px + 7, py + 10, pw, ph);
  ctx.fillStyle = pal.wallShadow;
  ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
  ctx.fillStyle = pal.wall;
  ctx.fillRect(px + 5, py + 5, pw - 10, ph - 10);

  const roofX = px + 9;
  const roofY = py + 9;
  const roofW = pw - 18;
  const roofH = ph - 30;
  ctx.fillStyle = pal.roofDark;
  ctx.fillRect(roofX, roofY, roofW, roofH);
  ctx.fillStyle = pal.roof;
  ctx.fillRect(roofX + 3, roofY + 3, roofW - 6, roofH - 6);

  if (isInstitutional) {
    const sectionCount = Math.max(3, Math.min(5, Math.floor(roofH / (S * 2.7))));
    const sectionH = roofH / sectionCount;
    for (let i = 0; i < sectionCount; i++) {
      const sectionY = roofY + i * sectionH + 3;
      ctx.fillStyle = i % 2 === 0 ? pal.roof : pal.roofDark;
      ctx.fillRect(roofX + 4, sectionY, roofW - 8, Math.max(3, sectionH - 3));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(roofX + 6, sectionY + 2, roofW - 12, 1);
    }

    ctx.fillStyle = pal.wallShadow;
    ctx.fillRect(px + pw / 2 - 5, roofY + 5, 10, roofH - 10);
    ctx.fillStyle = '#a9c5bd';
    for (let i = 0; i < sectionCount; i++) {
      const unitY = roofY + 12 + i * sectionH;
      ctx.fillRect(roofX + 10, unitY, 8, 6);
      ctx.fillRect(roofX + roofW - 18, unitY, 8, 6);
    }
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    for (let ry = roofY + 7; ry < roofY + roofH - 4; ry += 8) {
      ctx.fillRect(roofX + 5, ry, roofW - 10, 1);
    }
    if (roofStyle === 'dome') {
      ctx.fillStyle = pal.accent;
      ctx.fillRect(px + pw / 2 - 16, roofY + 4, 32, 18);
      ctx.fillStyle = '#68d391';
      ctx.fillRect(px + pw / 2 - 10, roofY + 7, 20, 12);
    } else if (roofStyle === 'clocktower') {
      ctx.fillStyle = pal.accent;
      ctx.fillRect(px + pw / 2 - 8, roofY + 4, 16, 16);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(px + pw / 2 - 5, roofY + 7, 10, 10);
    } else if (roofStyle === 'awning' || roofStyle === 'marquee') {
      const stripeY = roofY + roofH - 12;
      for (let ax = roofX + 8; ax < roofX + roofW - 8; ax += 10) {
        ctx.fillStyle = Math.floor(ax / 10) % 2 === 0 ? pal.accent : '#f8fafc';
        ctx.fillRect(ax, stripeY, 8, 7);
      }
    }
  }

  const windowY = py + ph - 19;
  const windowCount = Math.max(2, Math.floor((pw - 20) / 24));
  for (let i = 0; i < windowCount; i++) {
    const wx = px + 10 + i * ((pw - 24) / Math.max(1, windowCount - 1));
    ctx.fillStyle = '#234b70';
    ctx.fillRect(wx, windowY, 8, 9);
    ctx.fillStyle = '#a9d8e8';
    ctx.fillRect(wx + 1, windowY + 1, 5, 5);
  }

  const rawDoorPx = entranceTile.x * S + S / 2 - 7;
  const doorPx = Math.max(px + 8, Math.min(px + pw - 22, rawDoorPx));
  const doorPy = py + ph - 20;
  ctx.fillStyle = '#482d21';
  ctx.fillRect(doorPx, doorPy, 14, 18);
  ctx.fillStyle = '#9b6b42';
  ctx.fillRect(doorPx + 2, doorPy + 2, 4, 13);
  ctx.fillRect(doorPx + 8, doorPy + 2, 4, 13);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(doorPx - 5, doorPy - 3, 24, 3);
  ctx.fillStyle = '#ded6c4';
  ctx.fillRect(doorPx - 5, py + ph - 2, 24, 4);
}

/**
 * Draws the 16-bit Pokémon-style animated Student Character at pixel coords (px, py).
 * @param {'down'|'up'|'left'|'right'} dir
 * @param {number} frame 0 = idle, 1 = left step, 2 = right step
 */
export function drawStudentSprite(ctx, px, py, S, dir, frame) {
  const bob = frame === 0 ? 0 : -1;
  const x = Math.round(px);
  const y = Math.round(py + bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 3, Math.round(py) + S - 3, S - 6, 3);

  // Cap / Hair (Red Pokémon-trainer cap!)
  ctx.fillStyle = '#c53030';
  ctx.fillRect(x + 4, y + 1, 8, 4);
  ctx.fillStyle = '#ffffff';
  if (dir === 'down') {
    ctx.fillRect(x + 6, y + 2, 4, 2);
  } else if (dir === 'left') {
    ctx.fillRect(x + 3, y + 3, 3, 2);
  } else if (dir === 'right') {
    ctx.fillRect(x + 10, y + 3, 3, 2);
  }

  // Face / Head
  ctx.fillStyle = '#fbd38d';
  ctx.fillRect(x + 4, y + 5, 8, 4);
  if (dir === 'up') {
    // Back of hair
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(x + 4, y + 5, 8, 4);
  } else {
    // Eyes
    ctx.fillStyle = '#1a202c';
    if (dir === 'down') {
      ctx.fillRect(x + 5, y + 6, 1, 2);
      ctx.fillRect(x + 10, y + 6, 1, 2);
    } else if (dir === 'left') {
      ctx.fillRect(x + 5, y + 6, 1, 2);
    } else if (dir === 'right') {
      ctx.fillRect(x + 10, y + 6, 1, 2);
    }
  }

  // University Jacket / Hoodie (Blue/Gold)
  ctx.fillStyle = '#2b6cb0';
  ctx.fillRect(x + 4, y + 9, 8, 4);
  // Backpack
  if (dir === 'up') {
    ctx.fillStyle = '#d69e2e';
    ctx.fillRect(x + 5, y + 9, 6, 4);
  }

  // Legs (animated walk cycle)
  ctx.fillStyle = '#2d3748';
  if (frame === 1) {
    ctx.fillRect(x + 4, y + 13, 3, 3);
    ctx.fillRect(x + 9, y + 13, 3, 2);
  } else if (frame === 2) {
    ctx.fillRect(x + 4, y + 13, 3, 2);
    ctx.fillRect(x + 9, y + 13, 3, 3);
  } else {
    ctx.fillRect(x + 4, y + 13, 3, 2);
    ctx.fillRect(x + 9, y + 13, 3, 2);
  }
}

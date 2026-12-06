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
      ctx.fillStyle = '#e2e8f0';
      if (y % 2 === 0) ctx.fillRect(px + 7, py + 4, 2, 6);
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
  } else if (loc.id === 'parking-north' || loc.id === 'parking-west') {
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

  // Drop shadow on ground
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(px + 3, py + ph - 3, pw, 6);

  const roofH = Math.floor(ph * 0.46);
  const wallH = ph - roofH;
  const wallY = py + roofH;

  // Roof base
  ctx.fillStyle = pal.roofDark;
  ctx.fillRect(px, py, pw, roofH);
  ctx.fillStyle = pal.roof;
  ctx.fillRect(px + 2, py + 2, pw - 4, roofH - 5);

  // Roof ridge / shingle lines
  ctx.fillStyle = pal.roofDark;
  for (let ry = py + 6; ry < wallY - 4; ry += 6) {
    ctx.fillRect(px + 2, ry, pw - 4, 1);
  }

  // Roof style accents
  if (roofStyle === 'clocktower') {
    const cx = px + pw / 2 - 10;
    ctx.fillStyle = pal.roofDark;
    ctx.fillRect(cx - 2, py - 10, 24, 16);
    ctx.fillStyle = pal.wall;
    ctx.fillRect(cx, py - 8, 20, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + 5, py - 5, 10, 10);
    ctx.fillStyle = '#1a202c';
    ctx.fillRect(cx + 9, py - 3, 2, 4);
    ctx.fillRect(cx + 9, py, 4, 2);
  } else if (roofStyle === 'dome') {
    const cx = px + pw / 2 - 14;
    ctx.fillStyle = pal.accent;
    ctx.fillRect(cx, py - 6, 28, 10);
    ctx.fillStyle = '#68d391';
    ctx.fillRect(cx + 4, py - 4, 20, 6);
  } else if (roofStyle === 'awning') {
    // Striped canteen awning
    for (let ax = px + 4; ax < px + pw - 8; ax += 8) {
      ctx.fillStyle = (ax / 8) % 2 === 0 ? '#e53e3e' : '#fff5f5';
      ctx.fillRect(ax, wallY - 4, 8, 6);
    }
  } else if (roofStyle === 'marquee') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(px + pw / 2 - 22, wallY - 6, 44, 7);
    ctx.fillStyle = '#1a202c';
    ctx.fillRect(px + pw / 2 - 20, wallY - 4, 40, 3);
  }

  // Wall base
  ctx.fillStyle = pal.wallShadow;
  ctx.fillRect(px + 2, wallY, pw - 4, wallH);
  ctx.fillStyle = pal.wall;
  ctx.fillRect(px + 4, wallY, pw - 8, wallH - 3);

  // Bottom trim
  ctx.fillStyle = '#718096';
  ctx.fillRect(px + 2, py + ph - 4, pw - 4, 4);

  // Windows
  const winCols = Math.floor((pw - 16) / 16);
  const startWinX = px + Math.floor((pw - winCols * 16 + 6) / 2);
  for (let i = 0; i < winCols; i++) {
    const wx = startWinX + i * 16;
    const wy = wallY + 6;
    // Skip window directly above door
    const doorX = entranceTile.x * S + 2;
    if (Math.abs(wx - doorX) < 12 && wallH < 36) continue;

    ctx.fillStyle = '#2b6cb0';
    ctx.fillRect(wx, wy, 10, 10);
    ctx.fillStyle = '#90cdf4';
    ctx.fillRect(wx + 1, wy + 1, 4, 4);
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(wx - 1, wy + 10, 12, 2);
  }

  // Entrance Double Door aligned with entranceTile
  const rawDoorPx = entranceTile.x * S + 1;
  const doorPx = Math.max(px + 4, Math.min(px + pw - 18, rawDoorPx));
  const doorPy = py + ph - 16;
  ctx.fillStyle = '#4a2c16';
  ctx.fillRect(doorPx, doorPy, 14, 16);
  ctx.fillStyle = '#744210';
  ctx.fillRect(doorPx + 2, doorPy + 2, 4, 13);
  ctx.fillRect(doorPx + 8, doorPy + 2, 4, 13);
  ctx.fillStyle = '#ecc94b';
  ctx.fillRect(doorPx + 5, doorPy + 8, 1, 2);
  ctx.fillRect(doorPx + 8, doorPy + 8, 1, 2);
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

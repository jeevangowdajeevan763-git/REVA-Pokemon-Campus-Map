import {
  MAP_CONFIG,
  TILE_TYPES,
  LOCATIONS,
  PATH_SEGMENTS,
  WATER_FEATURES,
  FLOWER_PATCHES,
  TREE_CLUSTERS,
} from '../data/campusConfig.js';

export function buildCampusGrid() {
  const { cols, rows } = MAP_CONFIG;
  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => TILE_TYPES.GRASS)
  );

  const fillRect = (x, y, w, h, type) => {
    for (let ry = y; ry < y + h; ry++) {
      for (let rx = x; rx < x + w; rx++) {
        if (ry >= 0 && ry < rows && rx >= 0 && rx < cols) {
          grid[ry][rx] = type;
        }
      }
    }
  };

  // Outer campus tree border (leaving Bellahalli Main Road open on west)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (x >= cols - 2 || y < 1 || y >= rows - 1) {
        grid[y][x] = TILE_TYPES.TREE;
      }
    }
  }

  // Flower patches, water pond, and tree clusters
  for (const patch of FLOWER_PATCHES) {
    fillRect(patch.x, patch.y, patch.w, patch.h, TILE_TYPES.FLOWERS);
  }
  for (const water of WATER_FEATURES) {
    fillRect(water.x, water.y, water.w, water.h, TILE_TYPES.WATER);
  }
  for (const cluster of TREE_CLUSTERS) {
    fillRect(cluster.x, cluster.y, cluster.w, cluster.h, TILE_TYPES.TREE);
  }

  // Real road and pedestrian path network
  for (const seg of PATH_SEGMENTS) {
    fillRect(seg.x, seg.y, seg.w, seg.h, seg.type);
  }

  // Buildings, Sports Stadium, Courts, Park, and Parking
  for (const loc of LOCATIONS) {
    const { x, y, w, h } = loc.buildingRect;
    if (loc.id === 'sports-ground') {
      fillRect(x, y, w, h, TILE_TYPES.SPORTS_TRACK);
      fillRect(x + 1, y + 1, w - 2, h - 2, TILE_TYPES.SPORTS_TURF);
    } else if (loc.id === 'basketball-courts' || loc.id === 'badminton-court') {
      fillRect(x, y, w, h, TILE_TYPES.COURT);
    } else if (
      loc.id === 'parking-north' ||
      loc.id === 'parking-west' ||
      loc.id === 'bus-transport-area'
    ) {
      fillRect(x, y, w, h, TILE_TYPES.PARKING);
    } else if (loc.id === 'green-park') {
      // Green park remains walkable grass/flowers
      continue;
    } else if (loc.id === 'main-gate') {
      fillRect(x, y, w, 1, TILE_TYPES.BUILDING);
      fillRect(x, y + 2, w, 1, TILE_TYPES.BUILDING);
      fillRect(x, y + 1, w, 1, TILE_TYPES.ROAD);
    } else {
      fillRect(x, y, w, h, TILE_TYPES.BUILDING);
    }
  }

  return grid;
}

export function getLocationAtTile(tileX, tileY) {
  return (
    LOCATIONS.find((loc) => {
      const { x, y, w, h } = loc.buildingRect;
      return tileX >= x && tileX < x + w && tileY >= y && tileY < y + h;
    }) || null
  );
}

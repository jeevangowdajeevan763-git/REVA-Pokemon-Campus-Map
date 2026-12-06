import { TILE_WALK_COST } from '../data/campusConfig.js';

/**
 * A* pathfinder on the 2D campus tile grid.
 * Prefers stone/plaza/dirt walking paths over grass and avoids buildings/trees/water.
 *
 * @param {string[][]} grid - 2D array [row][col] of TILE_TYPES
 * @param {{ x: number, y: number }} start
 * @param {{ x: number, y: number }} goal
 * @returns {{ x: number, y: number }[]} Array of tiles from start to goal (inclusive), or [] if unreachable.
 */
export function findWalkingPath(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  if (
    start.x < 0 ||
    start.x >= cols ||
    start.y < 0 ||
    start.y >= rows ||
    goal.x < 0 ||
    goal.x >= cols ||
    goal.y < 0 ||
    goal.y >= rows
  ) {
    return [];
  }

  if (start.x === goal.x && start.y === goal.y) {
    return [{ x: start.x, y: start.y }];
  }

  const key = (x, y) => `${x},${y}`;
  const heuristic = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  const openSet = new Map();
  const closedSet = new Set();
  const cameFrom = new Map();
  const gScore = new Map();
  const fScore = new Map();

  const startKey = key(start.x, start.y);
  gScore.set(startKey, 0);
  fScore.set(startKey, heuristic(start, goal));
  openSet.set(startKey, { x: start.x, y: start.y });

  const dirs = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];

  while (openSet.size > 0) {
    // Pick node in openSet with lowest fScore
    let currentKey = null;
    let current = null;
    let lowestF = Infinity;

    for (const [k, node] of openSet.entries()) {
      const f = fScore.get(k) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentKey = k;
        current = node;
      }
    }

    if (!current) break;

    if (current.x === goal.x && current.y === goal.y) {
      const path = [{ x: current.x, y: current.y }];
      let k = currentKey;
      while (cameFrom.has(k)) {
        const prev = cameFrom.get(k);
        path.unshift(prev);
        k = key(prev.x, prev.y);
      }
      return path;
    }

    openSet.delete(currentKey);
    closedSet.add(currentKey);

    for (const { dx, dy } of dirs) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;

      const nKey = key(nx, ny);
      if (closedSet.has(nKey)) continue;

      const tileType = grid[ny][nx];
      const stepCost = TILE_WALK_COST[tileType];
      // Allow stepping onto the goal tile even if it's marked special, otherwise require walkable
      if (stepCost === undefined && !(nx === goal.x && ny === goal.y)) {
        continue;
      }

      const tentativeG = (gScore.get(currentKey) ?? Infinity) + (stepCost ?? 1);
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, current);
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + heuristic({ x: nx, y: ny }, goal));
        if (!openSet.has(nKey)) {
          openSet.set(nKey, { x: nx, y: ny });
        }
      }
    }
  }

  return [];
}

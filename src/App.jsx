import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LOCATIONS, MAP_CONFIG } from './data/campusConfig';
import { buildCampusGrid } from './engine/mapGrid';
import { findWalkingPath } from './engine/pathfinding';
import CampusMapCanvas from './components/CampusMapCanvas';
import ControlPanel from './components/ControlPanel';
import DialogueBox from './components/DialogueBox';
import BuildingDirectory from './components/BuildingDirectory';

export default function App() {
  const grid = useMemo(() => buildCampusGrid(), []);
  const startLoc = useMemo(
    () => LOCATIONS.find((l) => l.id === MAP_CONFIG.startLocationId) || LOCATIONS[0],
    []
  );

  // Character state (starts at Main Gate)
  const [characterPos, setCharacterPos] = useState({ ...startLoc.entranceTile });
  const [characterDir, setCharacterDir] = useState('up');
  const [walkFrame, setWalkFrame] = useState(0);
  const [currentLocationId, setCurrentLocationId] = useState(startLoc.id);

  // Navigation & Route state
  const [selectedDestId, setSelectedDestId] = useState(startLoc.id);
  const [route, setRoute] = useState([]);
  const [isWalking, setIsWalking] = useState(false);

  // Level 2 Directory & Lab Search state
  const [directoryBuildingId, setDirectoryBuildingId] = useState(null);
  const [targetLab, setTargetLab] = useState(null);

  // Dialogue state (show welcome dialogue at Main Gate on load)
  const [activeDialogue, setActiveDialogue] = useState({
    location: startLoc,
    lines: startLoc.dialogue,
  });

  // Camera state (zoom & pan)
  const [viewport, setViewport] = useState({ width: 960, height: 640 });
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(false);
  const initializedCameraRef = useRef(false);
  const viewportRef = useRef(viewport);
  const appShellRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');

  // Fit complete campus map cleanly into visible viewport
  const resetCamera = useCallback(
    (vp = viewportRef.current) => {
      const mapW = MAP_CONFIG.cols * MAP_CONFIG.tileSize;
      const mapH = MAP_CONFIG.rows * MAP_CONFIG.tileSize;
      const pad = 20;
      const availW = Math.max(200, vp.width - pad * 2);
      const availH = Math.max(200, vp.height - pad * 2);
      const fitZoom = Math.min(availW / mapW, availH / mapH);
      const clampedZoom = Math.max(0.15, Math.min(2.6, Number(fitZoom.toFixed(2))));
      setZoom(clampedZoom);
      setPan({
        x: Math.round((vp.width - mapW * clampedZoom) / 2),
        y: Math.round((vp.height - mapH * clampedZoom) / 2),
      });
    },
    []
  );

  const handleViewportResize = useCallback(
    (vp) => {
      const previous = viewportRef.current;
      const sizeChanged = previous.width !== vp.width || previous.height !== vp.height;
      if (sizeChanged) {
        viewportRef.current = vp;
        setViewport(vp);
      }

      if (!initializedCameraRef.current && vp.width > 0 && vp.height > 0) {
        initializedCameraRef.current = true;
        resetCamera(vp);
      } else if (sizeChanged && vp.width > 0 && vp.height > 0) {
        resetCamera(vp);
      }
    },
    [resetCamera]
  );

  const buildArrivalDialogue = useCallback((destLoc, lab) => {
    if (lab && lab.buildingId === destLoc.id) {
      const roomStr = lab.roomNo && lab.roomNo !== 'NA' ? `Room ${lab.roomNo}` : 'Room N/A';
      const capStr = lab.capacity ? ` (${lab.capacity} systems)` : '';
      return [
        `Arrived at ${destLoc.name.toUpperCase()} entrance!`,
        `Destination: ${lab.name}${capStr} — ${lab.floor}, ${roomStr} (${lab.department}).`,
      ];
    }
    return destLoc.dialogue;
  }, []);

  // Handle destination selection -> compute A* route and start walking
  const startWalkToBuilding = useCallback(
    (destId, labEntry = null) => {
      const destLoc = LOCATIONS.find((l) => l.id === destId);
      if (!destLoc) return;

      setSelectedDestId(destId);
      setTargetLab(labEntry);
      setActiveDialogue(null);

      const startTile = {
        x: Math.round(characterPos.x),
        y: Math.round(characterPos.y),
      };
      const goalTile = destLoc.entranceTile;

      if (startTile.x === goalTile.x && startTile.y === goalTile.y) {
        setRoute([]);
        setIsWalking(false);
        setCurrentLocationId(destLoc.id);
        setActiveDialogue({
          location: destLoc,
          lines: buildArrivalDialogue(destLoc, labEntry),
        });
        if (labEntry) setDirectoryBuildingId(destLoc.id);
        return;
      }

      const path = findWalkingPath(grid, startTile, goalTile);
      if (path.length > 1) {
        setRoute(path);
        setIsWalking(true);
      } else {
        setRoute([]);
        setIsWalking(false);
      }
    },
    [characterPos, grid, buildArrivalDialogue]
  );

  // Clicking a building on the Level 1 map walks there AND opens its Level 2 Directory
  const handleSelectBuildingOnMap = useCallback(
    (buildingId) => {
      setDirectoryBuildingId(buildingId);
      startWalkToBuilding(buildingId, null);
    },
    [startWalkToBuilding]
  );

  // Selecting a lab/department/facility from Global Search
  const handleSelectSearchEntry = useCallback(
    (entry) => {
      setDirectoryBuildingId(entry.buildingId);
      startWalkToBuilding(entry.buildingId, entry);
    },
    [startWalkToBuilding]
  );

  // Smooth tile-by-tile walking animation along the route
  useEffect(() => {
    if (!isWalking || route.length < 2) return;

    let stepIdx = 0;
    let progress = 0;
    let lastTime = performance.now();
    let animId;
    const TILES_PER_SEC = 6.5;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      progress += dt * TILES_PER_SEC;
      while (progress >= 1 && stepIdx < route.length - 1) {
        progress -= 1;
        stepIdx += 1;
      }

      if (stepIdx >= route.length - 1) {
        const finalTile = route[route.length - 1];
        setCharacterPos({ x: finalTile.x, y: finalTile.y });
        setWalkFrame(0);
        setCharacterDir('up');
        setIsWalking(false);

        const destLoc = LOCATIONS.find((l) => l.id === selectedDestId);
        if (destLoc) {
          setCurrentLocationId(destLoc.id);
          setActiveDialogue({
            location: destLoc,
            lines: buildArrivalDialogue(destLoc, targetLab),
          });
        }
        return;
      }

      const curr = route[stepIdx];
      const next = route[stepIdx + 1];
      const dx = next.x - curr.x;
      const dy = next.y - curr.y;

      if (Math.abs(dx) > Math.abs(dy)) {
        setCharacterDir(dx > 0 ? 'right' : 'left');
      } else if (dy !== 0) {
        setCharacterDir(dy > 0 ? 'down' : 'up');
      }

      setCharacterPos({
        x: curr.x + dx * progress,
        y: curr.y + dy * progress,
      });
      setWalkFrame(progress < 0.5 ? 1 : 2);

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isWalking, route, selectedDestId, targetLab, buildArrivalDialogue]);

  // Zoom helpers
  const applyZoom = useCallback(
    (factor, clientX, clientY, canvasEl) => {
      setZoom((prevZoom) => {
        const nextZoom = Math.max(0.15, Math.min(4, Number((prevZoom * factor).toFixed(2))));
        if (canvasEl && clientX !== undefined && clientY !== undefined) {
          const rect = canvasEl.getBoundingClientRect();
          const sx = clientX - rect.left;
          const sy = clientY - rect.top;
          const ratio = nextZoom / prevZoom;
          setPan((p) => ({
            x: sx - (sx - p.x) * ratio,
            y: sy - (sy - p.y) * ratio,
          }));
        } else {
          const cx = viewport.width / 2;
          const cy = viewport.height / 2;
          const ratio = nextZoom / prevZoom;
          setPan((p) => ({
            x: cx - (cx - p.x) * ratio,
            y: cy - (cy - p.y) * ratio,
          }));
        }
        return nextZoom;
      });
    },
    [viewport]
  );

  const handleResetToGate = () => {
    setIsWalking(false);
    setRoute([]);
    setTargetLab(null);
    setDirectoryBuildingId(null);
    setCharacterPos({ ...startLoc.entranceTile });
    setCharacterDir('up');
    setWalkFrame(0);
    setCurrentLocationId(startLoc.id);
    setSelectedDestId(startLoc.id);
    setActiveDialogue({ location: startLoc, lines: startLoc.dialogue });
  };

  const handleResetNavigation = useCallback(() => {
    setIsWalking(false);
    setRoute([]);
    setTargetLab(null);
    setSelectedDestId(currentLocationId);
    setActiveDialogue(null);
  }, [currentLocationId]);

  const handleToggleFullscreen = useCallback(async () => {
    setFullscreenError('');
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (appShellRef.current?.requestFullscreen) {
        await appShellRef.current.requestFullscreen();
      } else {
        throw new Error('Full-screen mode is not supported by this browser.');
      }
    } catch (error) {
      setFullscreenError(
        error instanceof Error ? error.message : 'Unable to change full-screen mode.'
      );
    }
  }, []);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === appShellRef.current);
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  useEffect(() => {
    if (!isFullscreen || !viewport.width || !viewport.height) return undefined;
    const frame = requestAnimationFrame(() => {
      const rect = document.querySelector('.map-stage')?.getBoundingClientRect();
      if (rect) resetCamera({ width: rect.width, height: rect.height });
    });
    return () => cancelAnimationFrame(frame);
  }, [isFullscreen, resetCamera, viewport.height, viewport.width]);

  const directoryBuilding = useMemo(
    () => LOCATIONS.find((l) => l.id === directoryBuildingId) || null,
    [directoryBuildingId]
  );

  return (
    <div className="app-shell" ref={appShellRef}>
      <ControlPanel
        currentLocationId={currentLocationId}
        selectedDestId={selectedDestId}
        isWalking={isWalking}
        routeLength={route.length}
        zoom={zoom}
        showGrid={showGrid}
        isFullscreen={isFullscreen}
        fullscreenError={fullscreenError}
        onSelectBuilding={handleSelectBuildingOnMap}
        onSelectDestination={(id) => startWalkToBuilding(id, null)}
        onSelectSearchEntry={handleSelectSearchEntry}
        onOpenDirectory={(id) => setDirectoryBuildingId(id)}
        onZoomIn={() => applyZoom(1.2)}
        onZoomOut={() => applyZoom(0.83)}
        onResetView={() => resetCamera()}
        onResetToGate={handleResetToGate}
        onResetNavigation={handleResetNavigation}
        onToggleGrid={() => setShowGrid((g) => !g)}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {activeDialogue && (
        <DialogueBox
          location={activeDialogue.location}
          lines={activeDialogue.lines}
          onClose={() => setActiveDialogue(null)}
          onOpenDirectory={(id) => setDirectoryBuildingId(id)}
        />
      )}

      <main className="map-stage">
        <CampusMapCanvas
          grid={grid}
          characterPos={characterPos}
          characterDir={characterDir}
          walkFrame={walkFrame}
          route={route}
          selectedDestId={selectedDestId}
          zoom={zoom}
          pan={pan}
          showGrid={showGrid}
          onPanChange={setPan}
          onZoomChange={applyZoom}
          onSelectLocation={handleSelectBuildingOnMap}
          onViewportResize={handleViewportResize}
        />

        {directoryBuilding && (
          <BuildingDirectory
            building={directoryBuilding}
            highlightedLabId={targetLab?.id || null}
            onClose={() => setDirectoryBuildingId(null)}
            onWalkToBuilding={(id) => startWalkToBuilding(id, null)}
          />
        )}
      </main>

    </div>
  );
}

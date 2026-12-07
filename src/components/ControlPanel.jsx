import React from 'react';
import { LOCATIONS, MAP_CONFIG } from '../data/campusConfig';
import SearchPanel from './SearchPanel';

/**
 * Retro GBA-styled HUD for Destination Selection, Global Lab Search,
 * Zoom/Reset, and Level 2 Building Directory access.
 */
export default function ControlPanel({
  currentLocationId,
  selectedDestId,
  isWalking,
  routeLength,
  zoom,
  showGrid,
  isFullscreen,
  fullscreenError,
  onSelectBuilding,
  onSelectDestination,
  onSelectSearchEntry,
  onOpenDirectory,
  onZoomIn,
  onZoomOut,
  onResetView,
  onResetToGate,
  onResetNavigation,
  onToggleGrid,
  onToggleFullscreen,
}) {
  const currentLoc = LOCATIONS.find((l) => l.id === currentLocationId);

  return (
    <>
      {/* Top Bar: Title + Global Search + Destination Selector */}
      <header className="hud-top">
        <div className="hud-brand">
          <div className="hud-pokeball" aria-hidden="true" />
          <div>
            <h1 className="hud-title">REVA CAMPUS MAP</h1>
            <p className="hud-subtitle">
              {isWalking
                ? `Walking to ${LOCATIONS.find((l) => l.id === selectedDestId)?.shortName || '...'} (${routeLength} tiles)`
                : `At: ${currentLoc?.name || 'Campus Path'}`}
            </p>
            <p className="hud-map-note" title={MAP_CONFIG.layoutNote}>
              REFERENCE LAYOUT · APPROXIMATE, NOT GPS
            </p>
          </div>
        </div>

        <SearchPanel
          onSelectEntry={onSelectSearchEntry}
          onSelectBuilding={onSelectBuilding}
        />

        <div className="hud-dest-controls">
          <label htmlFor="dest-select" className="hud-label">
            GO TO:
          </label>
          <select
            id="dest-select"
            className="rpg-select"
            value={selectedDestId || ''}
            onChange={(e) => {
              if (e.target.value) onSelectDestination(e.target.value);
            }}
          >
            <option value="" disabled>
              Select Destination...
            </option>
            {LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.icon} {loc.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="rpg-btn"
            onClick={() => onOpenDirectory(selectedDestId || currentLocationId)}
            title="Open Level 2 Building Directory"
          >
            📋 Directory
          </button>

          <button
            type="button"
            className="rpg-btn rpg-btn-secondary"
            onClick={onResetToGate}
            title="Return character to Main Gate"
          >
            ⛩️ Gate
          </button>
          <button
            type="button"
            className="rpg-btn"
            onClick={() => onSelectDestination(selectedDestId || currentLocationId)}
            title="Start walking to the selected destination"
          >
            ▶ Walk
          </button>
          <button
            type="button"
            className="rpg-btn rpg-btn-secondary"
            onClick={onResetNavigation}
            title="Stop walking and clear the highlighted route"
          >
            ✕ Clear route
          </button>
        </div>
      </header>

      {/* Quick Destination Pills */}
      <nav className="hud-quick-pills" aria-label="Quick campus destinations">
        {LOCATIONS.map((loc) => {
          const isCurrent = loc.id === currentLocationId && !isWalking;
          const isTarget = loc.id === selectedDestId && isWalking;
          return (
            <button
              key={loc.id}
              type="button"
              className={`rpg-pill ${isCurrent ? 'is-current' : ''} ${isTarget ? 'is-target' : ''}`}
              onClick={() => onSelectDestination(loc.id)}
              title={`Walk to ${loc.name}`}
            >
              <span>{loc.icon}</span>
              <span>{loc.shortName}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom-Right Map Controls: Zoom In, Zoom Out, Reset, Grid */}
      <div className="hud-zoom-controls" aria-label="Map zoom and view controls">
        <button
          type="button"
          className="rpg-btn rpg-icon-btn"
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom In"
        >
          +
        </button>
        <div className="hud-zoom-readout">{Math.round(zoom * 100)}%</div>
        <button
          type="button"
          className="rpg-btn rpg-icon-btn"
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          −
        </button>
        <button
          type="button"
          className="rpg-btn rpg-icon-btn"
          onClick={onResetView}
          title="Reset Camera View"
          aria-label="Reset Camera View"
        >
          ⌖
        </button>
        <button
          type="button"
          className={`rpg-btn rpg-icon-btn ${showGrid ? 'is-active' : ''}`}
          onClick={onToggleGrid}
          title="Toggle Editable Tile Grid & Coordinates"
          aria-label="Toggle Tile Grid"
        >
          #
        </button>
        <button
          type="button"
          className="rpg-btn rpg-icon-btn"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
          aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
        >
          {isFullscreen ? '⤢' : '⛶'}
        </button>
        {fullscreenError && (
          <span className="fullscreen-error" role="alert">
            {fullscreenError}
          </span>
        )}
      </div>
    </>
  );
}

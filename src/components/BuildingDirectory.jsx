import React, { useMemo, useState } from 'react';
import { ALL_DIRECTORY_ENTRIES } from '../data/campusDatabase';

const FLOOR_ORDER = [
  'Basement',
  'Ground Floor',
  'Ground Wing',
  '1st Floor',
  '2nd Floor',
  '3rd Floor',
  '4th Floor',
  '8th Floor',
  '8th Floor / Studio',
  'Academic Wing',
  'Main Wing',
  'Main Hall',
  'Multi-level Hall',
  'Open Amphitheatre',
  'Library Wing',
  'Hostel Complex',
  'Residential',
  'Outdoor',
];

/**
 * Level 2 — Building Directory Drawer
 * Shows floor-by-floor departments, labs, workshops, room numbers,
 * system counts, and geographic verification status for the selected building.
 */
export default function BuildingDirectory({
  building,
  highlightedLabId,
  onClose,
  onWalkToBuilding,
}) {
  const [filterText, setFilterText] = useState('');

  const entries = useMemo(() => {
    if (!building) return [];
    const q = filterText.trim().toLowerCase();
    return ALL_DIRECTORY_ENTRIES.filter(
      (e) =>
        e.buildingId === building.id &&
        (!q || e.keywords.includes(q))
    );
  }, [building, filterText]);

  const groupedByFloor = useMemo(() => {
    const groups = new Map();
    for (const item of entries) {
      const fl = item.floor || 'General';
      if (!groups.has(fl)) groups.set(fl, []);
      groups.get(fl).push(item);
    }
    return Array.from(groups.entries()).sort((a, b) => {
      const ia = FLOOR_ORDER.indexOf(a[0]);
      const ib = FLOOR_ORDER.indexOf(b[0]);
      if (ia === -1 && ib === -1) return a[0].localeCompare(b[0]);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [entries]);

  if (!building) return null;

  const isVerified = building.geoStatus === 'verified';

  return (
    <aside className="directory-drawer" aria-label={`${building.name} Directory`}>
      <div className="directory-header">
        <div>
          <div className="directory-title-row">
            <span className="directory-icon">{building.icon}</span>
            <h2 className="directory-title">{building.name}</h2>
          </div>
          <div className="directory-badges">
            <span className={`geo-chip ${isVerified ? 'is-verified' : 'is-unverified'}`}>
              {isVerified ? '✓ Geo Verified (OSM)' : '⚠ Unverified Location'}
            </span>
            <span className="directory-count">{entries.length} facilities / labs</span>
          </div>
          <p className="directory-geosource">{building.geoSource}</p>
        </div>

        <button
          type="button"
          className="rpg-btn rpg-btn-secondary"
          onClick={onClose}
          aria-label="Close directory"
        >
          ✕
        </button>
      </div>

      <p className="directory-desc">{building.description}</p>

      {building.departments && building.departments.length > 0 && (
        <div className="directory-depts">
          <div className="directory-section-label">SCHOOLS & DEPARTMENTS</div>
          <div className="dept-chip-list">
            {building.departments.map((d) => (
              <span key={d} className="dept-chip">
                {d}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="directory-actions">
        <button
          type="button"
          className="rpg-btn"
          onClick={() => onWalkToBuilding(building.id)}
        >
          🚶 Walk to Entrance
        </button>
        <input
          type="text"
          className="directory-filter-input"
          placeholder="Filter labs/rooms in this building..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
      </div>

      <div className="directory-body">
        {groupedByFloor.length === 0 ? (
          <div className="directory-empty">
            No indoor laboratory or room records listed for this outdoor/amenity zone.
          </div>
        ) : (
          groupedByFloor.map(([floor, items]) => (
            <section key={floor} className="floor-group">
              <h3 className="floor-heading">
                <span>{floor}</span>
                <span className="floor-count">{items.length}</span>
              </h3>
              <ul className="floor-list">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={`floor-item ${
                      item.id === highlightedLabId ? 'is-highlighted' : ''
                    }`}
                  >
                    <div className="floor-item-top">
                      <span className="floor-item-name">{item.name}</span>
                      {item.roomNo && item.roomNo !== 'NA' && (
                        <span className="room-badge">Room {item.roomNo}</span>
                      )}
                    </div>
                    <div className="floor-item-meta">
                      <span>{item.department}</span>
                      <span>• {item.category}</span>
                      {item.capacity ? <span>• {item.capacity} Systems</span> : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </aside>
  );
}

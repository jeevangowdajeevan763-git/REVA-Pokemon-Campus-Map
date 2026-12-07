import React, { useMemo, useState } from 'react';
import { ALL_DIRECTORY_ENTRIES } from '../data/campusDatabase';
import { LOCATIONS } from '../data/campusConfig';

/**
 * Global Search across all 178 campus laboratories, workshops, computer labs,
 * auditoriums, seminar halls, hostels, and facilities.
 */
export default function SearchPanel({ onSelectEntry, onSelectBuilding }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { buildings: [], entries: [] };
    const tokens = q.split(/\s+/);
    const buildings = LOCATIONS.filter((location) => {
      const searchable = [
        location.name,
        location.category,
        ...(location.departments || []),
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => searchable.includes(token));
    }).slice(0, 8);
    const entries = ALL_DIRECTORY_ENTRIES.filter((entry) => {
      const isBuildingDuplicate = buildings.some(
        (location) =>
          location.id === entry.buildingId &&
          location.name.toLowerCase() === entry.name.toLowerCase()
      );
      return (
        !isBuildingDuplicate &&
        tokens.every((token) => entry.keywords.includes(token))
      );
    }).slice(0, 20);
    return { buildings, entries };
  }, [query]);

  const handlePick = (entry) => {
    setIsOpen(false);
    onSelectEntry(entry);
  };

  return (
    <div className="search-panel-wrap">
      <div className="search-input-row">
        <input
          type="text"
          className="rpg-search-input"
          placeholder="Search buildings, departments, labs, rooms (e.g. Raman, AI/ML, Physics)..."
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          aria-label="Search buildings, labs, departments, and campus facilities"
        />
        {query && (
          <button
            type="button"
            className="rpg-btn rpg-btn-secondary search-clear-btn"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div className="search-results-dropdown" role="listbox">
          {results.buildings.length === 0 && results.entries.length === 0 ? (
            <div className="search-empty">
              No matching lab, department, or facility found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <>
              {results.buildings.map((location) => (
                <button
                  key={`building-${location.id}`}
                  type="button"
                  className="search-result-item"
                  onClick={() => {
                    setIsOpen(false);
                    onSelectBuilding(location.id);
                  }}
                >
                  <div className="search-result-main">
                    <span className="search-result-name">{location.name}</span>
                    <span className="geo-chip is-unverified">Approx. map</span>
                  </div>
                  <div className="search-result-meta">
                    <span>{location.category}</span>
                    {location.departments?.length > 0 && (
                      <span>• {location.departments.slice(0, 2).join(', ')}</span>
                    )}
                  </div>
                </button>
              ))}
              {results.entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="search-result-item"
                  onClick={() => handlePick(entry)}
                >
                  <div className="search-result-main">
                    <span className="search-result-name">{entry.name}</span>
                    <span className="geo-chip is-unverified">Approx. map</span>
                  </div>
                  <div className="search-result-meta">
                    <span>{entry.buildingName}</span>
                    <span>• {entry.floor}</span>
                    {entry.roomNo && entry.roomNo !== 'NA' && <span>• Room {entry.roomNo}</span>}
                    {entry.capacity ? <span>• {entry.capacity} PCs</span> : null}
                  </div>
                  <div className="search-result-dept">{entry.department}</div>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

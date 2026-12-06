import React, { useMemo, useState } from 'react';
import { ALL_DIRECTORY_ENTRIES, INVENTORY_STATS } from '../data/campusDatabase';
import { LOCATIONS } from '../data/campusConfig';

/**
 * Global Search across all 178 campus laboratories, workshops, computer labs,
 * auditoriums, seminar halls, hostels, and facilities.
 */
export default function SearchPanel({ onSelectEntry }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/);
    return ALL_DIRECTORY_ENTRIES.filter((entry) =>
      tokens.every((t) => entry.keywords.includes(t))
    ).slice(0, 25);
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
          placeholder={`Search ${INVENTORY_STATS.totalEntries} labs, depts, rooms (e.g. AI/ML, Physics, Moot Court)...`}
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          aria-label="Search labs, departments, and campus facilities"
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
          {results.length === 0 ? (
            <div className="search-empty">
              No matching lab, department, or facility found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((entry) => {
              const bldg = LOCATIONS.find((l) => l.id === entry.buildingId);
              const isVerified = bldg?.geoStatus === 'verified';
              return (
                <button
                  key={entry.id}
                  type="button"
                  className="search-result-item"
                  onClick={() => handlePick(entry)}
                >
                  <div className="search-result-main">
                    <span className="search-result-name">{entry.name}</span>
                    <span className={`geo-chip ${isVerified ? 'is-verified' : 'is-unverified'}`}>
                      {isVerified ? '✓ OSM' : '⚠ Unverified'}
                    </span>
                  </div>
                  <div className="search-result-meta">
                    <span>{entry.buildingName}</span>
                    <span>• {entry.floor}</span>
                    {entry.roomNo && entry.roomNo !== 'NA' && <span>• Room {entry.roomNo}</span>}
                    {entry.capacity ? <span>• {entry.capacity} PCs</span> : null}
                  </div>
                  <div className="search-result-dept">{entry.department}</div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

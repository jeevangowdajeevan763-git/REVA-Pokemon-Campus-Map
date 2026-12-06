import React, { useEffect, useState } from 'react';

/**
 * Classic Pokémon FireRed / Emerald double-bordered RPG dialogue box
 * with typewriter text effect, blinking cursor, and optional Level 2 Directory trigger.
 */
export default function DialogueBox({ location, lines, onClose, onOpenDirectory }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const currentLine = lines?.[lineIndex] || '';
  const isTyping = charCount < currentLine.length;
  const isLastLine = lineIndex >= (lines?.length || 1) - 1;

  useEffect(() => {
    setLineIndex(0);
    setCharCount(0);
  }, [location?.id, lines]);

  useEffect(() => {
    if (!isTyping) return;
    const timer = setTimeout(() => {
      setCharCount((c) => c + 1);
    }, 18);
    return () => clearTimeout(timer);
  }, [charCount, isTyping]);

  const handleAdvance = () => {
    if (isTyping) {
      setCharCount(currentLine.length);
      return;
    }
    if (!isLastLine) {
      setLineIndex((i) => i + 1);
      setCharCount(0);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      // Ignore shortcuts if user is typing in an input
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!location || !lines?.length) return null;

  return (
    <div className="rpg-dialogue-overlay" role="dialog" aria-label={location.name}>
      <div className="rpg-dialogue-box" onClick={handleAdvance}>
        <div className="rpg-dialogue-header">
          <span className="rpg-dialogue-badge">
            {location.icon} {location.name.toUpperCase()}
          </span>
          <div className="rpg-dialogue-actions">
            {onOpenDirectory && (
              <button
                type="button"
                className="rpg-mini-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDirectory(location.id);
                }}
              >
                📋 View Inside
              </button>
            )}
            <span className="rpg-dialogue-category">{location.category}</span>
          </div>
        </div>

        <p className="rpg-dialogue-text">
          {currentLine.slice(0, charCount)}
          {!isTyping && (
            <span className="rpg-cursor" aria-hidden="true">
              ▼
            </span>
          )}
        </p>

        <div className="rpg-dialogue-footer">
          <span>{isTyping ? 'Click to skip...' : isLastLine ? 'Click or SPACE to close' : 'Click or SPACE for next'}</span>
          <span className="rpg-page-indicator">
            {lineIndex + 1} / {lines.length}
          </span>
        </div>
      </div>
    </div>
  );
}

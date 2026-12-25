import { Sparkles } from 'lucide-react';
import type { LiquidThemeId } from './LiquidBackdrop';

interface ThemeSwitcherPillProps {
  activeTheme: LiquidThemeId;
  onChangeTheme: (theme: LiquidThemeId) => void;
}

const THEME_OPTIONS: Array<{ id: LiquidThemeId; shortLabel: string; label: string }> = [
  { id: 'sanctuary', shortLabel: 'S · Sanctuary', label: 'Warm Sunlit Sanctuary (Default)' },
  { id: 'classic', shortLabel: 'Classic', label: 'Original Live Light Theme' },
  { id: 'sky', shortLabel: 'B · Sky', label: 'Concept B: Iridescent Sky Liquid Crystal' },
  { id: 'midnight', shortLabel: 'A · Midnight', label: 'Midnight Obsidian Glass' },
  { id: 'vision', shortLabel: '1 · Vision', label: 'Spatial Titanium Studio' },
  { id: 'prism', shortLabel: '3 · Prism', label: 'Prism Diamond Facets' },
  { id: 'ocean', shortLabel: '4 · Ocean', label: 'Deep Ocean Aurora Curtains' },
];

/**
 * Floating theme switcher allowing switching across Sanctuary (default),
 * Original Classic Light, Concept B, Midnight, Vision, Prism, and Ocean.
 */
export function ThemeSwitcherPill({ activeTheme, onChangeTheme }: ThemeSwitcherPillProps) {
  return (
    <div className="theme-switcher-dock" role="region" aria-label="Theme Switcher">
      <span className="theme-switcher-tag" aria-hidden="true">
        <Sparkles size={13} />
        <span>Theme</span>
      </span>

      {THEME_OPTIONS.map((option) => {
        const isActive = option.id === activeTheme;
        return (
          <button
            key={option.id}
            type="button"
            className={`theme-pill-btn${isActive ? ' is-active' : ''}`}
            aria-pressed={isActive}
            aria-label={option.label}
            onClick={() => onChangeTheme(option.id)}
          >
            {option.shortLabel}
          </button>
        );
      })}
    </div>
  );
}

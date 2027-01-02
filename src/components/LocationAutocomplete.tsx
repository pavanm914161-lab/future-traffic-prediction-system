import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Loader2, X, AlertCircle } from 'lucide-react';
import { apiFetch } from '../api';

export interface SelectedGeoPoint {
  name: string;
  short_name?: string;
  display_name?: string;
  state?: string;
  district?: string;
  road?: string;
  lat: number;
  lon: number;
  source?: string;
}

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelectLocation?: (location: SelectedGeoPoint | null) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  id?: string;
  showVerifiedBadge?: boolean;
  isSelected?: boolean;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  value,
  onChange,
  onSelectLocation,
  placeholder = 'Search city, town, village, district, PIN code, or landmark in India',
  required = false,
  className = '',
  id,
  showVerifiedBadge = false,
  isSelected = false
}) => {
  const [suggestions, setSuggestions] = useState<SelectedGeoPoint[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const suppressFetchRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced Pan-India live search with AbortController to prevent duplicate/stale requests
  useEffect(() => {
    if (suppressFetchRef.current) {
      suppressFetchRef.current = false;
      return;
    }

    const q = value.trim();
    if (q.length < 2) {
      if (abortRef.current) abortRef.current.abort();
      setSuggestions([]);
      setSearchError(null);
      setHasSearched(false);
      setIsOpen(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setSearchError(null);
      try {
        const res = await apiFetch(`/api/geocode/search?q=${encodeURIComponent(q)}&limit=7`, {
          signal: controller.signal
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const items: SelectedGeoPoint[] = Array.isArray(data?.results) ? data.results : [];
        if (!cancelled) {
          setSuggestions(items);
          setHasSearched(true);
          setHighlightIdx(-1);
          setIsOpen(true);
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || cancelled) return;
        if (!cancelled) {
          setSuggestions([]);
          setSearchError('Search service temporarily unreachable. Try again.');
          setIsOpen(true);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value]);

  // Cancel any in-flight request on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const handleSelect = (item: SelectedGeoPoint) => {
    suppressFetchRef.current = true;
    const primary = item.short_name || item.name.split(',')[0];
    const parts = [primary];
    if (item.district && item.district.toLowerCase() !== primary.toLowerCase()) {
      parts.push(item.district);
    }
    if (item.state && !parts.some((p) => p.toLowerCase().includes(item.state!.toLowerCase()))) {
      parts.push(item.state);
    }
    onChange(parts.join(', '));
    if (onSelectLocation) onSelectLocation(item);
    setSuggestions([]);
    setSearchError(null);
    setHasSearched(false);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && highlightIdx >= 0) {
      e.preventDefault();
      handleSelect(suggestions[highlightIdx]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <input
          id={id}
          type="text"
          required={required}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (onSelectLocation) onSelectLocation(null);
          }}
          onFocus={() => {
            if (suggestions.length > 0 || searchError) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          className={`w-full bg-navy-850 border ${
            showVerifiedBadge && isSelected
              ? 'border-emerald-500/70 dark:border-emerald-500/60'
              : 'border-slate-300 dark:border-slate-700/80'
          } rounded-xl pl-3 pr-8 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 placeholder:text-slate-400 dark:placeholder:text-slate-600 ${className}`}
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 text-cyan-500 animate-spin" />
          ) : value ? (
            <button
              type="button"
              onClick={() => {
                if (abortRef.current) abortRef.current.abort();
                onChange('');
                if (onSelectLocation) onSelectLocation(null);
                setSuggestions([]);
                setSearchError(null);
                setHasSearched(false);
                setIsOpen(false);
              }}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5"
              aria-label="Clear location"
            >
              <X className="w-3 h-3" />
            </button>
          ) : null}
        </div>
      </div>

      {isOpen && (suggestions.length > 0 || searchError || (hasSearched && !isLoading)) && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-50 max-h-72 overflow-y-auto rounded-xl bg-navy-900 border border-slate-200 dark:border-slate-700 shadow-2xl divide-y divide-slate-200/70 dark:divide-slate-800/80"
        >
          {searchError && (
            <li className="px-3 py-2.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{searchError}</span>
            </li>
          )}

          {!searchError && suggestions.length === 0 && hasSearched && !isLoading && (
            <li className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
              No matching location found in India. Try adding the district or state name (e.g., &ldquo;Sabarimala, Kerala&rdquo;).
            </li>
          )}

          {suggestions.map((item, idx) => {
            const isActive = idx === highlightIdx;
            const title = item.short_name || item.name.split(',')[0];
            const metaBadges = [item.district, item.state].filter(
              (v, i, arr) => Boolean(v) && v!.toLowerCase() !== title.toLowerCase() && arr.indexOf(v) === i
            );
            return (
              <li
                key={`${item.lat}-${item.lon}-${idx}`}
                role="option"
                aria-selected={isActive}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
                onMouseEnter={() => setHighlightIdx(idx)}
                className={`cursor-pointer px-3 py-2.5 flex items-start gap-2.5 text-xs transition-colors ${
                  isActive
                    ? 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-900 dark:text-cyan-200'
                    : 'hover:bg-navy-850 text-slate-800 dark:text-slate-200'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-semibold truncate">{title}</div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    {metaBadges.map((b, bi) => (
                      <span
                        key={bi}
                        className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium border border-slate-200/80 dark:border-slate-700"
                      >
                        {b}
                      </span>
                    ))}
                    <span className="text-slate-400 dark:text-slate-500 font-mono">
                      India ({item.lat.toFixed(3)}, {item.lon.toFixed(3)})
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Loader2, SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CityResult {
  city: string;
  state: string;
  country: string;
  displayName: string;
  lat: number;
  lon: number;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
  address: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

function parseSuggestion(r: NominatimResult): CityResult {
  const addr = r.address ?? {};
  const city = addr.city || addr.town || addr.village || addr.municipality || addr.county || '';
  const state = addr.state || '';
  const country = addr.country || '';
  return {
    city,
    state,
    country,
    displayName: r.display_name,
    lat: parseFloat(r.lat),
    lon: parseFloat(r.lon),
  };
}

function formatLabel(result: CityResult): string {
  const parts = [result.city, result.state, result.country].filter(Boolean);
  return parts.join(', ');
}

interface CityAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (result: CityResult) => void;
  error?: string;
  className?: string;
}

export function CityAutocomplete({ value, onChange, onSelect, error, className }: CityAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<CityResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasSelected, setHasSelected] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setFetchError(null);
      return;
    }

    setIsLoading(true);
    setFetchError(null);

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&addressdetails=1&limit=6&featuretype=city`;
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'en' },
      });

      if (!res.ok) throw new Error('Failed to fetch suggestions');

      const data: NominatimResult[] = await res.json();
      const parsed = data.map(parseSuggestion).filter(r => r.city || r.country);

      if (parsed.length === 0) {
        setFetchError('No locations found');
      }

      setSuggestions(parsed);
      setIsOpen(true);
      setActiveIndex(-1);
    } catch {
      setFetchError('Unable to fetch suggestions. Please type your city manually.');
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    setHasSelected(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(val);
    }, 300);
  };

  const handleSelect = (result: CityResult) => {
    const label = formatLabel(result);
    setQuery(label);
    onChange(label);
    onSelect(result);
    setSuggestions([]);
    setIsOpen(false);
    setFetchError(null);
    setHasSelected(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      const item = listRef.current.children[activeIndex] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const showDropdown = isOpen && (suggestions.length > 0 || fetchError);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (!hasSelected && query.length >= 2 && (suggestions.length > 0 || fetchError)) {
              setIsOpen(true);
            }
          }}
          placeholder="Enter your Birth City"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls="city-suggestions"
          className={cn(
            'w-full h-12 pl-4 pr-10 rounded-xl border bg-white/50 text-sm transition-all duration-200',
            'placeholder:text-muted-foreground/60',
            'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50',
            error ? 'border-destructive/50 focus:ring-destructive/20' : 'border-border',
          )}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground/50">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
        </div>
      </div>

      {showDropdown && (
        <div
          className="absolute z-50 mt-1.5 w-full bg-white rounded-xl shadow-lg border border-border/60 overflow-hidden"
          style={{ maxHeight: '240px' }}
        >
          {fetchError ? (
            <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
              <SearchX className="w-4 h-4 shrink-0" />
              <span>{fetchError}</span>
            </div>
          ) : (
            <ul
              id="city-suggestions"
              ref={listRef}
              role="listbox"
              className="overflow-y-auto"
              style={{ maxHeight: '240px' }}
            >
              {suggestions.map((result, idx) => {
                const label = formatLabel(result);
                const parts = [result.city, result.state, result.country].filter(Boolean);
                return (
                  <li
                    key={`${result.lat}-${result.lon}-${idx}`}
                    role="option"
                    aria-selected={activeIndex === idx}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(result);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={cn(
                      'flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors duration-100 border-b border-border/30 last:border-0',
                      activeIndex === idx
                        ? 'bg-primary/8 text-primary'
                        : 'hover:bg-muted/60 text-foreground',
                    )}
                  >
                    <MapPin className={cn(
                      'w-4 h-4 mt-0.5 shrink-0',
                      activeIndex === idx ? 'text-primary' : 'text-muted-foreground/60'
                    )} />
                    <div className="min-w-0">
                      <span className="font-medium text-sm block truncate">
                        {parts[0]}
                      </span>
                      {parts.length > 1 && (
                        <span className="text-xs text-muted-foreground block truncate">
                          {parts.slice(1).join(', ')}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

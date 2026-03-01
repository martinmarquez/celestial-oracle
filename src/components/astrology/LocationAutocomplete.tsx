import { useState, useEffect, useRef, useCallback } from 'react'

// ─── Nominatim Types ──────────────────────────────────────────────────────────

interface NominatimAddress {
  city?: string
  town?: string
  village?: string
  county?: string
  state?: string
  country?: string
  country_code?: string
}

interface NominatimResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
  address: NominatimAddress
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatResult(r: NominatimResult): string {
  const city =
    r.address.city ??
    r.address.town ??
    r.address.village ??
    r.address.county ??
    ''
  const region  = r.address.state ?? ''
  const country = r.address.country ?? ''
  return [city, region, country].filter(Boolean).join(', ')
}

/** Convert ISO 3166-1 alpha-2 country code → flag emoji */
function countryFlag(code?: string): string {
  if (!code || code.length !== 2) return '🌍'
  return code
    .toUpperCase()
    .split('')
    .map(c => String.fromCodePoint(0x1f1e0 - 65 + c.charCodeAt(0)))
    .join('')
}

// ─── useNominatim hook ────────────────────────────────────────────────────────

function useNominatim(query: string) {
  const [results, setResults]     = useState<NominatimResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const debounceRef               = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef                  = useRef<AbortController | null>(null)

  useEffect(() => {
    // Clear previous timer
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (query.trim().length < 2) {
      setResults([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    debounceRef.current = setTimeout(async () => {
      // Abort previous in-flight request
      abortRef.current?.abort()
      abortRef.current = new AbortController()

      try {
        const url =
          `https://nominatim.openstreetmap.org/search` +
          `?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1`

        const res = await fetch(url, {
          signal: abortRef.current.signal,
          headers: { 'User-Agent': 'CelestialOracle/1.0' },
        })

        if (!res.ok) throw new Error(`Nominatim error ${res.status}`)
        const data: NominatimResult[] = await res.json()
        setResults(data)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults([])
        }
      } finally {
        setIsLoading(false)
      }
    }, 500)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  return { results, isLoading }
}

// ─── Component ────────────────────────────────────────────────────────────────

export interface LocationSelection {
  name: string
  lat: number
  lng: number
}

interface Props {
  value: string
  onSelect: (selection: LocationSelection) => void
  onChange: (text: string) => void
  required?: boolean
}

export function LocationAutocomplete({ value, onSelect, onChange, required }: Props) {
  const [isFocused, setIsFocused]   = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef                = useRef<HTMLDivElement>(null)
  const inputRef                    = useRef<HTMLInputElement>(null)
  const listRef                     = useRef<HTMLUListElement>(null)

  const { results, isLoading } = useNominatim(value)

  const isOpen = isFocused && (results.length > 0 || isLoading || value.trim().length >= 2)

  // Close on outside click
  useEffect(() => {
    function handleMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [])

  const handleSelect = useCallback(
    (r: NominatimResult) => {
      const name = formatResult(r)
      onSelect({ name, lat: parseFloat(r.lat), lng: parseFloat(r.lon) })
      setIsFocused(false)
      setActiveIndex(-1)
    },
    [onSelect],
  )

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      handleSelect(results[activeIndex])
    } else if (e.key === 'Escape') {
      setIsFocused(false)
      setActiveIndex(-1)
    }
  }

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return
    const item = listRef.current.children[activeIndex] as HTMLElement | undefined
    item?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  const listboxId = 'location-listbox'

  return (
    <div ref={containerRef} className="flex flex-col gap-1 relative">
      <label className="font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider">
        Location Name
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => { onChange(e.target.value); setActiveIndex(-1) }}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a city..."
          required={required}
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={activeIndex >= 0 ? `loc-opt-${activeIndex}` : undefined}
          aria-busy={isLoading}
          className="w-full bg-mystic-deep-blue border border-mystic-gold/30 rounded-lg px-3 py-2 pr-8
                     font-garamond text-mystic-silver placeholder:text-mystic-silver/40
                     focus:outline-none focus:border-mystic-gold transition-colors"
        />

        {/* Trailing icon: spinner or search */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-mystic-silver/40">
          {isLoading ? (
            <svg
              className="w-3.5 h-3.5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path d="M12 2 a10 10 0 0 1 10 10" />
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label="Location suggestions"
          className="absolute z-50 top-full left-0 right-0 mt-1
                     bg-mystic-deep-blue border border-mystic-gold/30 rounded-xl
                     shadow-lg shadow-black/40 overflow-y-auto max-h-60"
        >
          {isLoading && results.length === 0 && (
            <li className="px-4 py-3 font-garamond text-mystic-silver/50 italic text-sm flex items-center gap-2">
              <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                <path d="M12 2 a10 10 0 0 1 10 10" />
              </svg>
              Searching...
            </li>
          )}

          {!isLoading && results.length === 0 && value.trim().length >= 2 && (
            <li className="px-4 py-3 font-garamond text-mystic-silver/40 italic text-sm">
              No locations found
            </li>
          )}

          {results.map((r, i) => {
            const name    = formatResult(r)
            const flag    = countryFlag(r.address.country_code)
            const isActive = i === activeIndex
            return (
              <li
                key={r.place_id}
                id={`loc-opt-${i}`}
                role="option"
                aria-selected={isActive}
                onMouseDown={e => { e.preventDefault(); handleSelect(r) }}
                onMouseEnter={() => setActiveIndex(i)}
                className={`px-4 py-2.5 cursor-pointer flex items-start gap-3 transition-colors ${
                  isActive
                    ? 'bg-mystic-gold/15 text-mystic-gold'
                    : 'text-mystic-silver hover:bg-mystic-gold/10 hover:text-mystic-silver'
                }`}
              >
                <span className="text-base mt-0.5 flex-shrink-0">{flag}</span>
                <div className="min-w-0">
                  <p className="font-garamond text-sm leading-snug truncate">{name}</p>
                  <p className="font-garamond text-xs text-mystic-silver/40 leading-snug truncate">
                    {parseFloat(r.lat).toFixed(4)}, {parseFloat(r.lon).toFixed(4)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

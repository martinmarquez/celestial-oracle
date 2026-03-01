import type {
  Planet, ZodiacSign, PlanetPosition,
  Aspect, AspectType, ChartData, BirthData, Element,
  SynastryAspect, SynastryData,
} from '../types/astrology'

const BACKEND = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000'

// ─── Constants (kept for display use in components) ───────────────────────────

export const PLANET_GLYPHS: Record<Planet, string> = {
  Sun:     '☉',
  Moon:    '☽',
  Mercury: '☿',
  Venus:   '♀',
  Mars:    '♂',
  Jupiter: '♃',
  Saturn:  '♄',
  Uranus:  '⛢',
  Neptune: '♆',
  Pluto:   '♇',
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  'Aries', 'Taurus', 'Gemini', 'Cancer',
  'Leo', 'Virgo', 'Libra', 'Scorpio',
  'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

export const ZODIAC_GLYPHS: Record<ZodiacSign, string> = {
  Aries: '♈', Taurus: '♉', Gemini: '♊', Cancer: '♋',
  Leo: '♌', Virgo: '♍', Libra: '♎', Scorpio: '♏',
  Sagittarius: '♐', Capricorn: '♑', Aquarius: '♒', Pisces: '♓',
}

export const SIGN_ELEMENTS: Record<ZodiacSign, Element> = {
  Aries: 'fire',      Leo: 'fire',      Sagittarius: 'fire',
  Taurus: 'earth',   Virgo: 'earth',   Capricorn: 'earth',
  Gemini: 'air',     Libra: 'air',     Aquarius: 'air',
  Cancer: 'water',   Scorpio: 'water', Pisces: 'water',
}

// ─── Utility (used by claude.ts and components) ───────────────────────────────

export function longitudeToSign(longitude: number): { sign: ZodiacSign; degree: number } {
  const normalized = ((longitude % 360) + 360) % 360
  const signIndex = Math.floor(normalized / 30)
  const degree = normalized % 30
  return { sign: ZODIAC_SIGNS[signIndex], degree }
}

// ─── Backend API calls ────────────────────────────────────────────────────────

async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BACKEND}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error((err as { detail?: string }).detail ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function calculateChart(birthData: BirthData): Promise<ChartData> {
  return postJSON<ChartData>('/api/chart', birthData)
}

export async function calculateSynastry(personA: BirthData, personB: BirthData): Promise<SynastryData> {
  return postJSON<SynastryData>('/api/synastry', { personA, personB })
}

// ─── Inter-aspects (pure TS — works on already-calculated ChartData) ──────────

const ASPECT_DEFINITIONS: Array<{ type: AspectType; angle: number; orb: number }> = [
  { type: 'conjunction', angle: 0,   orb: 8 },
  { type: 'sextile',     angle: 60,  orb: 4 },
  { type: 'square',      angle: 90,  orb: 7 },
  { type: 'trine',       angle: 120, orb: 7 },
  { type: 'opposition',  angle: 180, orb: 8 },
]

export function calculateInterAspects(
  chartA: ChartData,
  chartB: ChartData,
): SynastryAspect[] {
  const results: SynastryAspect[] = []
  for (const p1 of chartA.planets) {
    for (const p2 of chartB.planets) {
      let diff = Math.abs(p1.absoluteDegree - p2.absoluteDegree)
      if (diff > 180) diff = 360 - diff
      for (const def of ASPECT_DEFINITIONS) {
        const orb = Math.abs(diff - def.angle)
        if (orb <= def.orb) {
          results.push({
            planet1: p1.planet,
            planet2: p2.planet,
            type: def.type,
            orb,
            isApplying: false,
            personLabel: 'A',
          })
          break
        }
      }
    }
  }
  return results
}

// ─── Kept for backward compat (AspectGrid, etc.) ──────────────────────────────

export function calculateAspects(planets: PlanetPosition[]): Aspect[] {
  const aspects: Aspect[] = []
  for (let i = 0; i < planets.length - 1; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const p1 = planets[i]
      const p2 = planets[j]
      let diff = Math.abs(p1.absoluteDegree - p2.absoluteDegree)
      if (diff > 180) diff = 360 - diff
      for (const def of ASPECT_DEFINITIONS) {
        const orb = Math.abs(diff - def.angle)
        if (orb <= def.orb) {
          aspects.push({ planet1: p1.planet, planet2: p2.planet, type: def.type, orb, isApplying: p1.speed > p2.speed })
          break
        }
      }
    }
  }
  return aspects
}

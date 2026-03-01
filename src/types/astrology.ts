export type ZodiacSign =
  | 'Aries' | 'Taurus' | 'Gemini' | 'Cancer'
  | 'Leo' | 'Virgo' | 'Libra' | 'Scorpio'
  | 'Sagittarius' | 'Capricorn' | 'Aquarius' | 'Pisces'

export type Planet =
  | 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars'
  | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune' | 'Pluto'

export type AspectType =
  | 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition'

export type Element = 'fire' | 'earth' | 'air' | 'water'

export interface PlanetPosition {
  planet: Planet
  glyph: string
  sign: ZodiacSign
  degree: number           // 0–29.99 within sign
  absoluteDegree: number   // 0–359.99 from Aries 0°
  house: number            // 1–12
  isRetrograde: boolean
  speed: number            // degrees/day (negative = retrograde)
}

export interface HouseCusp {
  house: number
  sign: ZodiacSign
  degree: number           // absolute degree 0–359
  signDegree: number       // degree within sign
}

export interface Aspect {
  planet1: Planet
  planet2: Planet
  type: AspectType
  orb: number              // actual orb in degrees
  isApplying: boolean
}

export interface BirthData {
  name: string
  date: string             // YYYY-MM-DD
  time: string             // HH:MM (UTC)
  latitude: number
  longitude: number
  locationName: string
}

export interface ChartData {
  birthData: BirthData
  planets: PlanetPosition[]
  houses: HouseCusp[]
  aspects: Aspect[]
  ascendant: number        // absolute degree 0–359
  midheaven: number        // absolute degree 0–359
}

export interface SynastryAspect extends Aspect {
  personLabel: 'A' | 'B'
}

export interface SynastryData {
  personA: ChartData
  personB: ChartData
  interAspects: SynastryAspect[]
}

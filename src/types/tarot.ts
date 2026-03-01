import type { Element } from './astrology'

export type Arcana = 'major' | 'minor'
export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles' | 'none'
export type SpreadType = 'single' | 'three-card' | 'celtic-cross'

export interface TarotCard {
  id: number
  name: string
  arcana: Arcana
  suit: Suit
  number: number
  symbol: string
  keywords: string[]
  uprightMeaning: string
  reversedMeaning: string
  description: string
  element?: Element
}

export interface DrawnCard {
  card: TarotCard
  position: string
  isReversed: boolean
  positionIndex: number
}

export interface TarotReading {
  spread: SpreadType
  cards: DrawnCard[]
  question: string
  interpretation?: string
}

export interface SpreadDefinition {
  type: SpreadType
  label: string
  cardCount: number
  positions: string[]
  description: string
}

export type { Element }

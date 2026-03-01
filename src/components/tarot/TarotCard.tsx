import { useState } from 'react'
import type { DrawnCard } from '../../types/tarot'

interface Props {
  drawnCard: DrawnCard
  delay?: number
  showPosition?: boolean
}

export function TarotCard({ drawnCard, delay = 0, showPosition = true }: Props) {
  const [isFlipped, setIsFlipped] = useState(false)

  const { card, isReversed, position } = drawnCard

  // Suit color theming
  const suitColors: Record<string, string> = {
    wands:     'from-red-950 to-mystic-navy border-red-800',
    cups:      'from-blue-950 to-mystic-navy border-blue-800',
    swords:    'from-slate-800 to-mystic-navy border-slate-600',
    pentacles: 'from-emerald-950 to-mystic-navy border-emerald-800',
    none:      'from-mystic-purple to-mystic-navy border-mystic-violet',
  }

  const colorClass = suitColors[card.suit] ?? suitColors.none

  return (
    <div className="flex flex-col items-center gap-2">
      {showPosition && (
        <p className="font-cinzel text-xs text-mystic-gold/60 uppercase tracking-wider text-center">
          {position}
        </p>
      )}

      <div
        className="card-scene w-28 h-48 cursor-pointer"
        onClick={() => !isFlipped && setIsFlipped(true)}
        style={{ animationDelay: `${delay}ms` }}
        title={isFlipped ? `${card.name}${isReversed ? ' (Reversed)' : ''}` : 'Click to reveal'}
      >
        <div className={`card-inner w-full h-full ${isFlipped ? 'flipped' : ''}`}>
          {/* Back face */}
          <div className="card-face card-back w-full h-full border-2 border-mystic-gold/40
                          bg-gradient-to-br from-mystic-purple to-mystic-navy
                          flex items-center justify-center">
            {/* Decorative pattern */}
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="absolute inset-2 border border-mystic-gold/20 rounded-lg" />
              <div className="absolute inset-4 border border-mystic-gold/10 rounded-lg" />
              <span className="text-4xl text-mystic-gold/25">✦</span>
            </div>
          </div>

          {/* Front face */}
          <div
            className={`card-face card-front w-full h-full border-2
                        bg-gradient-to-br ${colorClass}
                        flex flex-col items-center justify-between p-2.5 gap-1
                        ${isReversed ? 'rotate-180' : ''}`}
          >
            <div className="text-center w-full">
              <p className="font-cinzel text-mystic-gold text-[10px] font-semibold leading-tight">
                {card.name}
              </p>
              <p className="font-garamond text-mystic-silver/50 text-[9px] italic">
                {card.arcana === 'major' ? 'Major Arcana' : card.suit}
              </p>
            </div>

            <div className="text-3xl flex-1 flex items-center justify-center">
              {card.symbol}
            </div>

            <div className="text-center w-full">
              <p className="font-garamond text-mystic-silver/70 text-[9px] leading-tight text-center">
                {card.keywords.slice(0, 2).join(' · ')}
              </p>
              {isReversed && (
                <p className="font-cinzel text-purple-300 text-[8px] mt-0.5">↕ Reversed</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {!isFlipped && (
        <p className="font-garamond text-mystic-silver/40 text-xs italic">tap to reveal</p>
      )}
    </div>
  )
}

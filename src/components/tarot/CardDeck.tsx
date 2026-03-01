import { useState, useCallback } from 'react'
import type { DrawnCard, SpreadType } from '../../types/tarot'
import { FULL_DECK, SPREAD_DEFINITIONS } from '../../services/tarot-data'

interface Props {
  spread: SpreadType
  onCardsDrawn: (cards: DrawnCard[]) => void
}

type Phase = 'idle' | 'shuffling' | 'ready' | 'drawn'

export function CardDeck({ spread, onCardsDrawn }: Props) {
  const [phase, setPhase] = useState<Phase>('idle')
  const spreadDef = SPREAD_DEFINITIONS[spread]

  const handleClick = useCallback(() => {
    if (phase === 'idle') {
      // Start shuffle animation
      setPhase('shuffling')
      setTimeout(() => setPhase('ready'), 1500)
      return
    }

    if (phase === 'ready') {
      // Draw cards
      const shuffled = [...FULL_DECK]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }

      const drawn: DrawnCard[] = shuffled
        .slice(0, spreadDef.cardCount)
        .map((card, i) => ({
          card,
          position: spreadDef.positions[i],
          isReversed: Math.random() < 0.3,
          positionIndex: i,
        }))

      setPhase('drawn')
      onCardsDrawn(drawn)
    }
  }, [phase, spreadDef, onCardsDrawn])

  const message =
    phase === 'idle'      ? 'Click to shuffle the deck'
    : phase === 'shuffling' ? 'Shuffling...'
    : phase === 'ready'   ? 'Click to draw your cards'
    : 'Cards drawn'

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Deck visual */}
      <div
        className={`relative w-28 h-48 ${
          phase === 'idle' ? 'animate-glow cursor-pointer' :
          phase === 'shuffling' ? 'animate-shuffle cursor-default' :
          phase === 'ready' ? 'animate-glow cursor-pointer' :
          'cursor-default opacity-60'
        }`}
        onClick={handleClick}
        role="button"
        tabIndex={phase === 'shuffling' || phase === 'drawn' ? -1 : 0}
        onKeyDown={e => e.key === 'Enter' && handleClick()}
      >
        {/* Stacked card effect */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-xl border border-mystic-gold/30
                       bg-gradient-to-br from-mystic-purple to-mystic-navy"
            style={{
              inset: 0,
              transform: `translate(${i * 1.5}px, ${-i * 1.5}px)`,
              zIndex: 6 - i,
            }}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <span className="text-mystic-gold/40 text-5xl font-cinzel">✦</span>
        </div>
        {/* Decorative inner border on top card */}
        <div className="absolute inset-2 border border-mystic-gold/15 rounded-lg z-10 pointer-events-none" />
      </div>

      <div className="text-center space-y-1">
        <p className="font-garamond text-mystic-silver italic">{message}</p>
        <p className="font-cinzel text-xs text-mystic-gold/40 uppercase tracking-wider">
          {spreadDef.label} — {spreadDef.cardCount} {spreadDef.cardCount === 1 ? 'card' : 'cards'}
        </p>
      </div>

      {phase === 'drawn' && (
        <button
          type="button"
          onClick={() => { setPhase('idle'); onCardsDrawn([]) }}
          className="font-cinzel text-xs text-mystic-silver/50 hover:text-mystic-silver underline transition-colors"
        >
          Shuffle again
        </button>
      )}
    </div>
  )
}

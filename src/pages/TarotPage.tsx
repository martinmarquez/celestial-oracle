import { useState } from 'react'
import type { DrawnCard, SpreadType } from '../types/tarot'
import { interpretTarotReading } from '../services/claude'
import { TarotSpreadSelector } from '../components/tarot/TarotSpreadSelector'
import { CardDeck } from '../components/tarot/CardDeck'
import { ReadingLayout } from '../components/tarot/ReadingLayout'
import { AIReading } from '../components/shared/AIReading'

export function TarotPage() {
  const [spread, setSpread]           = useState<SpreadType>('three-card')
  const [drawnCards, setDrawnCards]   = useState<DrawnCard[]>([])
  const [question, setQuestion]       = useState('')
  const [readingGenerator, setReadingGenerator] = useState<AsyncGenerator<string> | null>(null)

  function handleSpreadChange(newSpread: SpreadType) {
    setSpread(newSpread)
    setDrawnCards([])
    setReadingGenerator(null)
  }

  function handleCardsDrawn(cards: DrawnCard[]) {
    setDrawnCards(cards)
    setReadingGenerator(null)
  }

  function handleGetReading() {
    if (drawnCards.length === 0) return
    setReadingGenerator(interpretTarotReading(drawnCards, spread, question))
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="font-cinzel text-3xl text-mystic-gold font-bold tracking-widest">
          Tarot Oracle
        </h2>
        <p className="font-garamond text-mystic-silver mt-2 italic text-lg">
          Let the cards illuminate your path
        </p>
      </div>

      {/* Controls */}
      <div className="bg-mystic-indigo border border-mystic-gold/20 rounded-2xl p-6 space-y-6">
        <TarotSpreadSelector selected={spread} onSelect={handleSpreadChange} />

        {/* Question input */}
        <div>
          <label className="font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider block mb-2">
            Your Question (optional)
          </label>
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="What guidance do you seek?"
            className="w-full bg-mystic-deep-blue border border-mystic-gold/30 rounded-lg px-4 py-3
                       font-garamond text-mystic-silver placeholder:text-mystic-silver/40
                       focus:outline-none focus:border-mystic-gold transition-colors"
          />
        </div>

        {/* Deck */}
        <div className="flex justify-center">
          <CardDeck spread={spread} onCardsDrawn={handleCardsDrawn} />
        </div>
      </div>

      {/* Card layout */}
      {drawnCards.length > 0 && (
        <>
          <div className="bg-mystic-indigo/30 border border-mystic-gold/10 rounded-2xl p-4">
            <ReadingLayout cards={drawnCards} spread={spread} />
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleGetReading}
              className="font-cinzel px-8 py-3 bg-mystic-gold text-mystic-navy
                         font-semibold rounded-xl tracking-wider hover:bg-mystic-gold-light transition-colors"
            >
              ✦ Get AI Tarot Reading
            </button>
          </div>

          <AIReading generator={readingGenerator} title="Your Tarot Reading" />
        </>
      )}
    </div>
  )
}

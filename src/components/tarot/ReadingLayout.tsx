import type { DrawnCard, SpreadType } from '../../types/tarot'
import { TarotCard } from './TarotCard'

interface Props {
  cards: DrawnCard[]
  spread: SpreadType
}

// Celtic Cross grid positions: [col, row] (1-indexed, 5-col × 4-row grid)
const CELTIC_POSITIONS: Array<{ col: number; row: number; rotate?: boolean }> = [
  { col: 2, row: 2 },            // 0: The Present (center)
  { col: 2, row: 2, rotate: true }, // 1: The Challenge (crosses center)
  { col: 2, row: 3 },            // 2: The Foundation
  { col: 1, row: 2 },            // 3: The Recent Past
  { col: 2, row: 1 },            // 4: The Crown
  { col: 3, row: 2 },            // 5: The Near Future
  { col: 5, row: 4 },            // 6: Your Feelings
  { col: 5, row: 3 },            // 7: External Forces
  { col: 5, row: 2 },            // 8: Hopes & Fears
  { col: 5, row: 1 },            // 9: The Outcome
]

export function ReadingLayout({ cards, spread }: Props) {
  if (spread === 'single') {
    return (
      <div className="flex justify-center py-4">
        <TarotCard drawnCard={cards[0]} />
      </div>
    )
  }

  if (spread === 'three-card') {
    return (
      <div className="flex gap-6 justify-center flex-wrap py-4">
        {cards.map((card, i) => (
          <TarotCard key={card.card.id} drawnCard={card} delay={i * 300} />
        ))}
      </div>
    )
  }

  // Celtic Cross — custom grid layout
  return (
    <div className="overflow-x-auto pb-4">
      <div
        className="grid gap-1 mx-auto"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 7.5rem)',
          gridTemplateRows: 'repeat(4, 12rem)',
          width: 'fit-content',
        }}
      >
        {cards.map((card, i) => {
          const pos = CELTIC_POSITIONS[i]
          return (
            <div
              key={card.card.id}
              style={{ gridColumn: pos.col, gridRow: pos.row }}
              className={`flex items-center justify-center ${pos.rotate ? 'relative' : ''}`}
            >
              {/* For card 1 (The Challenge), show rotated */}
              {pos.rotate ? (
                <div className="rotate-90 transform-gpu scale-90">
                  <TarotCard drawnCard={card} delay={i * 200} />
                </div>
              ) : (
                <TarotCard drawnCard={card} delay={i * 200} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

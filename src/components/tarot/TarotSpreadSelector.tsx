import type { SpreadType, SpreadDefinition } from '../../types/tarot'
import { SPREAD_DEFINITIONS } from '../../services/tarot-data'

interface Props {
  selected: SpreadType
  onSelect: (spread: SpreadType) => void
}

export function TarotSpreadSelector({ selected, onSelect }: Props) {
  return (
    <div className="space-y-3">
      <h3 className="font-cinzel text-mystic-gold/80 text-sm uppercase tracking-wider">
        Choose a Spread
      </h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(Object.values(SPREAD_DEFINITIONS) as SpreadDefinition[]).map(spread => (
          <button
            key={spread.type}
            type="button"
            onClick={() => onSelect(spread.type)}
            className={`p-4 rounded-xl border text-left transition-all ${
              selected === spread.type
                ? 'border-mystic-gold bg-mystic-gold/10'
                : 'border-mystic-gold/20 hover:border-mystic-gold/50'
            }`}
          >
            <p className="font-cinzel text-sm text-mystic-gold">{spread.label}</p>
            <p className="font-garamond text-xs text-mystic-silver mt-1">{spread.description}</p>
            <p className="font-cinzel text-xs text-mystic-gold/40 mt-2">
              {spread.cardCount} {spread.cardCount === 1 ? 'card' : 'cards'}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}

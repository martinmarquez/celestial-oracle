import type { ChartData, Planet, AspectType } from '../../types/astrology'

const ASPECT_SYMBOLS: Record<AspectType, string> = {
  conjunction: '☌',
  sextile:     '✶',
  square:      '□',
  trine:       '△',
  opposition:  '☍',
}

const ASPECT_COLORS: Record<AspectType, string> = {
  trine:       'text-blue-400',
  sextile:     'text-green-400',
  conjunction: 'text-yellow-400',
  square:      'text-red-400',
  opposition:  'text-purple-400',
}

interface Props {
  chart: ChartData
}

export function AspectGrid({ chart }: Props) {
  const planets = chart.planets

  function getAspect(p1: Planet, p2: Planet) {
    return chart.aspects.find(
      a =>
        (a.planet1 === p1 && a.planet2 === p2) ||
        (a.planet1 === p2 && a.planet2 === p1),
    )
  }

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto">
        <table className="font-garamond text-xs border-collapse">
          <thead>
            <tr>
              <th className="w-8" />
              {planets.slice(0, -1).map(p => (
                <th key={p.planet} className="p-1 w-8 text-mystic-gold text-base font-normal">
                  {p.glyph}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {planets.slice(1).map((p2, rowIdx) => (
              <tr key={p2.planet}>
                <td className="p-1 text-mystic-gold text-base">{p2.glyph}</td>
                {planets.slice(0, rowIdx + 1).map(p1 => {
                  const aspect = getAspect(p1.planet, p2.planet)
                  return (
                    <td
                      key={p1.planet}
                      className="p-1 w-8 h-8 text-center border border-mystic-gold/10"
                      title={aspect ? `${p1.planet} ${aspect.type} ${p2.planet} (orb: ${aspect.orb.toFixed(1)}°)` : ''}
                    >
                      {aspect && (
                        <span className={`text-base ${ASPECT_COLORS[aspect.type]}`}>
                          {ASPECT_SYMBOLS[aspect.type]}
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Aspect legend */}
      <div className="flex flex-wrap gap-4 text-xs font-cinzel">
        {(Object.keys(ASPECT_SYMBOLS) as AspectType[]).map(type => (
          <div key={type} className="flex items-center gap-1.5">
            <span className={`text-base ${ASPECT_COLORS[type]}`}>{ASPECT_SYMBOLS[type]}</span>
            <span className="text-mystic-silver/70 uppercase tracking-wider">{type}</span>
          </div>
        ))}
      </div>

      {/* Aspect list */}
      {chart.aspects.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider">Active Aspects</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {chart.aspects.map((a, i) => (
              <div key={i} className="flex items-center gap-2 text-sm font-garamond text-mystic-silver/80">
                <span className={`text-base ${ASPECT_COLORS[a.type]}`}>{ASPECT_SYMBOLS[a.type]}</span>
                <span>{a.planet1}</span>
                <span className="text-mystic-silver/40">{a.type}</span>
                <span>{a.planet2}</span>
                <span className="text-mystic-silver/40 text-xs">({a.orb.toFixed(1)}°)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

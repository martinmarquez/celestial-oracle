import type { ChartData } from '../../types/astrology'
import { ZODIAC_GLYPHS } from '../../services/astrology'

interface Props {
  chart: ChartData
}

export function PlanetTable({ chart }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full font-garamond text-sm border-collapse">
        <thead>
          <tr className="border-b border-mystic-gold/30">
            {['Planet', 'Glyph', 'Sign', 'Degree', 'House', 'Status'].map(h => (
              <th
                key={h}
                className="py-3 px-3 text-left font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chart.planets.map(p => (
            <tr
              key={p.planet}
              className="border-b border-mystic-gold/10 hover:bg-mystic-gold/5 transition-colors"
            >
              <td className="py-2.5 px-3 text-mystic-silver font-semibold">{p.planet}</td>
              <td className="py-2.5 px-3 text-mystic-gold text-xl">{p.glyph}</td>
              <td className="py-2.5 px-3 text-mystic-silver">
                {ZODIAC_GLYPHS[p.sign]} {p.sign}
              </td>
              <td className="py-2.5 px-3 text-mystic-silver">{p.degree.toFixed(2)}°</td>
              <td className="py-2.5 px-3 text-mystic-silver">House {p.house}</td>
              <td className="py-2.5 px-3">
                {p.isRetrograde && (
                  <span className="text-purple-300 text-xs bg-purple-950 px-2 py-0.5 rounded-full">
                    ℞ Rx
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm font-garamond">
        <div className="bg-mystic-deep-blue rounded-lg p-3">
          <span className="font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider">Ascendant</span>
          <p className="text-mystic-silver mt-1">
            {ZODIAC_GLYPHS[chart.houses[0]?.sign]} {chart.houses[0]?.sign} {(chart.ascendant % 30).toFixed(1)}°
          </p>
        </div>
        <div className="bg-mystic-deep-blue rounded-lg p-3">
          <span className="font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider">Midheaven (MC)</span>
          <p className="text-mystic-silver mt-1">
            {(chart.midheaven % 30).toFixed(1)}° (absolute {chart.midheaven.toFixed(1)}°)
          </p>
        </div>
      </div>
    </div>
  )
}

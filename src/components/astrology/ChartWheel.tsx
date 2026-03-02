import { useMemo } from 'react'
import type { ChartData, AspectType, Element, Planet } from '../../types/astrology'
import { ZODIAC_GLYPHS, ZODIAC_SIGNS, PLANET_GLYPHS, SIGN_ELEMENTS, longitudeToSign } from '../../services/astrology'

// ─── Geometry ─────────────────────────────────────────────────────────────────

const SVG_SIZE = 740
const CX = SVG_SIZE / 2
const CY = SVG_SIZE / 2

const R = {
  outerBorder:  358,
  zodiacOuter:  358,
  zodiacInner:  295,   // 63px wide zodiac ring
  tick5inner:   353,
  tick10inner:  346,
  degLabelR:    273,   // degree annotation, just outside planet circle
  planetRing:   254,   // planet glyph centers
  pointerOuter: 294,
  pointerInner: 268,
  houseRingR:   230,   // subtle separator ring
  houseLabelR:  208,
  synPlanetR:   190,
  aspectR:      163,   // aspect line endpoints
  innerCircle:  175,   // inner circle border (contains aspect web)
  angleLabelR:  275,   // AC / DC / MC / IC
}

// ─── Coordinate helpers ────────────────────────────────────────────────────────

function polarToXY(r: number, angleDeg: number) {
  const rad = (angleDeg - 90) * (Math.PI / 180)
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
}

/** Ecliptic degree → SVG angle. ASC sits at 9 o'clock (270°). */
function degToSVG(absoluteDeg: number, ascendant: number): number {
  return ((270 - (absoluteDeg - ascendant)) + 720) % 360
}

// ─── Arc path ─────────────────────────────────────────────────────────────────

function describeSegment(outerR: number, innerR: number, startAngle: number, endAngle: number): string {
  const os  = polarToXY(outerR, startAngle)
  const oe  = polarToXY(outerR, endAngle)
  const ie  = polarToXY(innerR, endAngle)
  const is_ = polarToXY(innerR, startAngle)
  return [
    `M ${os.x} ${os.y}`,
    `A ${outerR} ${outerR} 0 0 0 ${oe.x} ${oe.y}`,
    `L ${ie.x} ${ie.y}`,
    `A ${innerR} ${innerR} 0 0 1 ${is_.x} ${is_.y}`,
    'Z',
  ].join(' ')
}

// ─── Theme ────────────────────────────────────────────────────────────────────

const ELEMENT_FILL: Record<Element, string> = {
  fire:  '#5c1111',
  earth: '#0f3319',
  air:   '#4a3800',
  water: '#0a1f40',
}
const ELEMENT_STROKE: Record<Element, string> = {
  fire:  '#c0392b',
  earth: '#27ae60',
  air:   '#f39c12',
  water: '#2980b9',
}

interface AspectStyle { stroke: string; width: number; dash?: string; label: string }

const ASPECT_STYLE: Record<AspectType, AspectStyle> = {
  conjunction: { stroke: '#f39c12', width: 1.6, label: 'Conjunction ☌' },
  opposition:  { stroke: '#c39bd3', width: 1.6, label: 'Opposition ☍' },
  square:      { stroke: '#e74c3c', width: 1.4, label: 'Square □' },
  trine:       { stroke: '#5dade2', width: 1.3, dash: '10 5', label: 'Trine △' },
  sextile:     { stroke: '#2ecc71', width: 1.1, dash: '5 4',  label: 'Sextile ✶' },
}

const ORB_MAX: Record<AspectType, number> = {
  conjunction: 8, opposition: 8, square: 7, trine: 7, sextile: 4,
}

const SIGN_ABBR: Record<string, string> = {
  Aries: 'Ari', Taurus: 'Tau', Gemini: 'Gem', Cancer: 'Can',
  Leo: 'Leo', Virgo: 'Vir', Libra: 'Lib', Scorpio: 'Sco',
  Sagittarius: 'Sag', Capricorn: 'Cap', Aquarius: 'Aqu', Pisces: 'Pis',
}

// ─── Anti-collision spreading ─────────────────────────────────────────────────

interface PlanetAngle { svgAngle: number; planet: Planet }

function spreadPlanets(items: PlanetAngle[], minGap = 16): Array<PlanetAngle & { displayAngle: number }> {
  if (items.length === 0) return []
  const sorted = items
    .map((p, i) => ({ ...p, origIdx: i, displayAngle: p.svgAngle }))
    .sort((a, b) => a.svgAngle - b.svgAngle)

  for (let pass = 0; pass < 10; pass++) {
    for (let i = 1; i < sorted.length; i++) {
      let diff = sorted[i].displayAngle - sorted[i - 1].displayAngle
      if (diff < 0) diff += 360
      if (diff < minGap) {
        sorted[i].displayAngle = (sorted[i - 1].displayAngle + minGap + 360) % 360
      }
    }
  }

  const out: Array<PlanetAngle & { displayAngle: number }> = new Array(items.length)
  sorted.forEach(p => { out[p.origIdx] = { planet: p.planet, svgAngle: p.svgAngle, displayAngle: p.displayAngle } })
  return out
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  chart: ChartData
  synastryChart?: ChartData
  size?: number
}

export function ChartWheel({ chart, synastryChart, size = 620 }: Props) {
  const asc = chart.ascendant

  const zodiacSegments = useMemo(() =>
    ZODIAC_SIGNS.map((sign, i) => ({
      sign,
      element: SIGN_ELEMENTS[sign],
      startAngle: degToSVG(i * 30, asc),
      endAngle:   degToSVG((i + 1) * 30, asc),
      midAngle:   degToSVG(i * 30 + 15, asc),
    }))
  , [asc])

  const tickMarks = useMemo(() => {
    const ticks = []
    for (let d = 0; d < 360; d += 5) {
      if (d % 30 === 0) continue
      ticks.push({ angle: degToSVG(d, asc), isTen: d % 10 === 0 })
    }
    return ticks
  }, [asc])

  const houseCusps = useMemo(() =>
    chart.houses.map(h => ({
      house: h.house,
      angle:    degToSVG(h.degree, asc),
      midAngle: degToSVG(h.degree + 15, asc),
      isAngular: [1, 4, 7, 10].includes(h.house),
    }))
  , [chart.houses, asc])

  const planetAngles = useMemo(() => {
    const raw: PlanetAngle[] = chart.planets.map(p => ({
      planet: p.planet,
      svgAngle: degToSVG(p.absoluteDegree, asc),
    }))
    return spreadPlanets(raw)
  }, [chart.planets, asc])

  const angularLabels = useMemo(() => [
    { text: 'AC', angle: degToSVG(asc,               asc), opp: degToSVG(asc + 180,                 asc), oppText: 'DC' },
    { text: 'MC', angle: degToSVG(chart.midheaven,    asc), opp: degToSVG(chart.midheaven + 180,     asc), oppText: 'IC' },
  ], [asc, chart.midheaven])

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        width={size}
        height={size}
        className="max-w-full"
        aria-label="Natal birth chart wheel"
      >
        <defs>
          {/* Subtle glow filter for planets */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          {/* Radial gradient for inner background */}
          <radialGradient id="innerBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#0d1529" />
            <stop offset="100%" stopColor="#07101e" />
          </radialGradient>
        </defs>

        {/* ── Background ── */}
        <circle cx={CX} cy={CY} r={R.outerBorder} fill="#06090f" />

        {/* ── Zodiac ring ── */}
        {zodiacSegments.map(({ sign, element, startAngle, endAngle, midAngle }) => {
          const glyphPos = polarToXY(R.zodiacInner + 33, midAngle)
          const abbrPos  = polarToXY(R.zodiacInner + 12, midAngle)
          return (
            <g key={sign}>
              <path
                d={describeSegment(R.zodiacOuter, R.zodiacInner, startAngle, endAngle)}
                fill={ELEMENT_FILL[element]}
                stroke={ELEMENT_STROKE[element]}
                strokeWidth="0.6"
              />
              <text x={glyphPos.x} y={glyphPos.y} textAnchor="middle" dominantBaseline="middle"
                fontSize="18" fill="#e8d88c" fontFamily="serif">
                {ZODIAC_GLYPHS[sign]}
              </text>
              <text x={abbrPos.x} y={abbrPos.y} textAnchor="middle" dominantBaseline="middle"
                fontSize="8" fill="#c9a84c77" fontFamily="sans-serif" letterSpacing="0.5">
                {SIGN_ABBR[sign]}
              </text>
            </g>
          )
        })}

        {/* ── Ring borders ── */}
        <circle cx={CX} cy={CY} r={R.zodiacOuter} fill="none" stroke="#c9a84c"   strokeWidth="1.8" />
        <circle cx={CX} cy={CY} r={R.zodiacInner} fill="none" stroke="#c9a84c66" strokeWidth="1"   />

        {/* ── Degree tick marks ── */}
        {tickMarks.map(({ angle, isTen }, i) => {
          const outer = polarToXY(R.zodiacOuter - 1, angle)
          const inner = polarToXY(isTen ? R.tick10inner : R.tick5inner, angle)
          return (
            <line key={i}
              x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y}
              stroke="#c9a84c55" strokeWidth={isTen ? 0.9 : 0.5}
            />
          )
        })}

        {/* ── House cusp lines ── */}
        {houseCusps.map(({ house, angle, midAngle, isAngular }) => {
          const outerPt = polarToXY(R.zodiacInner, angle)
          const innerPt = polarToXY(0, angle)
          const labelPt = polarToXY(R.houseLabelR, midAngle)
          return (
            <g key={house}>
              <line
                x1={outerPt.x} y1={outerPt.y} x2={innerPt.x} y2={innerPt.y}
                stroke={isAngular ? '#c9a84caa' : '#c9a84c28'}
                strokeWidth={isAngular ? 1.4 : 0.6}
              />
              <text x={labelPt.x} y={labelPt.y} textAnchor="middle" dominantBaseline="middle"
                fontSize="11" fill={isAngular ? '#d4bc6a' : '#8a9ab8'}
                fontFamily="sans-serif" fontWeight={isAngular ? 'bold' : 'normal'}>
                {house}
              </text>
            </g>
          )
        })}

        {/* ── House separator ring ── */}
        <circle cx={CX} cy={CY} r={R.houseRingR} fill="none" stroke="#c9a84c1a" strokeWidth="0.8" />

        {/* ── AC / DC / MC / IC labels ── */}
        {angularLabels.map(({ text, angle, opp, oppText }) => {
          const pt1 = polarToXY(R.angleLabelR, angle)
          const pt2 = polarToXY(R.angleLabelR, opp)
          return (
            <g key={text}>
              <text x={pt1.x} y={pt1.y} textAnchor="middle" dominantBaseline="middle"
                fontSize="10" fill="#e8d88ccc" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.5">
                {text}
              </text>
              <text x={pt2.x} y={pt2.y} textAnchor="middle" dominantBaseline="middle"
                fontSize="10" fill="#e8d88ccc" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.5">
                {oppText}
              </text>
            </g>
          )
        })}

        {/* ── Inner circle (frames aspect web) ── */}
        <circle cx={CX} cy={CY} r={R.innerCircle} fill="url(#innerBg)" stroke="#c9a84c33" strokeWidth="1" />

        {/* ── Aspect lines ── */}
        {chart.aspects.map((aspect, i) => {
          const p1 = chart.planets.find(p => p.planet === aspect.planet1)
          const p2 = chart.planets.find(p => p.planet === aspect.planet2)
          if (!p1 || !p2) return null
          const style   = ASPECT_STYLE[aspect.type]
          const maxOrb  = ORB_MAX[aspect.type]
          const opacity = 0.45 + 0.55 * (1 - aspect.orb / maxOrb)
          const pt1 = polarToXY(R.aspectR, degToSVG(p1.absoluteDegree, asc))
          const pt2 = polarToXY(R.aspectR, degToSVG(p2.absoluteDegree, asc))
          return (
            <line key={i}
              x1={pt1.x} y1={pt1.y} x2={pt2.x} y2={pt2.y}
              stroke={style.stroke}
              strokeWidth={style.width}
              strokeDasharray={style.dash}
              strokeOpacity={opacity}
              strokeLinecap="round"
            />
          )
        })}

        {/* ── Pointer lines: true ecliptic pos → displayed planet ── */}
        {planetAngles.map(({ planet, svgAngle, displayAngle }) => {
          if (Math.abs(svgAngle - displayAngle) < 0.8) return null
          const truePt   = polarToXY(R.pointerOuter,  svgAngle)
          const targetPt = polarToXY(R.pointerInner, displayAngle)
          return (
            <line key={`ptr-${planet}`}
              x1={truePt.x} y1={truePt.y} x2={targetPt.x} y2={targetPt.y}
              stroke="#c9a84c44" strokeWidth="0.7" strokeDasharray="3 2"
            />
          )
        })}

        {/* ── True-position dots on zodiac inner edge ── */}
        {chart.planets.map(planet => {
          const angle = degToSVG(planet.absoluteDegree, asc)
          const pt = polarToXY(R.zodiacInner, angle)
          return (
            <circle key={`dot-${planet.planet}`}
              cx={pt.x} cy={pt.y} r="2.2" fill="#f0d080dd" />
          )
        })}

        {/* ── Degree + sign labels at true position ── */}
        {planetAngles.map(({ planet: planetName, svgAngle }) => {
          const planet = chart.planets.find(p => p.planet === planetName)!
          const { sign, degree } = longitudeToSign(planet.absoluteDegree)
          const labelPos = polarToXY(R.degLabelR, svgAngle)
          return (
            <text key={`deg-${planetName}`}
              x={labelPos.x} y={labelPos.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="8" fill="#c9a84ccc" fontFamily="sans-serif">
              {Math.floor(degree)}°{ZODIAC_GLYPHS[sign]}
            </text>
          )
        })}

        {/* ── Planet glyphs at display (spread) positions ── */}
        {planetAngles.map(({ planet: planetName, displayAngle }) => {
          const planet = chart.planets.find(p => p.planet === planetName)!
          const pos    = polarToXY(R.planetRing, displayAngle)
          const isRetro = planet.isRetrograde

          return (
            <g key={planetName} filter="url(#glow)">
              <title>{`${planet.planet} in ${planet.sign} ${planet.degree.toFixed(1)}° · House ${planet.house}${isRetro ? ' ℞' : ''}`}</title>

              {/* Outer glow ring for retrograde */}
              {isRetro && (
                <circle cx={pos.x} cy={pos.y} r="18" fill="none"
                  stroke="#9b59b6" strokeWidth="0.7" strokeOpacity="0.5" />
              )}

              {/* Planet background circle */}
              <circle cx={pos.x} cy={pos.y} r="15"
                fill="#0e1a30"
                stroke={isRetro ? '#9b59b6' : '#c9a84c'}
                strokeWidth={isRetro ? 1.2 : 1}
              />

              {/* Planet glyph */}
              <text x={pos.x} y={pos.y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize="17" fill={isRetro ? '#c39bd3' : '#f0d080'}
                fontFamily="serif">
                {PLANET_GLYPHS[planetName]}
              </text>

              {/* Retrograde symbol */}
              {isRetro && (
                <text x={pos.x + 12} y={pos.y - 10}
                  fontSize="8" fill="#c39bd3" fontFamily="serif">℞</text>
              )}
            </g>
          )
        })}

        {/* ── Aspect dots on inner circle rim (where lines terminate) ── */}
        {chart.planets.map(planet => {
          const angle = degToSVG(planet.absoluteDegree, asc)
          const pt    = polarToXY(R.aspectR, angle)
          return (
            <circle key={`adot-${planet.planet}`}
              cx={pt.x} cy={pt.y} r="2"
              fill="#c9a84c88" />
          )
        })}

        {/* ── Synastry second chart ── */}
        {synastryChart && (() => {
          const synAngles = spreadPlanets(
            synastryChart.planets.map(p => ({
              planet: p.planet,
              svgAngle: degToSVG(p.absoluteDegree, asc),
            }))
          )
          return synAngles.map(({ planet: pName, displayAngle }) => {
            const pos = polarToXY(R.synPlanetR, displayAngle)
            return (
              <g key={`syn-${pName}`}>
                <circle cx={pos.x} cy={pos.y} r="13" fill="#160828" stroke="#9b59b6" strokeWidth="0.9" />
                <text x={pos.x} y={pos.y}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize="13" fill="#c39bd3" fontFamily="serif">
                  {PLANET_GLYPHS[pName]}
                </text>
              </g>
            )
          })
        })()}

        {/* ── Center star ── */}
        <text x={CX} y={CY}
          textAnchor="middle" dominantBaseline="middle"
          fontSize="28" fill="#c9a84c18" fontFamily="serif">✦</text>
      </svg>

      {/* ── Aspect legend ── */}
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-1.5">
        {(Object.entries(ASPECT_STYLE) as [AspectType, AspectStyle][]).map(([type, style]) => (
          <div key={type} className="flex items-center gap-1.5">
            <svg width="22" height="10" className="flex-shrink-0">
              <line x1="1" y1="5" x2="21" y2="5"
                stroke={style.stroke}
                strokeWidth={style.width + 0.5}
                strokeDasharray={style.dash}
                strokeLinecap="round"
              />
            </svg>
            <span className="font-garamond text-xs" style={{ color: style.stroke }}>
              {style.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

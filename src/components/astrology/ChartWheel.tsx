import { useMemo } from 'react'
import type { ChartData, AspectType, Element, Planet } from '../../types/astrology'
import { ZODIAC_GLYPHS, ZODIAC_SIGNS, PLANET_GLYPHS, SIGN_ELEMENTS, longitudeToSign } from '../../services/astrology'

// ─── Geometry ─────────────────────────────────────────────────────────────────

const SVG_SIZE = 620
const CX = SVG_SIZE / 2
const CY = SVG_SIZE / 2

/** Radii (px) */
const R = {
  outerBorder:  302,
  zodiacOuter:  302,
  zodiacInner:  252,
  // Degree ticks inside zodiac ring
  tick5inner:   296,  // 5° minor tick inner
  tick10inner:  290,  // 10° tick inner
  // Planet display
  planetRing:   222,  // center of planet glyph
  // True-position pointer tick
  pointerOuter: 251,
  pointerInner: 237,
  // House cusp lines
  houseOuter:   252,  // = zodiacInner, where cusp lines start
  houseLabelR:  198,  // house number position
  // Synastry ring (inner of planet ring)
  synPlanetR:   196,
  // Aspect line endpoints
  aspectR:      128,
  // Inner circle border
  innerCircle:   95,
  // Angular labels (AC DC MC IC)
  angleLabelR:  268,
}

// ─── Coordinate transform ─────────────────────────────────────────────────────

function polarToXY(r: number, angleDeg: number) {
  const rad = (angleDeg - 90) * (Math.PI / 180)
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
}

/**
 * Convert ecliptic absolute degree to SVG display angle.
 * ASC is placed at 9 o'clock (270° in polarToXY = LEFT).
 * Zodiac runs counter-clockwise (decreasing SVG angle).
 */
function degToSVG(absoluteDeg: number, ascendant: number): number {
  return ((270 - (absoluteDeg - ascendant)) + 720) % 360
}

// ─── Arc path builder ─────────────────────────────────────────────────────────

/**
 * Build an SVG path for a pie-slice segment (always ≤ 180°).
 * Outer arc runs CCW (sweep=0), inner arc runs CW (sweep=1).
 */
function describeSegment(
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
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
  fire:  '#7a1a1a',
  earth: '#1a4a28',
  air:   '#6a5000',
  water: '#0d2d5e',
}
const ELEMENT_STROKE: Record<Element, string> = {
  fire:  '#c0392b',
  earth: '#27ae60',
  air:   '#f39c12',
  water: '#2980b9',
}

const ASPECT_STROKE: Record<AspectType, string> = {
  trine:       '#3498db',
  sextile:     '#27ae60',
  conjunction: '#e67e22',
  square:      '#e74c3c',
  opposition:  '#9b59b6',
}

const SIGN_ABBR: Record<string, string> = {
  Aries: 'Ari', Taurus: 'Tau', Gemini: 'Gem', Cancer: 'Can',
  Leo: 'Leo', Virgo: 'Vir', Libra: 'Lib', Scorpio: 'Sco',
  Sagittarius: 'Sag', Capricorn: 'Cap', Aquarius: 'Aqu', Pisces: 'Pis',
}

// ─── Anti-collision planet spreading ─────────────────────────────────────────

interface PlanetAngle { svgAngle: number; planet: Planet }

function spreadPlanets(
  items: PlanetAngle[],
  minGap = 15,
): Array<PlanetAngle & { displayAngle: number }> {
  if (items.length === 0) return []

  // Sort by SVG angle
  const sorted = items
    .map((p, i) => ({ ...p, origIdx: i, displayAngle: p.svgAngle }))
    .sort((a, b) => a.svgAngle - b.svgAngle)

  // Forward passes: push overlapping items forward
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 1; i < sorted.length; i++) {
      let diff = sorted[i].displayAngle - sorted[i - 1].displayAngle
      if (diff < 0) diff += 360
      if (diff < minGap) {
        sorted[i].displayAngle = (sorted[i - 1].displayAngle + minGap + 360) % 360
      }
    }
  }

  // Restore original order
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

  // ── Zodiac segments ──
  const zodiacSegments = useMemo(() =>
    ZODIAC_SIGNS.map((sign, i) => {
      const startAngle = degToSVG(i * 30, asc)
      const endAngle   = degToSVG((i + 1) * 30, asc)
      const midAngle   = degToSVG(i * 30 + 15, asc)
      return { sign, startAngle, endAngle, midAngle, element: SIGN_ELEMENTS[sign] }
    })
  , [asc])

  // ── Degree tick marks (every 5°, 72 ticks total) ──
  const tickMarks = useMemo(() => {
    const ticks = []
    for (let d = 0; d < 360; d += 5) {
      const angle = degToSVG(d, asc)
      const isTen  = d % 10 === 0
      const is30  = d % 30 === 0  // sign boundary — skip (already a line)
      if (is30) continue
      ticks.push({ angle, isTen })
    }
    return ticks
  }, [asc])

  // ── House cusp data ──
  const houseCusps = useMemo(() =>
    chart.houses.map(h => {
      const angle     = degToSVG(h.degree, asc)
      const midAngle  = degToSVG(h.degree + 15, asc)
      const isAngular = [1, 4, 7, 10].includes(h.house)
      return { house: h.house, angle, midAngle, isAngular }
    })
  , [chart.houses, asc])

  // ── Planets with display angles ──
  const planetAngles = useMemo(() => {
    const raw: PlanetAngle[] = chart.planets.map(p => ({
      planet: p.planet,
      svgAngle: degToSVG(p.absoluteDegree, asc),
    }))
    return spreadPlanets(raw)
  }, [chart.planets, asc])

  // ── Angular house labels (AC DC MC IC) ──
  const angularLabels = useMemo(() => {
    const labels: Array<{ text: string; angle: number; oppose: number }> = [
      { text: 'AC', angle: degToSVG(asc, asc), oppose: degToSVG(asc + 180, asc) },
      { text: 'MC', angle: degToSVG(chart.midheaven, asc), oppose: degToSVG(chart.midheaven + 180, asc) },
    ]
    return labels
  }, [asc, chart.midheaven])

  return (
    <svg
      viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
      width={size}
      height={size}
      className="max-w-full"
      aria-label="Natal birth chart wheel"
    >
      {/* ── Background ── */}
      <circle cx={CX} cy={CY} r={R.outerBorder} fill="#080d18" />

      {/* ── Zodiac ring segments ── */}
      {zodiacSegments.map(({ sign, startAngle, endAngle, midAngle, element }) => {
        const glyphPos = polarToXY(R.zodiacInner + 26, midAngle)
        const abbrPos  = polarToXY(R.zodiacInner + 11, midAngle)
        return (
          <g key={sign}>
            <path
              d={describeSegment(R.zodiacOuter, R.zodiacInner, startAngle, endAngle)}
              fill={ELEMENT_FILL[element]}
              stroke={ELEMENT_STROKE[element]}
              strokeWidth="0.5"
            />
            {/* Sign glyph */}
            <text
              x={glyphPos.x} y={glyphPos.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="16" fill="#e8d88c" fontFamily="serif"
            >
              {ZODIAC_GLYPHS[sign]}
            </text>
            {/* Sign abbreviation */}
            <text
              x={abbrPos.x} y={abbrPos.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="7.5" fill="#c9a84c88" fontFamily="sans-serif"
              letterSpacing="0.5"
            >
              {SIGN_ABBR[sign]}
            </text>
          </g>
        )
      })}

      {/* ── Outer border ring ── */}
      <circle cx={CX} cy={CY} r={R.zodiacOuter} fill="none" stroke="#c9a84c" strokeWidth="1.5" />
      <circle cx={CX} cy={CY} r={R.zodiacInner} fill="none" stroke="#c9a84c55" strokeWidth="0.8" />

      {/* ── Degree tick marks ── */}
      {tickMarks.map(({ angle, isTen }, i) => {
        const outerPt = polarToXY(R.zodiacOuter - 1, angle)
        const innerPt = polarToXY(isTen ? R.tick10inner : R.tick5inner, angle)
        return (
          <line
            key={i}
            x1={outerPt.x} y1={outerPt.y}
            x2={innerPt.x} y2={innerPt.y}
            stroke="#c9a84c60"
            strokeWidth={isTen ? 0.8 : 0.5}
          />
        )
      })}

      {/* ── House cusp lines (from zodiac inner to center) ── */}
      {houseCusps.map(({ house, angle, midAngle, isAngular }) => {
        const outerPt  = polarToXY(R.houseOuter, angle)
        const innerPt  = polarToXY(0, angle)  // to center
        const labelPt  = polarToXY(R.houseLabelR, midAngle)
        return (
          <g key={house}>
            <line
              x1={outerPt.x} y1={outerPt.y}
              x2={innerPt.x} y2={innerPt.y}
              stroke={isAngular ? '#c9a84c90' : '#c9a84c30'}
              strokeWidth={isAngular ? 1.2 : 0.5}
            />
            <text
              x={labelPt.x} y={labelPt.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="10" fill="#9ba8c0cc"
              fontFamily="sans-serif" fontWeight={isAngular ? 'bold' : 'normal'}
            >
              {house}
            </text>
          </g>
        )
      })}

      {/* ── AC / DC labels ── */}
      {angularLabels.map(({ text, angle, oppose }) => {
        const labelPt  = polarToXY(R.angleLabelR, angle)
        const oppLabelPt = polarToXY(R.angleLabelR, oppose)
        const oppText = text === 'AC' ? 'DC' : 'IC'
        return (
          <g key={text}>
            <text
              x={labelPt.x} y={labelPt.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="9" fill="#e8d88caa" fontFamily="sans-serif"
              fontWeight="bold" letterSpacing="0.5"
            >
              {text}
            </text>
            <text
              x={oppLabelPt.x} y={oppLabelPt.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="9" fill="#e8d88caa" fontFamily="sans-serif"
              fontWeight="bold" letterSpacing="0.5"
            >
              {oppText}
            </text>
          </g>
        )
      })}

      {/* ── Inner circle ── */}
      <circle cx={CX} cy={CY} r={R.innerCircle} fill="#080d18" stroke="#c9a84c22" strokeWidth="0.8" />

      {/* ── Aspect lines (inside inner circle) ── */}
      {chart.aspects.map((aspect, i) => {
        const p1 = chart.planets.find(p => p.planet === aspect.planet1)
        const p2 = chart.planets.find(p => p.planet === aspect.planet2)
        if (!p1 || !p2) return null
        const a1  = degToSVG(p1.absoluteDegree, asc)
        const a2  = degToSVG(p2.absoluteDegree, asc)
        const pt1 = polarToXY(R.aspectR, a1)
        const pt2 = polarToXY(R.aspectR, a2)
        return (
          <line
            key={i}
            x1={pt1.x} y1={pt1.y}
            x2={pt2.x} y2={pt2.y}
            stroke={ASPECT_STROKE[aspect.type]}
            strokeWidth="0.8"
            strokeOpacity="0.65"
          />
        )
      })}

      {/* ── Pointer lines: true position → displayed planet ── */}
      {planetAngles.map(({ planet, svgAngle, displayAngle }) => {
        const truePt    = polarToXY(R.pointerOuter, svgAngle)
        const targetPt  = polarToXY(R.pointerInner, displayAngle)
        const isSame    = Math.abs(svgAngle - displayAngle) < 0.5
        if (isSame) return null
        return (
          <line
            key={`ptr-${planet}`}
            x1={truePt.x} y1={truePt.y}
            x2={targetPt.x} y2={targetPt.y}
            stroke="#c9a84c55"
            strokeWidth="0.6"
          />
        )
      })}

      {/* ── True position dots on zodiac inner edge ── */}
      {chart.planets.map(planet => {
        const angle = degToSVG(planet.absoluteDegree, asc)
        const pt = polarToXY(R.zodiacInner, angle)
        return (
          <circle
            key={`dot-${planet.planet}`}
            cx={pt.x} cy={pt.y} r="1.8"
            fill="#f0d080cc"
          />
        )
      })}

      {/* ── Planet glyphs at display positions ── */}
      {planetAngles.map(({ planet: planetName, displayAngle }) => {
        const planet  = chart.planets.find(p => p.planet === planetName)!
        const pos     = polarToXY(R.planetRing, displayAngle)
        const { sign, degree } = longitudeToSign(planet.absoluteDegree)
        const degLabel = `${Math.floor(degree)}° ${ZODIAC_GLYPHS[sign]}`

        // Position degree label just inside the planet circle
        const labelAngleRad = (displayAngle - 90) * (Math.PI / 180)
        const labelOffset = 16
        const lx = pos.x - labelOffset * Math.cos(labelAngleRad)
        const ly = pos.y - labelOffset * Math.sin(labelAngleRad)

        return (
          <g key={planetName}>
            {/* Planet circle */}
            <circle
              cx={pos.x} cy={pos.y} r="13"
              fill="#10172a"
              stroke={planet.isRetrograde ? '#9b59b6' : '#c9a84c'}
              strokeWidth="0.8"
            />
            {/* Planet glyph */}
            <text
              x={pos.x} y={pos.y}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="14" fill="#f0d080" fontFamily="serif"
            >
              {PLANET_GLYPHS[planetName]}
            </text>
            {/* Retrograde marker */}
            {planet.isRetrograde && (
              <text
                x={pos.x + 10} y={pos.y - 9}
                fontSize="7" fill="#c39bd3" fontFamily="serif"
              >
                ℞
              </text>
            )}
            {/* Degree + sign label */}
            <text
              x={lx} y={ly}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="7.5" fill="#c9a84caa" fontFamily="sans-serif"
            >
              {degLabel}
            </text>
          </g>
        )
      })}

      {/* ── Synastry second chart planets ── */}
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
              <circle cx={pos.x} cy={pos.y} r="11" fill="#1a0a2e" stroke="#9b59b6" strokeWidth="0.7" />
              <text
                x={pos.x} y={pos.y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize="12" fill="#c39bd3" fontFamily="serif"
              >
                {PLANET_GLYPHS[pName]}
              </text>
            </g>
          )
        })
      })()}

      {/* ── Center decoration ── */}
      <text
        x={CX} y={CY}
        textAnchor="middle" dominantBaseline="middle"
        fontSize="22" fill="#c9a84c1a" fontFamily="serif"
      >
        ✦
      </text>
    </svg>
  )
}

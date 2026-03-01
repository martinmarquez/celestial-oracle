import { useState } from 'react'
import type { ChartData, BirthData } from '../../types/astrology'
import { calculateChart, calculateInterAspects } from '../../services/astrology'
import { interpretSynastry } from '../../services/claude'
import { BirthChartForm } from './BirthChartForm'
import { ChartWheel } from './ChartWheel'
import { AIReading } from '../shared/AIReading'
import { LoadingSpinner } from '../shared/LoadingSpinner'

interface Props {
  personAChart: ChartData
}

export function SynastryView({ personAChart }: Props) {
  const [personBChart, setPersonBChart]   = useState<ChartData | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [error, setError]                 = useState<string | null>(null)
  const [readingGenerator, setReadingGenerator] = useState<AsyncGenerator<string> | null>(null)

  async function handlePersonBSubmit(birthData: BirthData) {
    setIsCalculating(true)
    setError(null)
    try {
      const chart = await calculateChart(birthData)
      setPersonBChart(chart)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate chart.')
    } finally {
      setIsCalculating(false)
    }
  }

  function handleGetReading() {
    if (!personBChart) return
    const interAspects = calculateInterAspects(personAChart, personBChart)
    setReadingGenerator(interpretSynastry({
      personA: personAChart,
      personB: personBChart,
      interAspects,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="bg-mystic-deep-blue border border-mystic-gold/20 rounded-xl p-5">
        <BirthChartForm
          onSubmit={handlePersonBSubmit}
          isLoading={isCalculating}
          title={`Compare with ${personAChart.birthData.name}`}
          submitLabel="Calculate Synastry"
        />
      </div>

      {isCalculating && <LoadingSpinner message="Calculating compatibility chart..." />}

      {error && (
        <div className="p-4 bg-red-950 border border-red-700 rounded-xl text-red-300 font-garamond">
          {error}
        </div>
      )}

      {personBChart && (
        <div className="space-y-6">
          <div className="flex flex-col items-center gap-2">
            <p className="font-cinzel text-mystic-silver text-sm tracking-wide">
              <span className="text-mystic-gold">{personAChart.birthData.name}</span>
              <span className="text-mystic-silver/50 mx-2">×</span>
              <span className="text-purple-300">{personBChart.birthData.name}</span>
            </p>
            <ChartWheel chart={personAChart} synastryChart={personBChart} size={480} />
            <p className="text-xs text-mystic-silver/50 font-garamond italic">
              Gold = {personAChart.birthData.name} · Purple = {personBChart.birthData.name}
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleGetReading}
              className="font-cinzel px-8 py-3 bg-mystic-gold text-mystic-navy
                         font-semibold rounded-xl tracking-wider hover:bg-mystic-gold-light transition-colors"
            >
              ✦ Get Compatibility Reading
            </button>
          </div>

          <AIReading
            generator={readingGenerator}
            title={`${personAChart.birthData.name} & ${personBChart.birthData.name} — Synastry Reading`}
          />
        </div>
      )}
    </div>
  )
}

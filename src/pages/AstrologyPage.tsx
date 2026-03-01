import { useState } from 'react'
import type { ChartData, BirthData } from '../types/astrology'
import { calculateChart } from '../services/astrology'
import { interpretBirthChart } from '../services/claude'
import { BirthChartForm } from '../components/astrology/BirthChartForm'
import { ChartWheel } from '../components/astrology/ChartWheel'
import { PlanetTable } from '../components/astrology/PlanetTable'
import { AspectGrid } from '../components/astrology/AspectGrid'
import { SynastryView } from '../components/astrology/SynastryView'
import { AIReading } from '../components/shared/AIReading'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'

type Tab = 'chart' | 'planets' | 'aspects' | 'synastry'

const TABS: { id: Tab; label: string }[] = [
  { id: 'chart',    label: 'Wheel Chart' },
  { id: 'planets',  label: 'Planets'     },
  { id: 'aspects',  label: 'Aspects'     },
  { id: 'synastry', label: 'Synastry'    },
]

export function AstrologyPage() {
  const [chart, setChart]             = useState<ChartData | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [activeTab, setActiveTab]     = useState<Tab>('chart')
  const [readingGenerator, setReadingGenerator] = useState<AsyncGenerator<string> | null>(null)
  const [error, setError]             = useState<string | null>(null)

  async function handleFormSubmit(birthData: BirthData) {
    setIsCalculating(true)
    setError(null)
    setReadingGenerator(null)
    try {
      const chartData = await calculateChart(birthData)
      setChart(chartData)
      setActiveTab('chart')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate chart.')
    } finally {
      setIsCalculating(false)
    }
  }

  function handleGetReading() {
    if (!chart) return
    setReadingGenerator(interpretBirthChart(chart))
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="font-cinzel text-3xl text-mystic-gold font-bold tracking-widest">
          Natal Birth Chart
        </h2>
        <p className="font-garamond text-mystic-silver mt-2 italic text-lg">
          Discover the celestial blueprint of your soul
        </p>
      </div>

      {/* Form */}
      <div className="bg-mystic-indigo border border-mystic-gold/20 rounded-2xl p-6">
        <BirthChartForm onSubmit={handleFormSubmit} isLoading={isCalculating} />
      </div>

      {isCalculating && <LoadingSpinner message="Casting your natal chart..." />}

      {error && (
        <div className="p-4 bg-red-950 border border-red-700 rounded-xl text-red-300 font-garamond">
          {error}
        </div>
      )}

      {chart && (
        <>
          {/* Tab navigation */}
          <div className="flex gap-1 border-b border-mystic-gold/20 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`font-cinzel px-4 py-2.5 text-xs uppercase tracking-wider whitespace-nowrap
                  border-b-2 -mb-px transition-colors ${
                    activeTab === tab.id
                      ? 'border-mystic-gold text-mystic-gold'
                      : 'border-transparent text-mystic-silver hover:text-mystic-gold'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="bg-mystic-indigo/50 border border-mystic-gold/10 rounded-2xl p-6">
            {activeTab === 'chart' && (
              <div className="flex flex-col items-center gap-6">
                <ChartWheel chart={chart} size={480} />
                <button
                  type="button"
                  onClick={handleGetReading}
                  className="font-cinzel px-8 py-3 bg-mystic-gold text-mystic-navy
                             font-semibold rounded-xl tracking-wider hover:bg-mystic-gold-light transition-colors"
                >
                  ✦ Get AI Birth Chart Reading
                </button>
              </div>
            )}
            {activeTab === 'planets'  && <PlanetTable chart={chart} />}
            {activeTab === 'aspects'  && <AspectGrid chart={chart} />}
            {activeTab === 'synastry' && <SynastryView personAChart={chart} />}
          </div>

          <AIReading
            generator={readingGenerator}
            title={`${chart.birthData.name}'s Birth Chart Reading`}
          />
        </>
      )}
    </div>
  )
}

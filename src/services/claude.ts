import type { ChartData, SynastryData } from '../types/astrology'
import type { DrawnCard, SpreadType } from '../types/tarot'

const BACKEND = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000'

// ─── SSE streaming helper ─────────────────────────────────────────────────────

async function* streamFromBackend(path: string, body: unknown): AsyncGenerator<string> {
  const res = await fetch(`${BACKEND}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error((err as { detail?: string }).detail ?? `Request failed: ${res.status}`)
  }

  if (!res.body) throw new Error('No response body from backend')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6)
      if (data === '[DONE]') return
      try {
        yield JSON.parse(data) as string
      } catch {
        yield data
      }
    }
  }
}

// ─── Birth Chart Interpretation ───────────────────────────────────────────────

export function interpretBirthChart(chart: ChartData): AsyncGenerator<string> {
  return streamFromBackend('/api/interpret/chart', chart)
}

// ─── Tarot Reading Interpretation ─────────────────────────────────────────────

export function interpretTarotReading(
  cards: DrawnCard[],
  spread: SpreadType,
  question: string,
): AsyncGenerator<string> {
  return streamFromBackend('/api/interpret/tarot', { cards, spread, question })
}

// ─── Synastry Interpretation ──────────────────────────────────────────────────

export function interpretSynastry(synastry: SynastryData): AsyncGenerator<string> {
  return streamFromBackend('/api/interpret/synastry', synastry)
}

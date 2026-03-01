import { useState, useEffect, useRef } from 'react'

interface Props {
  generator: AsyncGenerator<string> | null
  title?: string
}

export function AIReading({ generator, title = 'Your Reading' }: Props) {
  const [text, setText]           = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const containerRef              = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!generator) return

    let cancelled = false
    setIsStreaming(true)
    setText('')
    setError(null)

    ;(async () => {
      try {
        for await (const chunk of generator) {
          if (cancelled) break
          setText(prev => prev + chunk)
          containerRef.current?.scrollTo({
            top: containerRef.current.scrollHeight,
            behavior: 'smooth',
          })
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
        }
      } finally {
        if (!cancelled) setIsStreaming(false)
      }
    })()

    return () => { cancelled = true }
  }, [generator])

  if (error) {
    return (
      <div className="p-4 border border-red-700 bg-red-950 rounded-xl text-red-300">
        <p className="font-cinzel text-sm font-semibold mb-2">Error</p>
        <p className="font-garamond">{error}</p>
      </div>
    )
  }

  if (!text && !isStreaming) return null

  return (
    <div className="bg-mystic-indigo border border-mystic-gold/30 rounded-xl p-6">
      <h3 className="font-cinzel text-mystic-gold text-lg font-semibold mb-4 tracking-wide">
        ✦ {title}
      </h3>
      <div
        ref={containerRef}
        className="font-garamond text-mystic-silver leading-relaxed text-base max-h-96 overflow-y-auto whitespace-pre-wrap"
      >
        {text}
        {isStreaming && (
          <span className="inline-block w-0.5 h-4 bg-mystic-gold animate-pulse ml-0.5 align-middle" />
        )}
      </div>
    </div>
  )
}

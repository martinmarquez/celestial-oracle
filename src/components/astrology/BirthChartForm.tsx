import { useState } from 'react'
import type { BirthData } from '../../types/astrology'
import { LocationAutocomplete, type LocationSelection } from './LocationAutocomplete'

// ─── Generic Input ────────────────────────────────────────────────────────────

interface InputFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  required?: boolean
  step?: string
  min?: string
  max?: string
  badge?: React.ReactNode
  onFocus?: () => void
}

function InputField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  step,
  min,
  max,
  badge,
  onFocus,
}: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <label className="font-cinzel text-mystic-gold/70 text-xs uppercase tracking-wider">
          {label}
        </label>
        {badge}
      </div>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        required={required}
        step={step}
        min={min}
        max={max}
        className="bg-mystic-deep-blue border border-mystic-gold/30 rounded-lg px-3 py-2
                   font-garamond text-mystic-silver placeholder:text-mystic-silver/40
                   focus:outline-none focus:border-mystic-gold transition-colors"
      />
    </div>
  )
}

// ─── Form ─────────────────────────────────────────────────────────────────────

interface Props {
  onSubmit: (data: BirthData) => void
  isLoading: boolean
  title?: string
  submitLabel?: string
}

export function BirthChartForm({
  onSubmit,
  isLoading,
  title = 'Enter Birth Data',
  submitLabel = 'Cast Chart',
}: Props) {
  const [formData, setFormData] = useState<BirthData>({
    name: '',
    date: '',
    time: '12:00',
    latitude: 0,
    longitude: 0,
    locationName: '',
  })

  const [autoFilled, setAutoFilled] = useState(false)

  const update = <K extends keyof BirthData>(key: K, value: BirthData[K]) =>
    setFormData(prev => ({ ...prev, [key]: value }))

  function handleLocationSelect(sel: LocationSelection) {
    setFormData(prev => ({
      ...prev,
      locationName: sel.name,
      latitude:     sel.lat,
      longitude:    sel.lng,
    }))
    setAutoFilled(true)
  }

  function handleLocationChange(text: string) {
    update('locationName', text)
    setAutoFilled(false)
  }

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {title && (
        <h3 className="font-cinzel text-mystic-gold text-lg tracking-wide">{title}</h3>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="Name"
          value={formData.name}
          onChange={v => update('name', v)}
          placeholder="Full name"
          required
        />

        {/* Location autocomplete — full width */}
        <div className="sm:col-span-2 flex flex-col gap-1">
          <LocationAutocomplete
            value={formData.locationName}
            onSelect={handleLocationSelect}
            onChange={handleLocationChange}
            required
          />
          {autoFilled && formData.latitude !== 0 && (
            <p className="text-[11px] font-garamond text-mystic-silver/40 pl-1">
              {formData.latitude.toFixed(4)}°, {formData.longitude.toFixed(4)}°
            </p>
          )}
        </div>

        <InputField
          label="Birth Date"
          type="date"
          value={formData.date}
          onChange={v => update('date', v)}
          required
        />

        <InputField
          label="Birth Time (UTC)"
          type="time"
          value={formData.time}
          onChange={v => update('time', v)}
          required
        />
      </div>

      <p className="text-xs text-mystic-silver/50 font-garamond italic">
        Birth time is interpreted as UTC. Convert local birth time using your timezone offset for accuracy.
      </p>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full font-cinzel py-3 bg-mystic-gold text-mystic-navy font-semibold
                   rounded-xl tracking-wider hover:bg-mystic-gold-light transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Calculating...' : submitLabel}
      </button>
    </form>
  )
}

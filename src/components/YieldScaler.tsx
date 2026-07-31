import { useState } from 'react'
import { cn } from '../utils/helpers'

interface YieldScalerProps {
  value: number
  onChange: (value: number) => void
}

const PRESETS = [0.5, 1, 2, 3, 5]

export function YieldScaler({ value, onChange }: YieldScalerProps) {
  const [custom, setCustom] = useState('')
  const isPreset = PRESETS.includes(value)

  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => {
            onChange(preset)
            setCustom('')
          }}
          className={cn(
            'h-9 rounded-full px-3 text-sm font-semibold transition-all',
            value === preset
              ? 'bg-rose-dark text-white shadow-sm'
              : 'border border-border bg-surface text-ink-light hover:border-rose-dark hover:text-rose-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream/80',
          )}
        >
          {preset === 0.5 ? '½' : `×${preset}`}
        </button>
      ))}
      <div className="flex items-center gap-1">
        <span className="text-sm text-muted">×</span>
        <input
          type="number"
          min={0.1}
          step={0.1}
          value={custom}
          placeholder={isPreset ? '自定义' : String(value)}
          onChange={(e) => {
            const val = Number(e.target.value)
            setCustom(e.target.value)
            if (val > 0) onChange(val)
          }}
          onBlur={() => {
            if (!custom) setCustom('')
          }}
          className="h-9 w-20 rounded-full border border-border bg-surface px-3 text-center text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
        />
      </div>
    </div>
  )
}

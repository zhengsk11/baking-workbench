import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../utils/helpers'
import { Dialog } from './Dialog'

interface TimerProps {
  open: boolean
  onClose: () => void
  defaultMinutes: number
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function Timer({ open, onClose, defaultMinutes }: TimerProps) {
  const [minutes, setMinutes] = useState(defaultMinutes || 18)
  const [seconds, setSeconds] = useState(0)
  const [remaining, setRemaining] = useState((defaultMinutes || 18) * 60)
  const [running, setRunning] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!open) return
    const mins = defaultMinutes || 18
    setMinutes(mins)
    setSeconds(0)
    setRemaining(mins * 60)
    setRunning(false)
  }, [open, defaultMinutes])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setRunning(false)
            if (soundEnabled) playBeep()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running, soundEnabled])

  useEffect(() => {
    setRemaining(minutes * 60 + seconds)
  }, [minutes, seconds])

  const playBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      audioCtxRef.current = ctx
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 880
      gain.gain.setValueAtTime(0.3, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch {
      // ignore
    }
  }

  const progress = minutes * 60 + seconds > 0 ? remaining / (minutes * 60 + seconds) : 0

  return (
    <Dialog open={open} onClose={onClose} title="烘焙计时器">
      <div className="flex flex-col items-center py-4">
        {/* Circle progress */}
        <div className="relative mb-6 flex h-48 w-48 items-center justify-center">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-cream-dark dark:text-chocolate"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${progress * 283} 283`}
              className="text-rose-dark transition-all duration-1000"
            />
          </svg>
          <div className="text-center">
            <div className="text-4xl font-bold tabular-nums text-ink dark:text-cream">
              {formatTime(remaining)}
            </div>
            <p className="mt-1 text-xs text-muted">{running ? '计时中' : '已暂停'}</p>
          </div>
        </div>

        {/* Inputs */}
        <div className="mb-6 flex items-center gap-2">
          <div className="flex flex-col items-center">
            <label className="mb-1 text-xs text-muted">分钟</label>
            <input
              type="number"
              min={0}
              value={minutes}
              disabled={running}
              onChange={(e) => setMinutes(Math.max(0, Number(e.target.value)))}
              className="h-12 w-20 rounded-xl border border-border bg-cream-dark text-center text-lg font-semibold text-ink focus:border-rose-dark focus:outline-none disabled:opacity-60 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
          <span className="mt-5 text-2xl text-muted">:</span>
          <div className="flex flex-col items-center">
            <label className="mb-1 text-xs text-muted">秒</label>
            <input
              type="number"
              min={0}
              max={59}
              value={seconds}
              disabled={running}
              onChange={(e) => setSeconds(Math.min(59, Math.max(0, Number(e.target.value))))}
              className="h-12 w-20 rounded-xl border border-border bg-cream-dark text-center text-lg font-semibold text-ink focus:border-rose-dark focus:outline-none disabled:opacity-60 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setRunning(!running)}
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition-all active:scale-95',
              running
                ? 'bg-cream-dark text-ink hover:bg-dough dark:bg-chocolate dark:text-cream'
                : 'bg-rose-dark text-white hover:bg-rose-dark/90',
            )}
            aria-label={running ? '暂停' : '开始'}
          >
            {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
          <button
            onClick={() => {
              setRunning(false)
              setRemaining(minutes * 60 + seconds)
            }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted shadow-sm transition-colors hover:bg-cream-dark hover:text-ink dark:bg-surface-elevated dark:hover:bg-chocolate dark:hover:text-cream"
            aria-label="重置"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
              soundEnabled
                ? 'bg-rose-soft text-rose-dark'
                : 'bg-cream-dark text-muted dark:bg-chocolate',
            )}
            aria-label={soundEnabled ? '关闭声音' : '开启声音'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </Dialog>
  )
}

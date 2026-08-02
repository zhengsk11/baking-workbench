import { AlarmClock, Pause, Play, Plus, RotateCcw, Trash2, Plus as PlusIcon } from 'lucide-react'
import { useState } from 'react'
import type { TimerItem } from '../types'
import { cn, formatTimerTime } from '../utils/helpers'
import { Dialog } from './Dialog'

interface TimerPanelProps {
  open: boolean
  onClose: () => void
  timers: TimerItem[]
  onAdd: (label: string, minutes: number) => void
  onRemove: (id: string) => void
  onToggle: (id: string) => void
  onReset: (id: string) => void
  onAddTime: (id: string, seconds: number) => void
  defaultLabel?: string
  defaultMinutes?: number
}

const PRESETS = [5, 10, 15, 20, 30, 40, 60]

export function TimerPanel({
  open,
  onClose,
  timers,
  onAdd,
  onRemove,
  onToggle,
  onReset,
  onAddTime,
  defaultLabel = '',
  defaultMinutes = 0,
}: TimerPanelProps) {
  const [label, setLabel] = useState('')
  const [minutes, setMinutes] = useState(18)

  // 打开时如果有默认值就填入
  useState(() => {
    if (defaultLabel) setLabel(defaultLabel)
    if (defaultMinutes > 0) setMinutes(defaultMinutes)
  })

  const handleAdd = () => {
    onAdd(label || defaultLabel || '计时器', minutes)
    setLabel('')
    setMinutes(18)
  }

  return (
    <Dialog open={open} onClose={onClose} title="⏰ 烘焙计时器">
      <div className="space-y-4">
        {/* 新建计时器 */}
        <div className="rounded-2xl border border-border bg-cream-dark/50 p-4 dark:border-chocolate dark:bg-chocolate/30">
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={label || defaultLabel}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="标签（如：烤蛋糕）"
              className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
            />
            <input
              type="number"
              min={1}
              value={minutes || defaultMinutes || ''}
              onChange={(e) => setMinutes(Math.max(1, Number(e.target.value)))}
              placeholder="分钟"
              className="h-10 w-20 rounded-xl border border-border bg-surface px-3 text-center text-sm font-semibold text-ink focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
            />
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {PRESETS.map((m) => (
              <button
                key={m}
                onClick={() => setMinutes(m)}
                className={cn(
                  'rounded-lg px-3 py-1 text-xs font-medium transition-colors',
                  minutes === m
                    ? 'bg-rose-dark text-white'
                    : 'bg-surface text-ink-light hover:bg-rose-soft hover:text-rose-dark dark:bg-surface-elevated dark:text-cream/70',
                )}
              >
                {m}分
              </button>
            ))}
          </div>
          <button
            onClick={handleAdd}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-dark py-2.5 text-sm font-semibold text-white transition-all hover:bg-rose-dark/90 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            添加计时器
          </button>
        </div>

        {/* 运行中的计时器列表 */}
        {timers.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted">
              计时器列表（{timers.length}个，关闭面板后后台继续运行）
            </p>
            {timers.map((timer) => {
              const progress = timer.totalSeconds > 0 ? timer.remainingSeconds / timer.totalSeconds : 0
              return (
                <div
                  key={timer.id}
                  className={cn(
                    'rounded-2xl border p-4 transition-colors',
                    timer.isCompleted
                      ? 'border-rose-dark bg-rose-soft/30 dark:border-rose dark:bg-rose-950/20'
                      : 'border-border bg-surface dark:border-chocolate dark:bg-surface-elevated',
                  )}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlarmClock className={cn('h-4 w-4', timer.isCompleted ? 'text-rose-dark' : 'text-muted')} />
                      <span className="text-sm font-semibold text-ink dark:text-cream">{timer.label}</span>
                      {timer.isCompleted && (
                        <span className="rounded-full bg-rose-dark px-2 py-0.5 text-xs font-bold text-white">
                          时间到！
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => onRemove(timer.id)}
                      className="rounded-lg p-1 text-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                      aria-label="删除计时器"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* 进度条 */}
                  <div className="mb-3 h-2 overflow-hidden rounded-full bg-cream-dark dark:bg-chocolate">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-1000',
                        timer.isCompleted ? 'bg-rose-dark' : 'bg-rose-dark',
                      )}
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>

                  <div className="mb-3 text-center">
                    <span className={cn(
                      'text-3xl font-bold tabular-nums',
                      timer.isCompleted ? 'text-rose-dark' : 'text-ink dark:text-cream',
                    )}>
                      {formatTimerTime(timer.remainingSeconds)}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onToggle(timer.id)}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-all active:scale-95',
                        timer.isRunning
                          ? 'bg-cream-dark text-ink hover:bg-dough dark:bg-chocolate dark:text-cream'
                          : 'bg-rose-dark text-white hover:bg-rose-dark/90',
                      )}
                      aria-label={timer.isRunning ? '暂停' : '开始'}
                    >
                      {timer.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => onReset(timer.id)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-muted shadow-sm transition-colors hover:bg-cream-dark hover:text-ink dark:bg-surface-elevated dark:hover:bg-chocolate dark:hover:text-cream"
                      aria-label="重置"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onAddTime(timer.id, 60)}
                      className="flex h-10 items-center gap-1 rounded-full bg-cream-dark px-3 text-xs font-semibold text-ink-light transition-colors hover:bg-dough dark:bg-chocolate dark:text-cream/70"
                      aria-label="加1分钟"
                    >
                      <PlusIcon className="h-3 w-3" />
                      1分
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="py-8 text-center">
            <AlarmClock className="mx-auto mb-3 h-12 w-12 text-muted opacity-40" />
            <p className="text-sm text-muted">还没有计时器，添加一个开始计时吧</p>
            <p className="mt-1 text-xs text-muted">支持多个计时器同时运行，关闭面板后后台继续</p>
          </div>
        )}
      </div>
    </Dialog>
  )
}

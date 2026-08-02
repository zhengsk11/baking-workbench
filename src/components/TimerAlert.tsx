import { AlarmClock } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { TimerItem } from '../types'

interface TimerAlertProps {
  timer: TimerItem | null
  onClose: () => void
}

export function TimerAlert({ timer, onClose }: TimerAlertProps) {
  const audioCtxRef = useRef<AudioContext | null>(null)

  // 播放循环提醒音
  useEffect(() => {
    if (!timer) return

    let beepCount = 0
    const maxBeeps = 6

    const playBeep = () => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx()
        }
        const ctx = audioCtxRef.current
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.3, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
        osc.start()
        osc.stop(ctx.currentTime + 0.3)
      } catch {
        // ignore
      }
    }

    playBeep()
    const interval = setInterval(() => {
      beepCount++
      if (beepCount >= maxBeeps) {
        clearInterval(interval)
        return
      }
      playBeep()
    }, 1000)

    // 页面可见时尝试震动
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200])
    }

    return () => clearInterval(interval)
  }, [timer])

  return (
    <AnimatePresence>
      {timer && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-surface p-8 text-center shadow-2xl dark:bg-surface-elevated"
          >
            <div className="mx-auto mb-4 flex h-20 w-20 animate-bounce items-center justify-center rounded-full bg-rose-soft">
              <AlarmClock className="h-10 w-10 text-rose-dark" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-rose-dark">⏰ 时间到！</h2>
            <p className="mb-1 text-lg font-semibold text-ink dark:text-cream">{timer.label}</p>
            <p className="mb-6 text-sm text-muted">
              设定时长 {Math.round(timer.totalSeconds / 60)} 分钟已完成
            </p>
            <button
              onClick={onClose}
              className="w-full rounded-xl bg-rose-dark py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-dark/90 active:scale-95"
            >
              知道了
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

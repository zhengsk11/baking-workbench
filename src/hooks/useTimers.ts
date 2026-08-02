import { useCallback, useEffect, useRef, useState } from 'react'
import type { TimerItem } from '../types'
import { generateId } from '../utils/helpers'

const STORAGE_KEY = 'baking-workbench-timers'

function loadTimers(): TimerItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as TimerItem[]
      return parsed.map((t) => {
        // 恢复时，如果还在运行但剩余时间为0，标记完成
        if (t.isRunning && t.remainingSeconds <= 0) {
          return { ...t, isRunning: false, isCompleted: true }
        }
        return t
      })
    }
  } catch {
    // ignore
  }
  return []
}

export function useTimers() {
  const [timers, setTimers] = useState<TimerItem[]>(loadTimers)
  const [completedTimer, setCompletedTimer] = useState<TimerItem | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // 持久化
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(timers))
    } catch {
      // ignore
    }
  }, [timers])

  // 每秒更新运行中的计时器
  useEffect(() => {
    const hasRunning = timers.some((t) => t.isRunning)
    if (hasRunning && !intervalRef.current) {
      intervalRef.current = setInterval(() => {
        setTimers((prev) =>
          prev.map((t) => {
            if (!t.isRunning) return t
            const newRemaining = t.remainingSeconds - 1
            if (newRemaining <= 0) {
              // 计时器到期
              const completed = { ...t, remainingSeconds: 0, isRunning: false, isCompleted: true, completedAt: Date.now() }
              setCompletedTimer(completed)
              // 发送通知
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('⏰ 烘焙计时器', {
                  body: `${t.label} 时间到！`,
                  icon: './icons/icon-192.png',
                })
              }
              return completed
            }
            return { ...t, remainingSeconds: newRemaining }
          }),
        )
      }, 1000)
    } else if (!hasRunning && intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [timers])

  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }, [])

  const addTimer = useCallback((label: string, minutes: number) => {
    const totalSeconds = Math.max(1, Math.round(minutes * 60))
    const newTimer: TimerItem = {
      id: generateId(),
      label: label || '计时器',
      totalSeconds,
      remainingSeconds: totalSeconds,
      isRunning: true,
      isCompleted: false,
    }
    setTimers((prev) => [...prev, newTimer])
    requestNotificationPermission()
  }, [requestNotificationPermission])

  const removeTimer = useCallback((id: string) => {
    setTimers((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toggleTimer = useCallback((id: string) => {
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        if (t.isCompleted) {
          // 已完成的重新开始
          return { ...t, isRunning: true, isCompleted: false, remainingSeconds: t.totalSeconds }
        }
        return { ...t, isRunning: !t.isRunning }
      }),
    )
  }, [])

  const resetTimer = useCallback((id: string) => {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, remainingSeconds: t.totalSeconds, isRunning: false, isCompleted: false }
          : t,
      ),
    )
  }, [])

  const addTime = useCallback((id: string, seconds: number) => {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, remainingSeconds: Math.max(0, t.remainingSeconds + seconds), totalSeconds: t.totalSeconds + seconds }
          : t,
      ),
    )
  }, [])

  const clearCompletedTimer = useCallback(() => {
    setCompletedTimer(null)
  }, [])

  const runningTimers = timers.filter((t) => t.isRunning)
  const nextTimer = runningTimers.length > 0
    ? runningTimers.reduce((min, t) => (t.remainingSeconds < min.remainingSeconds ? t : min))
    : null

  return {
    timers,
    completedTimer,
    clearCompletedTimer,
    addTimer,
    removeTimer,
    toggleTimer,
    resetTimer,
    addTime,
    runningCount: runningTimers.length,
    nextTimer,
  }
}

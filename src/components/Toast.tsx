import { motion, AnimatePresence } from 'framer-motion'
import { Undo2, X } from 'lucide-react'

interface ToastProps {
  message: string
  visible: boolean
  onUndo?: () => void
  onClose: () => void
}

export function Toast({ message, visible, onUndo, onClose }: ToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
          className="fixed bottom-4 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-cream shadow-2xl dark:bg-cream dark:text-ink"
        >
          <span>{message}</span>
          {onUndo && (
            <button
              onClick={() => {
                onUndo()
                onClose()
              }}
              className="flex items-center gap-1 rounded-lg bg-rose-dark px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-rose-dark/90"
            >
              <Undo2 className="h-3.5 w-3.5" />
              撤销
            </button>
          )}
          <button
            onClick={onClose}
            className="ml-1 text-cream/60 hover:text-cream dark:text-ink/60 dark:hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

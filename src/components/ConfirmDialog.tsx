import { AlertTriangle } from 'lucide-react'
import { Dialog } from './Dialog'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel} title={title}>
      <div className="flex flex-col items-center py-2 text-center">
        <div
          className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
            variant === 'danger'
              ? 'bg-red-50 text-red-500 dark:bg-red-950/30'
              : 'bg-yellow-50 text-yellow-600 dark:bg-yellow-950/30'
          }`}
        >
          <AlertTriangle className="h-7 w-7" />
        </div>
        <p className="mb-6 text-sm leading-relaxed text-ink-light dark:text-cream/80">
          {message}
        </p>
        <div className="flex w-full gap-3">
          <button
            onClick={onCancel}
            className="h-11 flex-1 rounded-xl border border-border bg-surface text-sm font-semibold text-ink transition-colors hover:bg-cream-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`h-11 flex-1 rounded-xl text-sm font-semibold text-white shadow-sm transition-all active:scale-95 ${
              variant === 'danger'
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-rose-dark hover:bg-rose-dark/90'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Dialog>
  )
}

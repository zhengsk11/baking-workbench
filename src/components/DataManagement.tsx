import { Download, Upload, AlertTriangle } from 'lucide-react'
import { useRef, useState } from 'react'
import { Dialog } from './Dialog'

interface DataManagementProps {
  open: boolean
  onClose: () => void
  onExport: () => void
  onImport: (jsonText: string, mode: 'merge' | 'replace') => { success: boolean; count: number; error?: string }
  recipeCount: number
}

export function DataManagement({ open, onClose, onExport, onImport, recipeCount }: DataManagementProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleExport = () => {
    onExport()
    setMessage({ type: 'success', text: `已导出 ${recipeCount} 个配方` })
    setTimeout(() => setMessage(null), 3000)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      // 默认用合并模式导入
      const result = onImport(text, 'merge')
      if (result.success) {
        setMessage({ type: 'success', text: `成功导入 ${result.count} 个配方（合并模式）` })
      } else {
        setMessage({ type: 'error', text: result.error || '导入失败' })
      }
      setTimeout(() => setMessage(null), 4000)
    }
    reader.readAsText(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <Dialog open={open} onClose={onClose} title="💾 数据管理">
      <div className="space-y-4">
        <div className="rounded-xl bg-cream-dark p-4 text-sm dark:bg-chocolate">
          <p className="mb-1 font-semibold text-ink dark:text-cream">当前数据</p>
          <p className="text-ink-light dark:text-cream/80">{recipeCount} 个配方存储在本地浏览器中</p>
        </div>

        {/* 导出 */}
        <div className="rounded-2xl border border-border p-4 dark:border-chocolate">
          <div className="mb-2 flex items-center gap-2">
            <Download className="h-5 w-5 text-rose-dark" />
            <h3 className="font-semibold text-ink dark:text-cream">导出备份</h3>
          </div>
          <p className="mb-3 text-sm text-ink-light dark:text-cream/80">
            将所有配方导出为 JSON 文件，可用于备份或迁移到其他设备
          </p>
          <button
            onClick={handleExport}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-dark py-2.5 text-sm font-semibold text-white transition-all hover:bg-rose-dark/90 active:scale-95"
          >
            <Download className="h-4 w-4" />
            导出全部配方
          </button>
        </div>

        {/* 导入 */}
        <div className="rounded-2xl border border-border p-4 dark:border-chocolate">
          <div className="mb-2 flex items-center gap-2">
            <Upload className="h-5 w-5 text-rose-dark" />
            <h3 className="font-semibold text-ink dark:text-cream">导入配方</h3>
          </div>
          <p className="mb-3 text-sm text-ink-light dark:text-cream/80">
            从 JSON 备份文件导入配方（合并到现有数据，不覆盖）
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-cream-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
          >
            <Upload className="h-4 w-4" />
            选择 JSON 文件
          </button>
        </div>

        {/* 提示 */}
        <div className="flex items-start gap-2 rounded-xl bg-yellow-50 p-3 text-xs text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">温馨提示</p>
            <p className="mt-0.5">清除浏览器缓存会导致数据丢失，建议定期导出备份。换设备使用时可用导入功能恢复。</p>
          </div>
        </div>

        {/* 操作结果消息 */}
        {message && (
          <div
            className={`rounded-xl p-3 text-center text-sm font-medium ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-300'
                : 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-300'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="h-10 rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:bg-cream-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
          >
            关闭
          </button>
        </div>
      </div>
    </Dialog>
  )
}

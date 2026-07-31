import { Check, Copy, ShoppingBasket } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Recipe } from '../types'
import { aggregateShoppingList, cn } from '../utils/helpers'
import { Dialog } from './Dialog'

interface ShoppingListProps {
  open: boolean
  onClose: () => void
  recipes: Recipe[]
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onSelectAll: (ids: string[]) => void
  onClear: () => void
}

export function ShoppingList({
  open,
  onClose,
  recipes,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onClear,
}: ShoppingListProps) {
  const [copied, setCopied] = useState(false)

  const selectedRecipes = useMemo(
    () => recipes.filter((r) => selectedIds.has(r.id)),
    [recipes, selectedIds],
  )

  const shoppingItems = useMemo(
    () => aggregateShoppingList(selectedRecipes),
    [selectedRecipes],
  )

  const text = useMemo(() => {
    const lines = ['采购清单', '']
    for (const item of shoppingItems) {
      const amounts = item.amounts.map((a) => `${a.amount}（${a.recipeName}）`).join(' + ')
      lines.push(`- ${item.name}: ${amounts}`)
    }
    return lines.join('\n')
  }, [shoppingItems])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="采购清单">
      <div className="space-y-5">
        {/* Recipe selector */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink dark:text-cream">已选配方</h3>
            <div className="flex gap-2">
              <button
                onClick={() => onSelectAll(recipes.map((r) => r.id))}
                className="text-xs font-medium text-rose-dark hover:underline"
              >
                全选
              </button>
              <button
                onClick={onClear}
                className="text-xs font-medium text-muted hover:text-ink dark:hover:text-cream"
              >
                清空
              </button>
            </div>
          </div>
          <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-xl border border-border bg-cream-dark p-3 dark:border-chocolate dark:bg-chocolate">
            {recipes.length === 0 ? (
              <p className="text-sm text-muted">暂无配方</p>
            ) : (
              recipes.map((recipe) => {
                const selected = selectedIds.has(recipe.id)
                return (
                  <button
                    key={recipe.id}
                    onClick={() => onToggleSelect(recipe.id)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
                      selected
                        ? 'bg-rose-dark text-white'
                        : 'bg-surface text-ink-light dark:bg-surface-elevated dark:text-cream/80',
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {recipe.name}
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Aggregated list */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ink dark:text-cream">已合并原料</h3>
          {shoppingItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream-dark py-10 dark:border-chocolate dark:bg-chocolate">
              <ShoppingBasket className="mb-2 h-8 w-8 text-muted" />
              <p className="text-sm text-ink-light dark:text-cream/80">先勾选配方，自动生成清单</p>
            </div>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-border bg-cream-dark p-3 dark:border-chocolate dark:bg-chocolate">
              {shoppingItems.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg bg-surface p-3 dark:bg-surface-elevated"
                >
                  <p className="font-semibold text-ink dark:text-cream">{item.name}</p>
                  <p className="text-sm text-ink-light dark:text-cream/80">
                    {item.amounts.map((a) => `${a.amount}`).join(' + ')}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    来自：{item.amounts.map((a) => a.recipeName).join('、')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="h-10 rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-cream-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
          >
            关闭
          </button>
          <button
            onClick={handleCopy}
            disabled={shoppingItems.length === 0}
            className="flex h-10 items-center gap-2 rounded-xl bg-rose-dark px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-dark/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? '已复制' : '复制清单'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}

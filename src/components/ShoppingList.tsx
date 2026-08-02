import { Check, CheckCircle, Copy, Share2, ShoppingBasket } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Recipe, ShoppingItem } from '../types'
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

const CHECKED_KEY = 'baking-workbench-shopping-checked'

function loadChecked(): Set<string> {
  try {
    const saved = localStorage.getItem(CHECKED_KEY)
    if (saved) return new Set(JSON.parse(saved))
  } catch {
    // ignore
  }
  return new Set()
}

function saveChecked(set: Set<string>) {
  try {
    localStorage.setItem(CHECKED_KEY, JSON.stringify([...set]))
  } catch {
    // ignore
  }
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
  const [checked, setChecked] = useState<Set<string>>(loadChecked)

  useEffect(() => {
    saveChecked(checked)
  }, [checked])

  const selectedRecipes = useMemo(
    () => recipes.filter((r) => selectedIds.has(r.id)),
    [recipes, selectedIds],
  )

  const shoppingItems = useMemo(
    () => aggregateShoppingList(selectedRecipes),
    [selectedRecipes],
  )

  // 清理已不存在的勾选项
  useEffect(() => {
    const validNames = new Set(shoppingItems.map((i) => i.name))
    setChecked((prev) => {
      const next = new Set([...prev].filter((n) => validNames.has(n)))
      return next.size === prev.size ? prev : next
    })
  }, [shoppingItems])

  const toggleChecked = (name: string) => {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const text = useMemo(() => {
    const lines = ['🛒 烘焙采购清单', '']
    for (const item of shoppingItems) {
      const isChecked = checked.has(item.name)
      const mark = isChecked ? '✓' : '☐'
      const amount = item.mergedAmount || item.amounts.map((a) => a.amount).join('、')
      lines.push(`${mark} ${item.name}: ${amount}`)
    }
    lines.push('')
    lines.push(`共 ${shoppingItems.length} 项，已购买 ${checked.size} 项`)
    return lines.join('\n')
  }, [shoppingItems, checked])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '烘焙采购清单',
          text,
        })
      } catch {
        // 用户取消分享，忽略
      }
    } else {
      handleCopy()
    }
  }

  const checkedCount = shoppingItems.filter((i) => checked.has(i.name)).length
  const allChecked = shoppingItems.length > 0 && checkedCount === shoppingItems.length

  const toggleAll = () => {
    if (allChecked) {
      // 取消全部
      setChecked((prev) => {
        const next = new Set(prev)
        shoppingItems.forEach((i) => next.delete(i.name))
        return next
      })
    } else {
      // 全部勾选
      setChecked((prev) => {
        const next = new Set(prev)
        shoppingItems.forEach((i) => next.add(i.name))
        return next
      })
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="🛒 采购清单">
      <div className="space-y-4">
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
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink dark:text-cream">
              合并原料
              {shoppingItems.length > 0 && (
                <span className="ml-2 text-xs font-normal text-muted">
                  {checkedCount}/{shoppingItems.length} 已购买
                </span>
              )}
            </h3>
            {shoppingItems.length > 0 && (
              <button
                onClick={toggleAll}
                className="text-xs font-medium text-rose-dark hover:underline"
              >
                {allChecked ? '取消全选' : '全部勾选'}
              </button>
            )}
          </div>

          {shoppingItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream-dark py-10 dark:border-chocolate dark:bg-chocolate">
              <ShoppingBasket className="mb-2 h-8 w-8 text-muted" />
              <p className="text-sm text-ink-light dark:text-cream/80">先勾选配方，自动生成清单</p>
              <p className="mt-1 text-xs text-muted">相同原料会自动合并数量</p>
            </div>
          ) : (
            <div className="max-h-64 space-y-1.5 overflow-y-auto">
              {shoppingItems.map((item: ShoppingItem) => {
                const isChecked = checked.has(item.name)
                const isMerged = item.amounts.length > 1
                return (
                  <button
                    key={item.name}
                    onClick={() => toggleChecked(item.name)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors',
                      isChecked
                        ? 'border-rose-dark/20 bg-rose-soft/20 dark:border-rose/20 dark:bg-rose-950/10'
                        : 'border-border bg-surface hover:border-rose-dark/30 dark:border-chocolate dark:bg-surface-elevated',
                    )}
                  >
                    <CheckCircle
                      className={cn(
                        'h-5 w-5 shrink-0 transition-colors',
                        isChecked ? 'fill-rose-dark text-white' : 'text-muted',
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={cn(
                        'font-semibold text-ink dark:text-cream',
                        isChecked && 'text-muted line-through',
                      )}>
                        {item.name}
                      </p>
                      <p className={cn(
                        'text-sm text-ink-light dark:text-cream/80',
                        isChecked && 'text-muted line-through',
                      )}>
                        {item.mergedAmount || item.amounts.map((a) => a.amount).join('、')}
                      </p>
                      {isMerged && (
                        <p className="mt-0.5 text-xs text-muted">
                          来自 {item.amounts.length} 个配方
                        </p>
                      )}
                    </div>
                    {isMerged && !isChecked && (
                      <span className="shrink-0 rounded-full bg-rose-soft px-2 py-0.5 text-xs font-semibold text-rose-dark">
                        已合并
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="h-10 rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-cream-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
          >
            关闭
          </button>
          <button
            onClick={handleCopy}
            disabled={shoppingItems.length === 0}
            className="flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-cream-dark disabled:cursor-not-allowed disabled:opacity-50 dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
          >
            {copied ? <Check className="h-4 w-4 text-rose-dark" /> : <Copy className="h-4 w-4" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            onClick={handleShare}
            disabled={shoppingItems.length === 0}
            className="flex h-10 items-center gap-2 rounded-xl bg-rose-dark px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-dark/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Share2 className="h-4 w-4" />
            分享
          </button>
        </div>
      </div>
    </Dialog>
  )
}

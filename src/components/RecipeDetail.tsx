import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Copy,
  Edit2,
  Flame,
  Heart,
  Lightbulb,
  Trash2,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Recipe } from '../types'
import {
  calculateScaledCost,
  cn,
  scaleIngredient,
} from '../utils/helpers'
import { StarRating } from './StarRating'
import { YieldScaler } from './YieldScaler'

interface RecipeDetailProps {
  recipe: Recipe
  onBack: () => void
  onEdit: () => void
  onClone: () => void
  onDelete: () => void
  onToggleFavorite: () => void
  onOpenTimer: () => void
}

export function RecipeDetail({
  recipe,
  onBack,
  onEdit,
  onClone,
  onDelete,
  onToggleFavorite,
  onOpenTimer,
}: RecipeDetailProps) {
  const [scale, setScale] = useState(1)

  // 步骤完成状态（按配方 ID 持久化到 localStorage）
  const stepCheckKey = `baking-workbench-steps-${recipe.id}`
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(stepCheckKey)
      if (saved) return new Set(JSON.parse(saved))
    } catch {
      // ignore
    }
    return new Set()
  })

  // 配方切换时重新加载步骤状态
  useEffect(() => {
    try {
      const saved = localStorage.getItem(stepCheckKey)
      setCompletedSteps(saved ? new Set(JSON.parse(saved)) : new Set())
    } catch {
      setCompletedSteps(new Set())
    }
  }, [stepCheckKey])

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      try {
        localStorage.setItem(stepCheckKey, JSON.stringify([...next]))
      } catch {
        // ignore
      }
      return next
    })
  }

  const stepProgress = recipe.steps.length > 0
    ? Math.round((completedSteps.size / recipe.steps.length) * 100)
    : 0

  const scaledIngredients = useMemo(
    () => recipe.ingredients.map((i) => scaleIngredient(i, scale)),
    [recipe.ingredients, scale],
  )

  const totalCost = useMemo(() => calculateScaledCost(recipe, scale), [recipe, scale])
  const unitCost = useMemo(() => {
    const units = recipe.yieldAmount * scale
    return units > 0 ? Math.round((totalCost / units) * 100) / 100 : 0
  }, [totalCost, recipe.yieldAmount, scale])

  return (
    <div className="mx-auto max-w-3xl">
      {/* Mobile back */}
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-ink-light shadow-sm transition-colors hover:bg-cream-dark dark:bg-surface-elevated dark:text-cream/80 dark:hover:bg-chocolate lg:hidden"
      >
        <ArrowLeft className="h-4 w-4" />
        返回列表
      </button>

      {/* Header */}
      <div className="mb-6 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm dark:border-chocolate dark:bg-surface-elevated">
        {/* 成品图 */}
        {recipe.imageData && (
          <div className="h-48 w-full overflow-hidden sm:h-64">
            <img src={recipe.imageData} alt={recipe.name} className="h-full w-full object-cover" />
          </div>
        )}
        <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-rose-soft px-2 py-0.5 text-xs font-semibold text-rose-dark">
                {recipe.category}
              </span>
              <StarRating value={recipe.difficulty} size={14} />
            </div>
            <h2 className="text-2xl font-bold text-ink dark:text-cream">{recipe.name}</h2>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleFavorite}
              className={cn(
                'rounded-xl p-2 transition-colors',
                recipe.isFavorite
                  ? 'bg-rose-soft text-rose-dark'
                  : 'text-muted hover:bg-cream-dark dark:hover:bg-chocolate',
              )}
              aria-label={recipe.isFavorite ? '取消收藏' : '收藏'}
            >
              <Heart className={cn('h-5 w-5', recipe.isFavorite && 'fill-rose-dark')} />
            </button>
            <button
              onClick={onClone}
              className="rounded-xl p-2 text-muted transition-colors hover:bg-cream-dark hover:text-ink dark:hover:bg-chocolate dark:hover:text-cream"
              aria-label="复制配方"
              title="复制配方"
            >
              <Copy className="h-5 w-5" />
            </button>
            <button
              onClick={onEdit}
              className="rounded-xl p-2 text-muted transition-colors hover:bg-cream-dark hover:text-ink dark:hover:bg-chocolate dark:hover:text-cream"
              aria-label="编辑"
            >
              <Edit2 className="h-5 w-5" />
            </button>
            <button
              onClick={() => {
                if (confirm(`确定删除「${recipe.name}」吗？`)) onDelete()
              }}
              className="rounded-xl p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
              aria-label="删除"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          {recipe.temperature && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-3 py-1.5 text-sm font-medium text-caramel-dark dark:bg-orange-950/30 dark:text-caramel">
              <Flame className="h-4 w-4" />
              {recipe.temperature}
            </span>
          )}
          {recipe.time && (
            <button
              onClick={onOpenTimer}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:hover:bg-blue-900/30"
            >
              <Clock className="h-4 w-4" />
              {recipe.time}
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-cream-dark px-3 py-1.5 text-sm font-medium text-ink-light dark:bg-chocolate dark:text-cream/80">
            <Users className="h-4 w-4" />
            {Math.round(recipe.yieldAmount * scale * 10) / 10} {recipe.yieldUnit}
          </span>
        </div>

        {recipe.notes && (
          <div className="flex items-start gap-2 rounded-xl bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-200">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
            {recipe.notes}
          </div>
        )}
        </div>
      </div>

      {/* Scaling */}
      <div className="mb-6 rounded-2xl border border-border bg-surface p-4 dark:border-chocolate dark:bg-surface-elevated">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-ink dark:text-cream">份量换算</h3>
          <YieldScaler value={scale} onChange={setScale} />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-cream-dark p-3 dark:bg-chocolate">
          <div>
            <p className="text-xs text-muted">当前总成本</p>
            <p className="text-xl font-bold text-ink dark:text-cream">¥{totalCost.toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">单品约</p>
            <p className="text-lg font-semibold text-ink-light dark:text-cream/80">
              ¥{unitCost.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Ingredients */}
      <div className="mb-6 rounded-3xl border border-border bg-surface p-6 shadow-sm dark:border-chocolate dark:bg-surface-elevated">
        <h3 className="mb-4 text-lg font-bold text-ink dark:text-cream">配料</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {scaledIngredients.map((ing) => (
            <div
              key={ing.id}
              className="rounded-xl bg-cream-dark p-3 transition-colors hover:bg-dough dark:bg-chocolate dark:hover:bg-chocolate/80"
            >
              <p className="text-sm font-semibold text-ink dark:text-cream">{ing.name}</p>
              <p className="text-xs text-ink-light dark:text-cream/80">{ing.amount}</p>
              {ing.cost > 0 && (
                <p className="mt-1 text-xs font-medium text-rose-dark">¥{ing.cost.toFixed(2)}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm dark:border-chocolate dark:bg-surface-elevated">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-ink dark:text-cream">步骤</h3>
          {recipe.steps.length > 0 && (
            <span className="text-sm font-medium text-muted">
              {completedSteps.size}/{recipe.steps.length} 已完成
            </span>
          )}
        </div>

        {/* 进度条 */}
        {recipe.steps.length > 0 && (
          <div className="mb-5 h-2 overflow-hidden rounded-full bg-cream-dark dark:bg-chocolate">
            <div
              className="h-full rounded-full bg-rose-dark transition-all duration-300"
              style={{ width: `${stepProgress}%` }}
            />
          </div>
        )}

        <ol className="space-y-3">
          {recipe.steps.map((step, index) => {
            const isDone = completedSteps.has(index)
            return (
              <li key={index} className="flex gap-3">
                <button
                  onClick={() => toggleStep(index)}
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all',
                    isDone
                      ? 'bg-rose-dark text-white'
                      : 'bg-cream-dark text-ink-light hover:bg-rose-soft hover:text-rose-dark dark:bg-chocolate dark:text-cream/70',
                  )}
                  aria-label={isDone ? '标记为未完成' : '标记为已完成'}
                >
                  {isDone ? <CheckCircle className="h-5 w-5" /> : index + 1}
                </button>
                <p className={cn(
                  'pt-1 text-sm leading-relaxed transition-colors',
                  isDone
                    ? 'text-muted line-through'
                    : 'text-ink dark:text-cream/90',
                )}>
                  {step}
                </p>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

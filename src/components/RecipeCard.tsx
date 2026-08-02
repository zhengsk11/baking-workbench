import {
  Clock,
  Copy,
  Edit2,
  Flame,
  Heart,
  Trash2,
  Users,
} from 'lucide-react'
import type { Recipe } from '../types'
import { CATEGORY_EMOJI } from '../types'
import { calculateRecipeCost, calculateUnitCost, cn } from '../utils/helpers'
import { StarRating } from './StarRating'

interface RecipeCardProps {
  recipe: Recipe
  selected: boolean
  selectedForShopping: boolean
  onSelect: (id: string) => void
  onToggleShopping: (id: string) => void
  onEdit: (recipe: Recipe) => void
  onClone: (recipe: Recipe) => void
  onDelete: (recipe: Recipe) => void
  onToggleFavorite: (id: string) => void
}

export function RecipeCard({
  recipe,
  selected,
  selectedForShopping,
  onSelect,
  onToggleShopping,
  onEdit,
  onClone,
  onDelete,
  onToggleFavorite,
}: RecipeCardProps) {
  const totalCost = calculateRecipeCost(recipe)
  const unitCost = calculateUnitCost(recipe)

  return (
    <div
      onClick={() => onSelect(recipe.id)}
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-2xl border bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-surface-elevated',
        selected
          ? 'border-rose-dark ring-2 ring-rose-dark/20'
          : 'border-border hover:border-rose-dark/40 dark:border-chocolate',
      )}
    >
      {/* 成品图 */}
      {recipe.imageData ? (
        <div className="h-32 w-full overflow-hidden sm:h-40">
          <img
            src={recipe.imageData}
            alt={recipe.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex h-20 items-center justify-center bg-gradient-to-br from-cream-dark to-dough text-5xl dark:from-chocolate dark:to-chocolate/50">
          {CATEGORY_EMOJI[recipe.category] || '🍰'}
        </div>
      )}

      <div className="p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink dark:text-cream">{recipe.name}</h3>
          <div className="mt-1 flex items-center gap-2">
            <StarRating value={recipe.difficulty} size={14} />
            <span className="text-xs text-muted">难度</span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(recipe.id)
          }}
          className={cn(
            'rounded-full p-1.5 transition-colors',
            recipe.isFavorite
              ? 'bg-rose-soft text-rose-dark'
              : 'text-muted hover:bg-cream-dark hover:text-rose-dark dark:hover:bg-chocolate',
          )}
          aria-label={recipe.isFavorite ? '取消收藏' : '收藏'}
        >
          <Heart
            className={cn('h-5 w-5', recipe.isFavorite && 'fill-rose-dark')}
          />
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {recipe.temperature && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2 py-1 text-xs font-medium text-caramel-dark dark:bg-orange-950/30 dark:text-caramel">
            <Flame className="h-3.5 w-3.5" />
            {recipe.temperature}
          </span>
        )}
        {recipe.time && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
            <Clock className="h-3.5 w-3.5" />
            {recipe.time}
          </span>
        )}
        <span className="inline-flex items-center gap-1 rounded-lg bg-cream-dark px-2 py-1 text-xs font-medium text-ink-light dark:bg-chocolate dark:text-cream/80">
          <Users className="h-3.5 w-3.5" />
          {recipe.yieldAmount}
          {recipe.yieldUnit}
        </span>
      </div>

      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-xs text-muted">总成本</p>
          <p className="text-xl font-bold text-ink dark:text-cream">
            ¥{totalCost.toFixed(2)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">单品约</p>
          <p className="text-sm font-semibold text-ink-light dark:text-cream/80">
            ¥{unitCost.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3 dark:border-chocolate">
        <label
          onClick={(e) => e.stopPropagation()}
          className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-light transition-colors hover:text-rose-dark dark:text-cream/70"
        >
          <input
            type="checkbox"
            checked={selectedForShopping}
            onChange={() => onToggleShopping(recipe.id)}
            className="h-4 w-4 rounded border-border text-rose-dark focus:ring-rose-dark dark:border-chocolate"
          />
          加入采购
        </label>

        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onClone(recipe)
            }}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-cream-dark hover:text-ink dark:hover:bg-chocolate dark:hover:text-cream"
            aria-label="复制配方"
            title="复制配方"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit(recipe)
            }}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-cream-dark hover:text-ink dark:hover:bg-chocolate dark:hover:text-cream"
            aria-label="编辑"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(recipe)
            }}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
            aria-label="删除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      </div>
    </div>
  )
}

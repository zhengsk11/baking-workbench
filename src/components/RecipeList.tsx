import { ArrowDownUp, SearchX } from 'lucide-react'
import type { Recipe, SortMode } from '../types'
import { cn } from '../utils/helpers'
import { RecipeCard } from './RecipeCard'

interface RecipeListProps {
  recipes: Recipe[]
  selectedId: string | null
  selectedForShopping: Set<string>
  onSelect: (id: string) => void
  onToggleShopping: (id: string) => void
  onEdit: (recipe: Recipe) => void
  onClone: (recipe: Recipe) => void
  onDelete: (recipe: Recipe) => void
  onToggleFavorite: (id: string) => void
  onOpenTimer: () => void
  sortMode: SortMode
  onSortChange: (mode: SortMode) => void
}

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'recent', label: '最近添加' },
  { value: 'name', label: '名称' },
  { value: 'difficulty', label: '难度' },
  { value: 'favorite', label: '收藏优先' },
]

export function RecipeList({
  recipes,
  selectedId,
  selectedForShopping,
  onSelect,
  onToggleShopping,
  onEdit,
  onClone,
  onDelete,
  onToggleFavorite,
  sortMode,
  onSortChange,
}: RecipeListProps) {
  if (recipes.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cream-dark dark:bg-chocolate">
          <SearchX className="h-8 w-8 text-muted" />
        </div>
        <h3 className="text-lg font-semibold text-ink dark:text-cream">没有找到配方</h3>
        <p className="mt-1 max-w-xs text-sm text-ink-light dark:text-cream/70">
          试着换个关键词，或者点击右上角新建一个配方吧
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <h2 className="text-base font-semibold text-ink dark:text-cream">全部配方</h2>
        <span className="rounded-full bg-cream-dark px-2.5 py-0.5 text-xs font-medium text-ink-light dark:bg-chocolate dark:text-cream/70">
          {recipes.length} 个
        </span>
      </div>

      {/* 排序栏 */}
      <div className="mb-4 flex items-center gap-2">
        <ArrowDownUp className="h-4 w-4 text-muted" />
        <div className="flex flex-wrap gap-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSortChange(opt.value)}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition-colors',
                sortMode === opt.value
                  ? 'bg-rose-dark text-white'
                  : 'bg-cream-dark text-ink-light hover:bg-rose-soft hover:text-rose-dark dark:bg-chocolate dark:text-cream/70',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            selected={selectedId === recipe.id}
            selectedForShopping={selectedForShopping.has(recipe.id)}
            onSelect={onSelect}
            onToggleShopping={onToggleShopping}
            onEdit={onEdit}
            onClone={onClone}
            onDelete={onDelete}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  )
}

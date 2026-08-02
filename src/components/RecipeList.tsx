import { SearchX } from 'lucide-react'
import type { Recipe } from '../types'
import { RecipeCard } from './RecipeCard'

interface RecipeListProps {
  recipes: Recipe[]
  selectedId: string | null
  selectedForShopping: Set<string>
  onSelect: (id: string) => void
  onToggleShopping: (id: string) => void
  onEdit: (recipe: Recipe) => void
  onClone: (recipe: Recipe) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onOpenTimer: () => void
}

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

import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  ShoppingBasket,
} from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { RecipeList } from './components/RecipeList'
import { RecipeDetail } from './components/RecipeDetail'
import { RecipeForm } from './components/RecipeForm'
import { ShoppingList } from './components/ShoppingList'
import { Timer } from './components/Timer'
import { InstallPrompt } from './components/InstallPrompt'
import { useRecipes } from './hooks/useRecipes'
import { useTheme } from './hooks/useTheme'
import type { Category, Recipe } from './types'
import { cn } from './utils/helpers'

function App() {
  const {
    recipes,
    selectedRecipe,
    selectedRecipeId,
    setSelectedRecipeId,
    selectedForShopping,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    toggleFavorite,
    toggleShoppingSelection,
    clearShoppingSelection,
    selectAllForShopping,
  } = useRecipes()

  const { theme, setTheme } = useTheme()

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category>('全部配方')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null)
  const [isShoppingOpen, setIsShoppingOpen] = useState(false)
  const [isTimerOpen, setIsTimerOpen] = useState(false)

  const filteredRecipes = useMemo(() => {
    let result = recipes
    if (activeCategory !== '全部配方') {
      result = result.filter((r) => r.category === activeCategory)
    }
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
          r.steps.some((s) => s.toLowerCase().includes(q)),
      )
    }
    return result
  }, [recipes, activeCategory, searchQuery])

  const recipeCountByCategory = useMemo(() => {
    const counts: Record<string, number> = { 全部配方: recipes.length }
    for (const recipe of recipes) {
      counts[recipe.category] = (counts[recipe.category] || 0) + 1
    }
    return counts
  }, [recipes])

  const handleAdd = () => {
    setEditingRecipe(null)
    setIsFormOpen(true)
  }

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe)
    setIsFormOpen(true)
  }

  const handleClone = (recipe: Recipe) => {
    // 创建副本：名称加"(副本)"，清除 id，进入新建表单
    const cloned: Omit<Recipe, 'id'> = {
      ...recipe,
      name: `${recipe.name}(副本)`,
      isFavorite: false,
    }
    const id = addRecipe(cloned)
    // 找到刚创建的配方并进入编辑
    const newRecipe = { ...recipe, id, name: `${recipe.name}(副本)`, isFavorite: false }
    setEditingRecipe(newRecipe)
    setIsFormOpen(true)
  }

  const handleSave = (recipe: Omit<Recipe, 'id'>) => {
    if (editingRecipe) {
      updateRecipe(editingRecipe.id, recipe)
    } else {
      const id = addRecipe(recipe)
      setSelectedRecipeId(id)
    }
    setIsFormOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-cream dark:bg-bg">
      <Sidebar
        activeCategory={activeCategory}
        onCategoryChange={(cat) => {
          setActiveCategory(cat)
          setSelectedRecipeId(null)
        }}
        theme={theme}
        onThemeChange={setTheme}
        recipeCountByCategory={recipeCountByCategory}
      />

      <main className="flex flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-cream/80 px-4 py-3 backdrop-blur-md lg:px-8 dark:border-chocolate dark:bg-bg/80">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="w-8" />
            <h1 className="text-base font-bold text-ink dark:text-cream">烘焙工作台</h1>
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <h2 className="text-lg font-semibold text-ink dark:text-cream">
              {activeCategory}
            </h2>
            <span className="rounded-full bg-cream-dark px-2.5 py-0.5 text-xs font-medium text-ink-light dark:bg-chocolate dark:text-cream/70">
              {filteredRecipes.length} 个配方
            </span>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 lg:gap-4">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索配方 / 食材 / 步骤..."
                className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
              />
            </div>

            <button
              onClick={() => setIsShoppingOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-rose-dark hover:text-rose-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream dark:hover:border-rose dark:hover:text-rose"
            >
              <ShoppingBasket className="h-4 w-4" />
              <span className="hidden sm:inline">采购清单</span>
              {selectedForShopping.size > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-dark text-xs text-white">
                  {selectedForShopping.size}
                </span>
              )}
            </button>

            <button
              onClick={handleAdd}
              className="flex h-10 items-center gap-2 rounded-xl bg-rose-dark px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-rose-dark/90 hover:shadow-md active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">新建配方</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          <div
            className={cn(
              'flex-1 overflow-y-auto p-4 lg:p-8',
              selectedRecipeId ? 'hidden lg:block' : 'block',
            )}
          >
            <RecipeList
              recipes={filteredRecipes}
              selectedId={selectedRecipeId}
              selectedForShopping={selectedForShopping}
              onSelect={setSelectedRecipeId}
              onToggleShopping={toggleShoppingSelection}
              onEdit={handleEdit}
              onClone={handleClone}
              onDelete={deleteRecipe}
              onToggleFavorite={toggleFavorite}
              onOpenTimer={() => setIsTimerOpen(true)}
            />
          </div>

          {selectedRecipe && (
            <div
              className={cn(
                'flex-1 overflow-y-auto border-l border-border bg-surface p-4 lg:block lg:p-8 dark:border-chocolate dark:bg-surface',
                selectedRecipeId ? 'block' : 'hidden',
              )}
            >
              <RecipeDetail
                recipe={selectedRecipe}
                onBack={() => setSelectedRecipeId(null)}
                onEdit={() => handleEdit(selectedRecipe)}
                onClone={() => handleClone(selectedRecipe)}
                onDelete={() => {
                  deleteRecipe(selectedRecipe.id)
                }}
                onToggleFavorite={() => toggleFavorite(selectedRecipe.id)}
                onOpenTimer={() => setIsTimerOpen(true)}
              />
            </div>
          )}
        </div>
      </main>

      <RecipeForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        initialRecipe={editingRecipe}
      />

      <ShoppingList
        open={isShoppingOpen}
        onClose={() => setIsShoppingOpen(false)}
        recipes={recipes}
        selectedIds={selectedForShopping}
        onToggleSelect={toggleShoppingSelection}
        onSelectAll={selectAllForShopping}
        onClear={clearShoppingSelection}
      />

      <Timer
        open={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
        defaultMinutes={selectedRecipe ? parseInt(selectedRecipe.time) || 0 : 0}
      />

      <InstallPrompt />
    </div>
  )
}

export default App

import { useMemo, useState } from 'react'
import {
  AlarmClock,
  Plus,
  Search,
  ShoppingBasket,
} from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { RecipeList } from './components/RecipeList'
import { RecipeDetail } from './components/RecipeDetail'
import { RecipeForm } from './components/RecipeForm'
import { ShoppingList } from './components/ShoppingList'
import { TimerPanel } from './components/Timer'
import { TimerAlert } from './components/TimerAlert'
import { DataManagement } from './components/DataManagement'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Toast } from './components/Toast'
import { InstallPrompt } from './components/InstallPrompt'
import { useRecipes } from './hooks/useRecipes'
import { useTheme } from './hooks/useTheme'
import { useTimers } from './hooks/useTimers'
import type { Category, Recipe, SortMode } from './types'
import { cn, formatTimerTime, parseTime, sortRecipes } from './utils/helpers'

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
    restoreRecipe,
    toggleFavorite,
    toggleShoppingSelection,
    clearShoppingSelection,
    selectAllForShopping,
    exportRecipes,
    importRecipes,
  } = useRecipes()

  const { theme, setTheme } = useTheme()
  const {
    timers,
    completedTimer,
    clearCompletedTimer,
    addTimer,
    removeTimer,
    toggleTimer,
    resetTimer,
    addTime,
    runningCount,
    nextTimer,
  } = useTimers()

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category>('全部配方')
  const [showFavorites, setShowFavorites] = useState(false)
  const [sortMode, setSortMode] = useState<SortMode>('recent')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null)
  const [isShoppingOpen, setIsShoppingOpen] = useState(false)
  const [isTimerOpen, setIsTimerOpen] = useState(false)
  const [isDataOpen, setIsDataOpen] = useState(false)
  const [timerDefaults, setTimerDefaults] = useState({ label: '', minutes: 0 })

  // 删除确认
  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null)

  // Toast（撤销删除）
  const [toast, setToast] = useState<{ message: string; recipe?: Recipe } | null>(null)
  const toastTimer = useMemo(() => {
    let id: ReturnType<typeof setTimeout>
    return {
      set: (msg: string, recipe?: Recipe) => {
        clearTimeout(id)
        setToast({ message: msg, recipe })
        id = setTimeout(() => setToast(null), 5000)
      },
      clear: () => clearTimeout(id),
    }
  }, [])

  const filteredRecipes = useMemo(() => {
    let result = recipes

    // 搜索时忽略分类筛选（跨分类搜索）
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
          r.steps.some((s) => s.toLowerCase().includes(q)),
      )
    } else if (showFavorites) {
      result = result.filter((r) => r.isFavorite)
    } else if (activeCategory !== '全部配方') {
      result = result.filter((r) => r.category === activeCategory)
    }

    return sortRecipes(result, sortMode)
  }, [recipes, activeCategory, searchQuery, showFavorites, sortMode])

  const recipeCountByCategory = useMemo(() => {
    const counts: Record<string, number> = { 全部配方: recipes.length }
    for (const recipe of recipes) {
      counts[recipe.category] = (counts[recipe.category] || 0) + 1
    }
    return counts
  }, [recipes])

  const favoriteCount = useMemo(() => recipes.filter((r) => r.isFavorite).length, [recipes])

  const handleAdd = () => {
    setEditingRecipe(null)
    setIsFormOpen(true)
  }

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe)
    setIsFormOpen(true)
  }

  const handleClone = (recipe: Recipe) => {
    const cloned: Omit<Recipe, 'id'> = {
      ...recipe,
      name: `${recipe.name}(副本)`,
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    const id = addRecipe(cloned)
    // 进入编辑模式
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

  const handleDelete = (recipe: Recipe) => {
    setDeleteTarget(recipe)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    deleteRecipe(deleteTarget.id)
    toastTimer.set(`已删除「${deleteTarget.name}」`, deleteTarget)
    setDeleteTarget(null)
  }

  const handleUndoDelete = () => {
    if (toast?.recipe) {
      restoreRecipe(toast.recipe)
      setToast(null)
    }
  }

  const handleOpenTimer = (recipe?: Recipe) => {
    if (recipe) {
      const minutes = parseTime(recipe.time)
      setTimerDefaults({ label: recipe.name, minutes })
    } else {
      setTimerDefaults({ label: '', minutes: 0 })
    }
    setIsTimerOpen(true)
  }

  return (
    <div className="flex min-h-screen bg-cream dark:bg-bg">
      <Sidebar
        activeCategory={activeCategory}
        onCategoryChange={(cat) => {
          setActiveCategory(cat)
          setShowFavorites(false)
          setSelectedRecipeId(null)
        }}
        showFavorites={showFavorites}
        onToggleFavorites={() => {
          setShowFavorites(!showFavorites)
          setSelectedRecipeId(null)
        }}
        theme={theme}
        onThemeChange={setTheme}
        recipeCountByCategory={recipeCountByCategory}
        favoriteCount={favoriteCount}
        onDataManage={() => setIsDataOpen(true)}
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
              {showFavorites ? '❤️ 收藏' : searchQuery ? '🔍 搜索结果' : activeCategory}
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

            {/* 计时器快捷按钮（显示运行中的计时器） */}
            <button
              onClick={() => setIsTimerOpen(true)}
              className={cn(
                'relative flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors',
                runningCount > 0
                  ? 'border-rose-dark bg-rose-soft text-rose-dark dark:border-rose dark:bg-rose-950/30 dark:text-rose'
                  : 'border-border bg-surface text-ink hover:border-rose-dark hover:text-rose-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream',
              )}
            >
              <AlarmClock className="h-4 w-4" />
              {runningCount > 0 ? (
                <span className="hidden sm:inline tabular-nums">
                  {nextTimer ? formatTimerTime(nextTimer.remainingSeconds) : ''}
                </span>
              ) : (
                <span className="hidden sm:inline">计时器</span>
              )}
              {runningCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-dark text-xs text-white">
                  {runningCount}
                </span>
              )}
            </button>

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
              onDelete={handleDelete}
              onToggleFavorite={toggleFavorite}
              onOpenTimer={() => handleOpenTimer()}
              sortMode={sortMode}
              onSortChange={setSortMode}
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
                onDelete={() => handleDelete(selectedRecipe)}
                onToggleFavorite={() => toggleFavorite(selectedRecipe.id)}
                onOpenTimer={() => handleOpenTimer(selectedRecipe)}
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

      <TimerPanel
        open={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
        timers={timers}
        onAdd={addTimer}
        onRemove={removeTimer}
        onToggle={toggleTimer}
        onReset={resetTimer}
        onAddTime={addTime}
        defaultLabel={timerDefaults.label}
        defaultMinutes={timerDefaults.minutes}
      />

      <TimerAlert timer={completedTimer} onClose={clearCompletedTimer} />

      <DataManagement
        open={isDataOpen}
        onClose={() => setIsDataOpen(false)}
        onExport={exportRecipes}
        onImport={importRecipes}
        recipeCount={recipes.length}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="删除配方"
        message={`确定删除「${deleteTarget?.name || ''}」吗？删除后可在5秒内撤销。`}
        confirmText="删除"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        message={toast?.message || ''}
        visible={!!toast}
        onUndo={toast?.recipe ? handleUndoDelete : undefined}
        onClose={() => setToast(null)}
      />

      <InstallPrompt />
    </div>
  )
}

export default App

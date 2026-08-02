import { ChefHat, Database, Home, Heart, Menu, Monitor, Moon, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, type Category } from '../types'
import { cn } from '../utils/helpers'
import type { Theme } from '../types'

interface SidebarProps {
  activeCategory: Category
  onCategoryChange: (category: Category) => void
  showFavorites: boolean
  onToggleFavorites: () => void
  theme: Theme
  onThemeChange: (theme: Theme) => void
  recipeCountByCategory: Record<string, number>
  favoriteCount: number
  onDataManage: () => void
}

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
  { value: 'system', label: '跟随系统', icon: Monitor },
]

export function Sidebar({
  activeCategory,
  onCategoryChange,
  showFavorites,
  onToggleFavorites,
  theme,
  onThemeChange,
  recipeCountByCategory,
  favoriteCount,
  onDataManage,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleCategoryClick = (cat: Category) => {
    onCategoryChange(cat)
    setMobileOpen(false)
  }

  const handleFavClick = () => {
    onToggleFavorites()
    setMobileOpen(false)
  }

  const handleDataClick = () => {
    onDataManage()
    setMobileOpen(false)
  }

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-soft text-rose-dark">
          <ChefHat className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight text-ink dark:text-cream">烘焙工作台</h1>
          <p className="text-xs text-ink-light dark:text-muted">配方 · 成本 · 计时</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {/* 收藏快捷筛选 */}
        <button
          onClick={handleFavClick}
          className={cn(
            'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
            showFavorites
              ? 'bg-rose-soft text-rose-dark dark:bg-rose-950/30'
              : 'text-ink-light hover:bg-cream-dark dark:text-cream/80 dark:hover:bg-chocolate',
          )}
        >
          <span className="flex items-center gap-3">
            <Heart className={cn('h-4 w-4', showFavorites && 'fill-rose-dark')} />
            收藏
          </span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-xs',
              showFavorites ? 'bg-rose-dark text-white' : 'bg-cream-dark text-ink-light dark:bg-chocolate dark:text-cream/70',
            )}
          >
            {favoriteCount}
          </span>
        </button>

        {CATEGORIES.map((category) => {
          const Icon = category === '全部配方' ? Home : undefined
          const count = recipeCountByCategory[category] ?? 0
          const isActive = !showFavorites && activeCategory === category
          return (
            <button
              key={category}
              onClick={() => handleCategoryClick(category)}
              className={cn(
                'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-rose-dark text-white shadow-sm'
                  : 'text-ink-light hover:bg-cream-dark dark:text-cream/80 dark:hover:bg-chocolate',
              )}
            >
              <span className="flex items-center gap-3">
                {Icon && <Icon className="h-4 w-4" />}
                {!Icon && <span className="h-4 w-4" />}
                {category}
              </span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-xs',
                  isActive ? 'bg-white/20 text-white' : 'bg-cream-dark text-ink-light dark:bg-chocolate dark:text-cream/70',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="space-y-3 border-t border-border p-4 dark:border-chocolate">
        {/* 数据管理 */}
        <button
          onClick={handleDataClick}
          className="flex w-full items-center gap-2 rounded-xl bg-cream-dark px-3 py-2 text-sm font-medium text-ink-light transition-colors hover:bg-rose-soft hover:text-rose-dark dark:bg-chocolate dark:text-cream/80"
        >
          <Database className="h-4 w-4" />
          数据管理
        </button>

        <p className="text-xs font-medium text-muted">主题</p>
        <div className="flex gap-1 rounded-xl bg-cream-dark p-1 dark:bg-chocolate">
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => onThemeChange(value)}
              title={label}
              className={cn(
                'flex flex-1 items-center justify-center rounded-lg py-1.5 text-xs font-medium transition-colors',
                theme === value
                  ? 'bg-surface text-ink shadow-sm dark:bg-surface-elevated dark:text-cream'
                  : 'text-ink-light hover:text-ink dark:text-cream/60',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl bg-surface shadow-md lg:hidden"
        aria-label="打开菜单"
      >
        <Menu className="h-5 w-5 text-ink dark:text-cream" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex dark:border-chocolate dark:bg-surface">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed left-0 top-0 z-50 h-full w-64 bg-surface shadow-2xl lg:hidden dark:bg-surface">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-2 text-ink-light hover:bg-cream-dark dark:text-cream/70"
              aria-label="关闭菜单"
            >
              <X className="h-5 w-5" />
            </button>
            {content}
          </aside>
        </>
      )}
    </>
  )
}

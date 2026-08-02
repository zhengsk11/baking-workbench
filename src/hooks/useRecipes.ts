import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Recipe } from '../types'
import { defaultRecipes } from '../data/defaultRecipes'
import { generateId } from '../utils/helpers'

const STORAGE_KEY = 'baking-workbench-recipes'

// 为旧数据补上 createdAt 字段
function migrateRecipes(recipes: Recipe[]): Recipe[] {
  const now = Date.now()
  return recipes.map((r, i) => ({
    ...r,
    createdAt: r.createdAt || now - i * 1000,
    updatedAt: r.updatedAt || now - i * 1000,
  }))
}

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    if (typeof window === 'undefined') return defaultRecipes
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Recipe[]
        // 简单校验
        if (Array.isArray(parsed)) {
          return migrateRecipes(parsed)
        }
      }
      return migrateRecipes(defaultRecipes)
    } catch {
      return migrateRecipes(defaultRecipes)
    }
  })

  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null)
  const [selectedForShopping, setSelectedForShopping] = useState<Set<string>>(new Set())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes))
    } catch (e) {
      console.warn('保存失败，可能存储空间不足', e)
    }
  }, [recipes])

  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) || null,
    [recipes, selectedRecipeId],
  )

  const addRecipe = useCallback((recipe: Omit<Recipe, 'id'>) => {
    const now = Date.now()
    const newRecipe: Recipe = {
      ...recipe,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }
    setRecipes((prev) => [newRecipe, ...prev])
    return newRecipe.id
  }, [])

  const updateRecipe = useCallback((id: string, updates: Partial<Recipe> | Recipe) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, ...updates, updatedAt: Date.now() } : r,
      ),
    )
  }, [])

  const deleteRecipe = useCallback((id: string) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id))
    setSelectedRecipeId((current) => (current === id ? null : current))
    setSelectedForShopping((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  // 恢复已删除的配方（用于撤销）
  const restoreRecipe = useCallback((recipe: Recipe) => {
    setRecipes((prev) => {
      // 如果已存在同 ID，不重复添加
      if (prev.some((r) => r.id === recipe.id)) return prev
      return [...prev, recipe]
    })
  }, [])

  const toggleFavorite = useCallback((id: string) => {
    setRecipes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isFavorite: !r.isFavorite } : r)),
    )
  }, [])

  const toggleShoppingSelection = useCallback((id: string) => {
    setSelectedForShopping((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const clearShoppingSelection = useCallback(() => {
    setSelectedForShopping(new Set())
  }, [])

  const selectAllForShopping = useCallback((ids: string[]) => {
    setSelectedForShopping(new Set(ids))
  }, [])

  // 导出所有配方为 JSON
  const exportRecipes = useCallback(() => {
    const data = {
      version: 1,
      exportDate: new Date().toISOString(),
      recipes,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `烘焙配方备份_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [recipes])

  // 从 JSON 导入配方（合并模式）
  const importRecipes = useCallback((jsonText: string, mode: 'merge' | 'replace' = 'merge'): { success: boolean; count: number; error?: string } => {
    try {
      const data = JSON.parse(jsonText)
      const imported: Recipe[] = Array.isArray(data) ? data : data.recipes
      if (!Array.isArray(imported)) {
        return { success: false, count: 0, error: '文件格式不正确' }
      }

      if (mode === 'replace') {
        setRecipes(migrateRecipes(imported))
      } else {
        // 合并模式：跳过同 ID 的
        setRecipes((prev) => {
          const existingIds = new Set(prev.map((r) => r.id))
          const newOnes = imported
            .filter((r) => !existingIds.has(r.id))
            .map((r, i) => ({
              ...r,
              id: generateId(),
              createdAt: Date.now() + i,
              updatedAt: Date.now(),
            }))
          return [...newOnes, ...prev]
        })
      }

      return { success: true, count: imported.length }
    } catch (e) {
      return { success: false, count: 0, error: 'JSON 解析失败' }
    }
  }, [])

  return {
    recipes,
    setRecipes,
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
  }
}

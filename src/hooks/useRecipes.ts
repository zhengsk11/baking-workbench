import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Recipe } from '../types'
import { defaultRecipes } from '../data/defaultRecipes'
import { generateId } from '../utils/helpers'

const STORAGE_KEY = 'baking-workbench-recipes'

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    if (typeof window === 'undefined') return defaultRecipes
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? (JSON.parse(saved) as Recipe[]) : defaultRecipes
    } catch {
      return defaultRecipes
    }
  })

  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null)
  const [selectedForShopping, setSelectedForShopping] = useState<Set<string>>(new Set())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes))
    } catch {
      // ignore
    }
  }, [recipes])

  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) || null,
    [recipes, selectedRecipeId],
  )

  const addRecipe = useCallback((recipe: Omit<Recipe, 'id'>) => {
    const newRecipe: Recipe = { ...recipe, id: generateId() }
    setRecipes((prev) => [newRecipe, ...prev])
    return newRecipe.id
  }, [])

  const updateRecipe = useCallback((id: string, updates: Partial<Recipe> | Recipe) => {
    setRecipes((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)))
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
    toggleFavorite,
    toggleShoppingSelection,
    clearShoppingSelection,
    selectAllForShopping,
  }
}

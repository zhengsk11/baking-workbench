import type { Ingredient, Recipe, ShoppingItem } from '../types'

const AMOUNT_REGEX = /^([\d./]+)\s*([\u4e00-\u9fa5a-zA-Z]+)$/

export function parseAmount(amount: string): { value: number; unit: string } {
  const match = amount.trim().match(AMOUNT_REGEX)
  if (!match) {
    return { value: 0, unit: amount.trim() }
  }

  const rawValue = match[1]
  const unit = match[2]

  let value = 0
  if (rawValue.includes('/')) {
    const [num, den] = rawValue.split('/').map(Number)
    value = den ? num / den : 0
  } else {
    value = Number(rawValue)
  }

  return { value: Number.isFinite(value) ? value : 0, unit }
}

export function formatAmount(value: number, unit: string): string {
  if (value === 0) return unit
  const rounded = Math.round(value * 100) / 100
  const formatted = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '')
  return `${formatted}${unit}`
}

export function scaleAmount(amount: string, factor: number): string {
  const { value, unit } = parseAmount(amount)
  if (value === 0) return amount
  return formatAmount(value * factor, unit)
}

export function scaleIngredient(ingredient: Ingredient, factor: number): Ingredient {
  return {
    ...ingredient,
    amount: scaleAmount(ingredient.amount, factor),
    cost: Math.round(ingredient.cost * factor * 100) / 100,
  }
}

export function calculateRecipeCost(recipe: Recipe): number {
  return Math.round(recipe.ingredients.reduce((sum, i) => sum + i.cost, 0) * 100) / 100
}

export function calculateScaledCost(recipe: Recipe, factor: number): number {
  return Math.round(calculateRecipeCost(recipe) * factor * 100) / 100
}

export function calculateUnitCost(recipe: Recipe): number {
  if (!recipe.yieldAmount || recipe.yieldAmount <= 0) return 0
  return Math.round((calculateRecipeCost(recipe) / recipe.yieldAmount) * 100) / 100
}

export function parseTime(time: string): number {
  const match = time.match(/(\d+(?:\.\d+)?)\s*分钟?/)
  return match ? Number(match[1]) : 0
}

export function aggregateShoppingList(recipes: Recipe[]): ShoppingItem[] {
  const map = new Map<string, ShoppingItem>()

  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      const key = ing.name.trim()
      const existing = map.get(key)
      if (existing) {
        existing.amounts.push({ amount: ing.amount, recipeName: recipe.name })
      } else {
        map.set(key, {
          name: key,
          amounts: [{ amount: ing.amount, recipeName: recipe.name }],
        })
      }
    }
  }

  return Array.from(map.values())
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

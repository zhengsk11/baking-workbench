export interface Ingredient {
  id: string
  name: string
  amount: string
  cost: number
}

export interface Recipe {
  id: string
  name: string
  category: string
  difficulty: number
  temperature: string
  time: string
  yieldAmount: number
  yieldUnit: string
  ingredients: Ingredient[]
  steps: string[]
  notes?: string
  isFavorite?: boolean
}

export interface ShoppingItem {
  name: string
  amounts: { amount: string; recipeName: string }[]
}

export type Theme = 'light' | 'dark' | 'system'

export const CATEGORIES = [
  '全部配方',
  '蛋糕类',
  '面包类',
  '饼干类',
  '酥点类',
  '中式烘焙类',
  '夹心馅类',
  '其他',
] as const

export type Category = (typeof CATEGORIES)[number]

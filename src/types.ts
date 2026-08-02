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
  imageData?: string // base64 压缩图片
  createdAt?: number // 创建时间戳
  updatedAt?: number // 更新时间戳
}

export interface ShoppingItem {
  name: string
  amounts: { amount: string; recipeName: string }[]
  // 合并后的总量（如果能合并的话）
  mergedAmount?: string
  // 是否已购买
  checked?: boolean
}

export interface TimerItem {
  id: string
  label: string
  totalSeconds: number
  remainingSeconds: number
  isRunning: boolean
  isCompleted: boolean
  completedAt?: number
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

// 分类对应的 emoji 占位图
export const CATEGORY_EMOJI: Record<string, string> = {
  蛋糕类: '🍰',
  面包类: '🍞',
  饼干类: '🍪',
  酥点类: '🥐',
  中式烘焙类: '🥮',
  夹心馅类: '🧁',
  其他: '👩‍🍳',
}

export type SortMode = 'recent' | 'name' | 'difficulty' | 'favorite'

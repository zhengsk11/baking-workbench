import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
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

/**
 * 改进的 parseTime，支持多种格式：
 *   "18分钟" "18min" "18m" "1.5小时" "1h30min" "1小时20分钟" "90秒"
 */
export function parseTime(time: string): number {
  if (!time) return 0
  const t = time.trim().toLowerCase()

  // 1h30min / 1小时30分钟
  const combined = t.match(/(?:(\d+(?:\.\d+)?)\s*(?:h|小时|hr))?\s*(?:(\d+(?:\.\d+)?)\s*(?:m|min|分钟|分))?(?:(\d+(?:\.\d+)?)\s*(?:s|sec|秒|秒钟))?/)
  if (combined) {
    const hours = parseFloat(combined[1] || '0')
    const minutes = parseFloat(combined[2] || '0')
    const seconds = parseFloat(combined[3] || '0')
    const total = hours * 3600 + minutes * 60 + seconds
    if (total > 0) return Math.round(total / 60) // 返回分钟数
  }

  // 纯数字默认分钟
  const pureNum = t.match(/^(\d+(?:\.\d+)?)$/)
  if (pureNum) {
    return Math.round(parseFloat(pureNum[1]))
  }

  // 兼容旧格式 "18分钟"
  const oldMatch = t.match(/(\d+(?:\.\d+)?)\s*分钟?/)
  return oldMatch ? Number(oldMatch[1]) : 0
}

/**
 * 改进的采购清单聚合 —— 智能合并相同原料的数量
 * 例：鸡蛋 3个 + 鸡蛋 5个 → 鸡蛋 8个
 *     低筋面粉 200g + 低筋面粉 100g → 低筋面粉 300g
 *     盐 适量 + 盐 少许 → 盐 适量、少许（无法合并的保留原样）
 */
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

  // 对每个 ShoppingItem 尝试合并数量
  for (const item of map.values()) {
    item.mergedAmount = mergeAmounts(item.amounts.map((a) => a.amount))
  }

  return Array.from(map.values())
}

/**
 * 合并多个用量字符串
 * 如果所有用量都能解析为「数值+单位」且单位相同，则合并求和
 * 否则返回原始用量列表
 */
function mergeAmounts(amounts: string[]): string | undefined {
  if (amounts.length === 0) return undefined
  if (amounts.length === 1) return amounts[0]

  const parsed = amounts.map(parseAmount)
  const firstUnit = parsed[0].unit

  // 检查是否所有项都有数值且单位相同
  const allSameUnit = parsed.every((p) => p.value > 0 && p.unit === firstUnit)

  if (allSameUnit) {
    const total = parsed.reduce((sum, p) => sum + p.value, 0)
    return formatAmount(total, firstUnit)
  }

  // 无法合并，返回原始列表用顿号连接
  return amounts.join('、')
}

/**
 * 图片压缩：将 File 转为压缩后的 base64
 */
export function compressImage(file: File, maxWidth = 400, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas not supported'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = reject
      img.src = e.target?.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * 使用 clsx + tailwind-merge 的 cn 函数
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * 格式化时间为 mm:ss
 */
export function formatTimerTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * 配方排序
 */
export function sortRecipes(recipes: Recipe[], mode: string): Recipe[] {
  const sorted = [...recipes]
  switch (mode) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
    case 'difficulty':
      return sorted.sort((a, b) => b.difficulty - a.difficulty)
    case 'favorite':
      return sorted.sort((a, b) => {
        if (a.isFavorite && !b.isFavorite) return -1
        if (!a.isFavorite && b.isFavorite) return 1
        return 0
      })
    case 'recent':
    default:
      return sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  }
}

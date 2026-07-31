import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Ingredient, Recipe } from '../types'
import { CATEGORIES } from '../types'
import { generateId } from '../utils/helpers'
import { Dialog } from './Dialog'
import { StarRating } from './StarRating'

interface RecipeFormProps {
  open: boolean
  onClose: () => void
  onSave: (recipe: Omit<Recipe, 'id'>) => void
  initialRecipe: Recipe | null
}

const emptyIngredient = (): Ingredient => ({
  id: generateId(),
  name: '',
  amount: '',
  cost: 0,
})

export function RecipeForm({ open, onClose, onSave, initialRecipe }: RecipeFormProps) {
  const [category, setCategory] = useState('蛋糕类')
  const [name, setName] = useState('')
  const [difficulty, setDifficulty] = useState(3)
  const [temperature, setTemperature] = useState('')
  const [time, setTime] = useState('')
  const [yieldAmount, setYieldAmount] = useState(1)
  const [yieldUnit, setYieldUnit] = useState('个')
  const [ingredients, setIngredients] = useState<Ingredient[]>([emptyIngredient()])
  const [steps, setSteps] = useState<string[]>([''])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    if (initialRecipe) {
      setCategory(initialRecipe.category)
      setName(initialRecipe.name)
      setDifficulty(initialRecipe.difficulty)
      setTemperature(initialRecipe.temperature)
      setTime(initialRecipe.time)
      setYieldAmount(initialRecipe.yieldAmount)
      setYieldUnit(initialRecipe.yieldUnit)
      setIngredients(initialRecipe.ingredients.length ? initialRecipe.ingredients : [emptyIngredient()])
      setSteps(initialRecipe.steps.length ? initialRecipe.steps : [''])
      setNotes(initialRecipe.notes || '')
    } else {
      setCategory('蛋糕类')
      setName('')
      setDifficulty(3)
      setTemperature('')
      setTime('')
      setYieldAmount(1)
      setYieldUnit('个')
      setIngredients([emptyIngredient()])
      setSteps([''])
      setNotes('')
    }
  }, [open, initialRecipe])

  const handleAddIngredient = () => {
    setIngredients([...ingredients, emptyIngredient()])
  }

  const handleUpdateIngredient = (index: number, field: keyof Ingredient, value: string | number) => {
    setIngredients((prev) =>
      prev.map((ing, i) => (i === index ? { ...ing, [field]: value } : ing)),
    )
  }

  const handleRemoveIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAddStep = () => {
    setSteps([...steps, ''])
  }

  const handleUpdateStep = (index: number, value: string) => {
    setSteps((prev) => prev.map((s, i) => (i === index ? value : s)))
  }

  const handleRemoveStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validIngredients = ingredients.filter((i) => i.name.trim())
    const validSteps = steps.filter((s) => s.trim())

    onSave({
      category,
      name: name.trim() || '未命名配方',
      difficulty,
      temperature: temperature.trim(),
      time: time.trim(),
      yieldAmount: Number(yieldAmount) || 1,
      yieldUnit: yieldUnit.trim() || '个',
      ingredients: validIngredients,
      steps: validSteps,
      notes: notes.trim(),
      isFavorite: initialRecipe?.isFavorite ?? false,
    })
  }

  return (
    <Dialog open={open} onClose={onClose} title={initialRecipe ? '编辑配方' : '新建配方'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Category */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">分类</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
          >
            {CATEGORIES.filter((c) => c !== '全部配方').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Name & Difficulty */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如：抹茶戚风"
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">星级难度</label>
            <div className="flex h-11 items-center gap-1 rounded-xl border border-border bg-cream-dark px-3 dark:border-chocolate dark:bg-chocolate">
              <StarRating value={difficulty} size={22} interactive onChange={setDifficulty} />
            </div>
          </div>
        </div>

        {/* Temperature & Time */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">温度</label>
            <input
              type="text"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="如：上火180/下火160"
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">时间</label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="如：18分钟"
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
        </div>

        {/* Yield */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">
              产出数量 <span className="font-normal text-muted">（用于成本/单品价）</span>
            </label>
            <input
              type="number"
              min={1}
              value={yieldAmount}
              onChange={(e) => setYieldAmount(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">产出单位</label>
            <input
              type="text"
              value={yieldUnit}
              onChange={(e) => setYieldUnit(e.target.value)}
              placeholder="如：个、条、盘"
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
            />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink dark:text-cream">
            配料 <span className="font-normal text-muted">（名称 · 用量 · 该用量成本元）</span>
          </label>
          <div className="space-y-2">
            {ingredients.map((ing, index) => (
              <div key={ing.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={ing.name}
                  onChange={(e) => handleUpdateIngredient(index, 'name', e.target.value)}
                  placeholder="名称"
                  className="h-10 flex-1 rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-chocolate dark:text-cream"
                />
                <input
                  type="text"
                  value={ing.amount}
                  onChange={(e) => handleUpdateIngredient(index, 'amount', e.target.value)}
                  placeholder="用量 如200g"
                  className="h-10 w-28 rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-chocolate dark:text-cream sm:w-32"
                />
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={ing.cost}
                  onChange={(e) => handleUpdateIngredient(index, 'cost', Number(e.target.value))}
                  placeholder="成本元"
                  className="h-10 w-24 rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-chocolate dark:text-cream"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveIngredient(index)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                  aria-label="删除配料"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAddIngredient}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl bg-rose-soft py-2 text-sm font-semibold text-rose-dark transition-colors hover:bg-rose-dark hover:text-white"
          >
            <Plus className="h-4 w-4" />
            添加一行配料
          </button>
        </div>

        {/* Steps */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink dark:text-cream">
            步骤 <span className="font-normal text-muted">（每行一条）</span>
          </label>
          <div className="space-y-2">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream-dark text-xs font-bold text-ink-light dark:bg-chocolate dark:text-cream/70">
                  {index + 1}
                </span>
                <input
                  type="text"
                  value={step}
                  onChange={(e) => handleUpdateStep(index, e.target.value)}
                  placeholder={`步骤 ${index + 1}`}
                  className="h-10 flex-1 rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-chocolate dark:text-cream"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveStep(index)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                  aria-label="删除步骤"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAddStep}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl bg-cream-dark py-2 text-sm font-semibold text-ink-light transition-colors hover:bg-rose-soft hover:text-rose-dark dark:bg-chocolate dark:text-cream/80"
          >
            <Plus className="h-4 w-4" />
            添加步骤
          </button>
        </div>

        {/* Notes */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">备注</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="记录一些注意事项..."
            rows={2}
            className="w-full rounded-xl border border-border bg-cream-dark px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:bg-cream-dark dark:border-chocolate dark:bg-surface-elevated dark:text-cream dark:hover:bg-chocolate"
          >
            取消
          </button>
          <button
            type="submit"
            className="h-11 rounded-xl bg-rose-dark px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-dark/90 hover:shadow-md active:scale-95"
          >
            保存
          </button>
        </div>
      </form>
    </Dialog>
  )
}

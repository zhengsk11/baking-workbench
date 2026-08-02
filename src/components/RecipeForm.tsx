import { Camera, ClipboardPaste, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Ingredient, Recipe } from '../types'
import { CATEGORIES } from '../types'
import { compressImage, generateId } from '../utils/helpers'
import { ConfirmDialog } from './ConfirmDialog'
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

/**
 * 解析批量粘贴的配料文本，支持以下格式：
 *   低筋面粉 200g
 *   低筋面粉 200g 5.5
 *   低筋面粉,200g,5.5
 *   低筋面粉\t200g\t5.5
 *   鸡蛋 3个
 */
function parseBulkIngredients(text: string): Ingredient[] {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  return lines.map((line) => {
    // 尝试用逗号、制表符、多个空格分割
    let parts: string[]
    if (line.includes('\t')) {
      parts = line.split('\t').map((s) => s.trim())
    } else if (line.includes(',')) {
      parts = line.split(',').map((s) => s.trim())
    } else if (line.includes('，')) {
      parts = line.split('，').map((s) => s.trim())
    } else {
      // 用空格分割，第一个是名称，第二个是用量，第三个(可选)是成本
      parts = line.split(/\s+/)
    }

    const ing = emptyIngredient()
    if (parts.length >= 1) ing.name = parts[0]
    if (parts.length >= 2) ing.amount = parts[1]
    if (parts.length >= 3) {
      const cost = parseFloat(parts[2])
      ing.cost = Number.isFinite(cost) ? cost : 0
    }
    return ing
  })
}

/**
 * 解析批量粘贴的步骤文本，每行一条步骤
 */
function parseBulkSteps(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    // 去掉行首的 "1." "1、" "①" 等序号前缀
    .map((l) => l.replace(/^[\d]+[.、)）]\s*/, '').replace(/^[①②③④⑤⑥⑦⑧⑨⑩]\s*/, ''))
    .filter(Boolean)
}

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
  const [imageData, setImageData] = useState<string>('')

  // 批量粘贴相关状态
  const [showBulkIngredients, setShowBulkIngredients] = useState(false)
  const [bulkIngredientsText, setBulkIngredientsText] = useState('')
  const [showBulkSteps, setShowBulkSteps] = useState(false)
  const [bulkStepsText, setBulkStepsText] = useState('')

  // 关闭确认
  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const [isDirty, setIsDirty] = useState(false)

  const bulkIngredientRef = useRef<HTMLTextAreaElement>(null)
  const bulkStepRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
      setImageData(initialRecipe.imageData || '')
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
      setImageData('')
    }
    // 重置批量粘贴状态
    setShowBulkIngredients(false)
    setBulkIngredientsText('')
    setShowBulkSteps(false)
    setBulkStepsText('')
    setIsDirty(false)
  }, [open, initialRecipe])

  // 监听表单变化标记为 dirty
  useEffect(() => {
    if (open) setIsDirty(true)
  }, [open, name, category, difficulty, temperature, time, yieldAmount, yieldUnit, ingredients, steps, notes, imageData])

  // 批量粘贴面板打开时自动聚焦
  useEffect(() => {
    if (showBulkIngredients && bulkIngredientRef.current) {
      bulkIngredientRef.current.focus()
    }
  }, [showBulkIngredients])

  useEffect(() => {
    if (showBulkSteps && bulkStepRef.current) {
      bulkStepRef.current.focus()
    }
  }, [showBulkSteps])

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

  /**
   * 在配料行的"名称"或"用量"输入框按回车时，自动添加新行并聚焦
   */
  const handleIngredientKeyDown = (e: React.KeyboardEvent, index: number, field: 'name' | 'amount') => {
    if (e.key === 'Enter') {
      e.preventDefault()
      // 如果当前行是最后一行，添加新行
      if (index === ingredients.length - 1) {
        const newIngredients = [...ingredients, emptyIngredient()]
        setIngredients(newIngredients)
        // 延迟聚焦新行的同一字段
        requestAnimationFrame(() => {
          const inputs = document.querySelectorAll<HTMLInputElement>(
            `[data-ingredient-row="${index + 1}"][data-field="${field}"]`,
          )
          inputs[0]?.focus()
        })
      } else {
        // 不是最后一行，聚焦下一行的同一字段
        const inputs = document.querySelectorAll<HTMLInputElement>(
          `[data-ingredient-row="${index + 1}"][data-field="${field}"]`,
        )
        inputs[0]?.focus()
      }
    }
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

  /**
   * 在步骤输入框按回车时，自动添加新步骤并聚焦
   */
  const handleStepKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (index === steps.length - 1) {
        const newSteps = [...steps, '']
        setSteps(newSteps)
        requestAnimationFrame(() => {
          const inputs = document.querySelectorAll<HTMLInputElement>(
            `[data-step-row="${index + 1}"]`,
          )
          inputs[0]?.focus()
        })
      } else {
        const inputs = document.querySelectorAll<HTMLInputElement>(
          `[data-step-row="${index + 1}"]`,
        )
        inputs[0]?.focus()
      }
    }
  }

  const handleConfirmBulkIngredients = () => {
    const parsed = parseBulkIngredients(bulkIngredientsText)
    if (parsed.length > 0) {
      // 替换掉所有空行配料，保留已填写的
      const existing = ingredients.filter((i) => i.name.trim())
      setIngredients([...existing, ...parsed])
    }
    setShowBulkIngredients(false)
    setBulkIngredientsText('')
  }

  const handleConfirmBulkSteps = () => {
    const parsed = parseBulkSteps(bulkStepsText)
    if (parsed.length > 0) {
      const existing = steps.filter((s) => s.trim())
      setSteps([...existing, ...parsed])
    }
    setShowBulkSteps(false)
    setBulkStepsText('')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const compressed = await compressImage(file, 400, 0.7)
      setImageData(compressed)
    } catch {
      // 压缩失败，忽略
    }
    // 清空 input 以便重复选择同一文件
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClose = () => {
    if (isDirty) {
      setShowCloseConfirm(true)
    } else {
      onClose()
    }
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
      imageData: imageData || undefined,
      isFavorite: initialRecipe?.isFavorite ?? false,
    })
    setIsDirty(false)
  }

  const inputClass =
    'h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none focus:ring-2 focus:ring-rose-dark/20 dark:border-chocolate dark:bg-chocolate dark:text-cream'
  const ingredientInputClass =
    'h-10 flex-1 rounded-xl border border-border bg-cream-dark px-3 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-chocolate dark:text-cream'

  return (
    <Dialog open={open} onClose={handleClose} title={initialRecipe ? '编辑配方' : '新建配方'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 图片上传 */}
        <div className="flex items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-cream-dark transition-colors hover:border-rose-dark dark:border-chocolate dark:bg-chocolate"
          >
            {imageData ? (
              <>
                <img src={imageData} alt="成品图" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity hover:opacity-100">
                  <Camera className="h-6 w-6 text-white" />
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted">
                <Camera className="h-6 w-6" />
                <span className="text-xs">成品图</span>
              </div>
            )}
          </button>
          {imageData && (
            <button
              type="button"
              onClick={() => setImageData('')}
              className="flex items-center gap-1 text-xs font-medium text-muted hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              移除图片
            </button>
          )}
          <p className="flex-1 text-xs text-muted">
            点击上传成品图（可选），手机可拍照
          </p>
        </div>

        {/* Category */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">分类</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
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
              className={inputClass}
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
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">时间</label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="如：18分钟"
              className={inputClass}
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
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink dark:text-cream">产出单位</label>
            <input
              type="text"
              value={yieldUnit}
              onChange={(e) => setYieldUnit(e.target.value)}
              placeholder="如：个、条、盘"
              className={inputClass}
            />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="block text-sm font-semibold text-ink dark:text-cream">
              配料 <span className="font-normal text-muted">（名称 · 用量 · 成本元）</span>
            </label>
            <button
              type="button"
              onClick={() => setShowBulkIngredients(!showBulkIngredients)}
              className="flex items-center gap-1 rounded-lg bg-rose-soft px-2.5 py-1 text-xs font-semibold text-rose-dark transition-colors hover:bg-rose-dark hover:text-white"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              批量粘贴
            </button>
          </div>

          {/* 批量粘贴面板 */}
          {showBulkIngredients && (
            <div className="mb-3 rounded-xl border border-rose-dark/30 bg-rose-soft/30 p-3 dark:border-rose/30 dark:bg-rose-950/10">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-ink-light dark:text-cream/70">
                  每行一个配料，支持「名称 用量 成本」格式
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowBulkIngredients(false)
                    setBulkIngredientsText('')
                  }}
                  className="text-muted hover:text-ink dark:hover:text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <textarea
                ref={bulkIngredientRef}
                value={bulkIngredientsText}
                onChange={(e) => setBulkIngredientsText(e.target.value)}
                placeholder={'低筋面粉 200g 5.5\n鸡蛋 3个\n细砂糖 50g 2\n黄油 100g 8'}
                rows={5}
                className="w-full rounded-lg border border-border bg-surface p-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowBulkIngredients(false)
                    setBulkIngredientsText('')
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-cream-dark dark:hover:bg-chocolate"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBulkIngredients}
                  disabled={!bulkIngredientsText.trim()}
                  className="rounded-lg bg-rose-dark px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-dark/90 disabled:opacity-40"
                >
                  导入
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {ingredients.map((ing, index) => (
              <div key={ing.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={ing.name}
                  data-ingredient-row={index}
                  data-field="name"
                  onChange={(e) => handleUpdateIngredient(index, 'name', e.target.value)}
                  onKeyDown={(e) => handleIngredientKeyDown(e, index, 'name')}
                  placeholder="名称"
                  className={ingredientInputClass}
                />
                <input
                  type="text"
                  value={ing.amount}
                  data-ingredient-row={index}
                  data-field="amount"
                  onChange={(e) => handleUpdateIngredient(index, 'amount', e.target.value)}
                  onKeyDown={(e) => handleIngredientKeyDown(e, index, 'amount')}
                  placeholder="用量 如200g"
                  className={`${ingredientInputClass} w-28 sm:w-32`}
                />
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={ing.cost || ''}
                  onChange={(e) => handleUpdateIngredient(index, 'cost', Number(e.target.value) || 0)}
                  placeholder="成本"
                  className={`${ingredientInputClass} w-20 sm:w-24`}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveIngredient(index)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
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
            <span className="ml-1 text-xs font-normal opacity-60">（或在输入框按回车）</span>
          </button>
        </div>

        {/* Steps */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="block text-sm font-semibold text-ink dark:text-cream">
              步骤 <span className="font-normal text-muted">（每行一条）</span>
            </label>
            <button
              type="button"
              onClick={() => setShowBulkSteps(!showBulkSteps)}
              className="flex items-center gap-1 rounded-lg bg-cream-dark px-2.5 py-1 text-xs font-semibold text-ink-light transition-colors hover:bg-rose-soft hover:text-rose-dark dark:bg-chocolate dark:text-cream/80"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              批量粘贴
            </button>
          </div>

          {/* 批量粘贴面板 */}
          {showBulkSteps && (
            <div className="mb-3 rounded-xl border border-rose-dark/30 bg-rose-soft/30 p-3 dark:border-rose/30 dark:bg-rose-950/10">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-ink-light dark:text-cream/70">
                  每行一条步骤，自动去除序号前缀
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowBulkSteps(false)
                    setBulkStepsText('')
                  }}
                  className="text-muted hover:text-ink dark:hover:text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <textarea
                ref={bulkStepRef}
                value={bulkStepsText}
                onChange={(e) => setBulkStepsText(e.target.value)}
                placeholder={'1. 蛋黄蛋白分离\n2. 蛋黄加糖打发\n3. 筛入低筋面粉拌匀\n4. 蛋白打发至湿性发泡\n5. 混合面糊，180度烤18分钟'}
                rows={5}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink placeholder:text-muted focus:border-rose-dark focus:outline-none dark:border-chocolate dark:bg-surface-elevated dark:text-cream"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowBulkSteps(false)
                    setBulkStepsText('')
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-cream-dark dark:hover:bg-chocolate"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBulkSteps}
                  disabled={!bulkStepsText.trim()}
                  className="rounded-lg bg-rose-dark px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-dark/90 disabled:opacity-40"
                >
                  导入
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream-dark text-xs font-bold text-ink-light dark:bg-chocolate dark:text-cream/70">
                  {index + 1}
                </span>
                <input
                  type="text"
                  value={step}
                  data-step-row={index}
                  onChange={(e) => handleUpdateStep(index, e.target.value)}
                  onKeyDown={(e) => handleStepKeyDown(e, index)}
                  placeholder={`步骤 ${index + 1}`}
                  className={ingredientInputClass}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveStep(index)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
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
            <span className="ml-1 text-xs font-normal opacity-60">（或按回车）</span>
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
            onClick={handleClose}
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

      {/* 关闭确认弹窗 */}
      <ConfirmDialog
        open={showCloseConfirm}
        title="未保存的修改"
        message="当前表单有未保存的修改，确定要关闭吗？"
        confirmText="放弃修改"
        cancelText="继续编辑"
        variant="warning"
        onConfirm={() => {
          setShowCloseConfirm(false)
          setIsDirty(false)
          onClose()
        }}
        onCancel={() => setShowCloseConfirm(false)}
      />
    </Dialog>
  )
}

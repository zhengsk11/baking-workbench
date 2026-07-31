import { Star } from 'lucide-react'
import { cn } from '../utils/helpers'

interface StarRatingProps {
  value: number
  max?: number
  size?: number
  interactive?: boolean
  onChange?: (value: number) => void
  className?: string
}

export function StarRating({
  value,
  max = 5,
  size = 16,
  interactive = false,
  onChange,
  className,
}: StarRatingProps) {
  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i < value
        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(i + 1)}
            className={cn(
              'transition-transform',
              interactive && 'cursor-pointer hover:scale-110',
            )}
          >
            <Star
              size={size}
              className={cn(
                'transition-colors',
                filled
                  ? 'fill-caramel text-caramel'
                  : 'fill-transparent text-dough dark:text-chocolate',
              )}
            />
          </button>
        )
      })}
    </div>
  )
}

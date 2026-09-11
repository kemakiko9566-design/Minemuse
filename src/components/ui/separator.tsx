'use client'

import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils/cn'

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}

const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  (
    {
      className,
      orientation = 'horizontal',
      decorative = true,
      ...props
    },
    ref,
  ) => {
    const semanticProps = decorative
      ? { role: 'none' }
      : { role: 'separator', 'aria-orientation': orientation }

    return (
      <div
        ref={ref}
        className={cn(
          'shrink-0 bg-slate-200 dark:bg-slate-800',
          orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
          className,
        )}
        {...semanticProps}
        {...props}
      />
    )
  },
)
Separator.displayName = 'Separator'

export { Separator }

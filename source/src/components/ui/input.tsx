import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils.ts'

function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-cyan-200/35 bg-slate-950/75 px-3 py-2 text-base text-slate-50 shadow-[inset_0_0_0_1px_rgba(8,10,20,0.4)] outline-none placeholder:text-slate-300 focus-visible:border-cyan-100 focus-visible:ring-2 focus-visible:ring-cyan-200/70',
        className,
      )}
      {...props}
    />
  )
}

export { Input }

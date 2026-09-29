import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cn('app-card rounded-xl border border-slate-700 bg-slate-800 shadow-sm', className)} {...props} /> }

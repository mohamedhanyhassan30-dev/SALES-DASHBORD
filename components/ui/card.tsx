import type React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-2xl border border-gold/20 bg-card/80 p-5 shadow-lg', className)} {...props} />;
}

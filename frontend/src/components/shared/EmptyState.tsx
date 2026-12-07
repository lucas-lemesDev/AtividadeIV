import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actions,
  className,
}: EmptyStateProps) {
  return (
    <Card className={cn('border-dashed border-slate-300 bg-white', className)}>
      <CardContent className="flex flex-col items-center justify-center px-4 py-10 text-center sm:px-8 sm:py-12">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600">{description}</p>
        {actions && (
          <div className="mt-5 flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row">
            {actions}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

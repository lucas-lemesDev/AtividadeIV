import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TopBarProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

export function TopBar({ title, subtitle, action, className }: TopBarProps) {
  useEffect(() => {
    document.title = `${title} | Sistema de Treinos Esportivos`;
  }, [title]);

  return (
    <header
      className={cn(
        'mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </header>
  );
}

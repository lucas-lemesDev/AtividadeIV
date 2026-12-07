import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AcademicBannerProps {
  variant?: 'sidebar' | 'footer' | 'inline';
  className?: string;
}

export function AcademicBanner({ variant = 'inline', className }: AcademicBannerProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600',
        variant === 'sidebar' && 'bg-slate-50/90',
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
      <p>
        <strong className="font-semibold text-slate-800">Aviso acadêmico:</strong> O indicador{' '}
        <span className="font-semibold text-slate-800">RISCO DE SOBRECARGA</span> tem finalidade
        exclusivamente didática e não substitui avaliação médica ou fisiológica clínica.
      </p>
    </div>
  );
}

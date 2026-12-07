import { AlertCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { classificarRisco } from '@/lib/carga';
import { cn } from '@/lib/utils';

interface RiskBadgeProps {
  cargaSemanal: number;
  limiteCargaSemanal: number;
  showSubtext?: boolean;
  className?: string;
}

export function RiskBadge({
  cargaSemanal,
  limiteCargaSemanal,
  showSubtext = true,
  className,
}: RiskBadgeProps) {
  const tier = classificarRisco(cargaSemanal, limiteCargaSemanal);

  if (tier === 'risco') {
    return (
      <Badge variant="rose" className={cn('gap-1.5', className)}>
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
        <span>RISCO DE SOBRECARGA</span>
      </Badge>
    );
  }

  if (tier === 'proximo') {
    const empateExato = Math.abs(cargaSemanal - limiteCargaSemanal) < 0.001;
    return (
      <span className={cn('inline-flex flex-wrap items-center gap-1.5', className)}>
        <Badge variant="amber" className="gap-1.5">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>DENTRO DO LIMITE</span>
        </Badge>
        {showSubtext && (
          <span className="text-xs font-medium text-amber-800">
            {empateExato ? 'No limite' : 'Próximo ao teto'}
          </span>
        )}
      </span>
    );
  }

  return (
    <Badge variant="emerald" className={cn('gap-1.5', className)}>
      <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
      <span>DENTRO DO LIMITE</span>
    </Badge>
  );
}

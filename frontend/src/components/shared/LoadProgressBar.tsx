import { classificarRisco, formatarPercentual, formatarPontos } from '@/lib/carga';
import { cn } from '@/lib/utils';

interface LoadProgressBarProps {
  cargaSemanal: number;
  limiteCargaSemanal: number;
  nomeJogador?: string;
  showLabels?: boolean;
  className?: string;
}

export function LoadProgressBar({
  cargaSemanal,
  limiteCargaSemanal,
  nomeJogador,
  showLabels = true,
  className,
}: LoadProgressBarProps) {
  const tier = classificarRisco(cargaSemanal, limiteCargaSemanal);
  const percentualReal = formatarPercentual(cargaSemanal, limiteCargaSemanal);
  const larguraVisual = Math.min(100, Math.max(0, percentualReal));

  const barColor =
    tier === 'risco'
      ? 'bg-rose-600'
      : tier === 'proximo'
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  const textColor =
    tier === 'risco'
      ? 'text-rose-800'
      : tier === 'proximo'
        ? 'text-amber-800'
        : 'text-emerald-800';

  return (
    <div className={cn('space-y-1.5', className)}>
      {showLabels && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="tabular-nums font-semibold text-slate-800">
            {formatarPontos(cargaSemanal)}{' '}
            <span className="font-normal text-slate-600">
              / {formatarPontos(limiteCargaSemanal)} pts
            </span>
          </span>
          <span className={cn('tabular-nums font-bold', textColor)}>{percentualReal}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={
          nomeJogador
            ? `Carga semanal de ${nomeJogador}: ${formatarPontos(cargaSemanal)} de ${formatarPontos(limiteCargaSemanal)} pontos`
            : `Carga semanal: ${formatarPontos(cargaSemanal)} de ${formatarPontos(limiteCargaSemanal)} pontos`
        }
        aria-valuemin={0}
        aria-valuemax={Math.max(limiteCargaSemanal, 1)}
        aria-valuenow={Math.round(cargaSemanal)}
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', barColor)}
          style={{ width: `${larguraVisual}%` }}
        />
      </div>
    </div>
  );
}

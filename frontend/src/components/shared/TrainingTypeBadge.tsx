import { Compass, Dumbbell, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { TIPOS_TREINO_INFO } from '@/lib/carga';
import type { TipoTreino } from '@/types/api';

interface TrainingTypeBadgeProps {
  tipo: TipoTreino;
  showMultiplier?: boolean;
  className?: string;
}

const TYPE_STYLES: Record<TipoTreino, { variant: 'rose' | 'sky' | 'indigo'; Icon: typeof Dumbbell }> = {
  F: { variant: 'rose', Icon: Dumbbell },
  T: { variant: 'sky', Icon: Target },
  E: { variant: 'indigo', Icon: Compass },
};

export function TrainingTypeBadge({
  tipo,
  showMultiplier = false,
  className,
}: TrainingTypeBadgeProps) {
  const info = TIPOS_TREINO_INFO[tipo];
  const { variant, Icon } = TYPE_STYLES[tipo];

  return (
    <Badge variant={variant} className={className}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>
        {info.nome} ({info.codigo})
      </span>
      {showMultiplier && <span className="tabular-nums opacity-85">{info.multiplicadorTexto}</span>}
    </Badge>
  );
}

import { Badge } from '@/components/ui/badge';
import { POSICOES_INFO } from '@/lib/carga';
import type { PosicaoJogador } from '@/types/api';

interface PositionBadgeProps {
  posicao: PosicaoJogador;
  compact?: boolean;
  className?: string;
}

const POSITION_VARIANTS: Record<PosicaoJogador, 'amber' | 'sky' | 'indigo' | 'emerald'> = {
  G: 'amber',
  Z: 'sky',
  M: 'indigo',
  A: 'emerald',
};

export function PositionBadge({ posicao, compact = false, className }: PositionBadgeProps) {
  const info = POSICOES_INFO[posicao];
  return (
    <Badge variant={POSITION_VARIANTS[posicao]} className={className}>
      <span className="font-bold">{info.codigo}</span>
      {!compact && <span className="font-medium">· {info.nome}</span>}
    </Badge>
  );
}

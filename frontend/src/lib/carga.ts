import type { PosicaoJogador, RiskTier, TipoTreino } from '@/types/api';

export const MULTIPLICADORES: Record<TipoTreino, number> = {
  F: 1.5,
  T: 1.2,
  E: 1.0,
};

export const TIPOS_TREINO_INFO: Record<
  TipoTreino,
  { codigo: TipoTreino; nome: string; multiplicador: number; multiplicadorTexto: string; descricao: string }
> = {
  F: {
    codigo: 'F',
    nome: 'Físico',
    multiplicador: 1.5,
    multiplicadorTexto: '× 1,5',
    descricao: 'Força, resistência e condicionamento',
  },
  T: {
    codigo: 'T',
    nome: 'Técnico',
    multiplicador: 1.2,
    multiplicadorTexto: '× 1,2',
    descricao: 'Fundamentos, passes e finalizações',
  },
  E: {
    codigo: 'E',
    nome: 'Estratégico',
    multiplicador: 1.0,
    multiplicadorTexto: '× 1,0',
    descricao: 'Tática coletiva e bola parada',
  },
};

export const POSICOES_INFO: Record<PosicaoJogador, { codigo: PosicaoJogador; nome: string; sigla: string }> = {
  G: { codigo: 'G', nome: 'Goleiro', sigla: 'GOL' },
  Z: { codigo: 'Z', nome: 'Zagueiro', sigla: 'ZAG' },
  M: { codigo: 'M', nome: 'Meio-campo', sigla: 'MEI' },
  A: { codigo: 'A', nome: 'Atacante', sigla: 'ATA' },
};

/**
 * Espelho didático da função `calcularCarga()` do backend (`src/services/treinoService.js`)
 * para pré-visualização em tempo real antes do envio.
 */
export function calcularCargaPreview(
  duracaoMin: number,
  intensidade: number,
  tipo: TipoTreino,
): number {
  const multiplicador = MULTIPLICADORES[tipo];
  if (
    !multiplicador ||
    !Number.isFinite(duracaoMin) ||
    duracaoMin <= 0 ||
    !Number.isFinite(intensidade) ||
    intensidade < 1 ||
    intensidade > 10
  ) {
    return 0;
  }
  const carga = (duracaoMin / 10) * intensidade * multiplicador;
  return Number(carga.toFixed(2));
}

/**
 * Classificação estrita alinhada ao backend:
 * somente `cargaSemanal > limite` caracteriza RISCO DE SOBRECARGA;
 * empate exato (`=== limite`) permanece DENTRO DO LIMITE (faixa preventiva âmbar).
 */
export function classificarRisco(cargaSemanal: number, limiteCargaSemanal: number): RiskTier {
  if (limiteCargaSemanal <= 0) {
    return cargaSemanal > 0 ? 'risco' : 'baixo';
  }
  if (cargaSemanal > limiteCargaSemanal) {
    return 'risco';
  }
  if (cargaSemanal >= 0.8 * limiteCargaSemanal) {
    return 'proximo';
  }
  return 'baixo';
}

export function formatarPontos(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatarPercentual(cargaSemanal: number, limite: number): number {
  if (limite <= 0) return 0;
  return Math.round((cargaSemanal / limite) * 100);
}

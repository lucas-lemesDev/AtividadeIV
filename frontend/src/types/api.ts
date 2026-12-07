export type PosicaoJogador = 'G' | 'Z' | 'M' | 'A';

export type TipoTreino = 'F' | 'T' | 'E';

export type StatusRisco = 'DENTRO DO LIMITE' | 'RISCO DE SOBRECARGA';

export type RiskTier = 'baixo' | 'proximo' | 'risco';

export interface Jogador {
  id: number;
  nome: string;
  posicao: PosicaoJogador;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CriarJogadorPayload {
  nome: string;
  posicao: PosicaoJogador;
  ativo?: boolean;
}

export interface AtualizarJogadorPayload {
  nome: string;
  posicao: PosicaoJogador;
}

export interface DesativarJogadorResponse {
  mensagem: string;
  jogador: Jogador;
}

export interface Configuracao {
  id: number;
  cargaMaximaSemanal: number;
  dataVigencia: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AtualizarConfiguracaoPayload {
  cargaMaximaSemanal: number;
  dataVigencia?: string | null;
}

export interface TreinoJogadorResumo {
  id: number;
  nome: string;
  posicao: PosicaoJogador;
  ativo: boolean;
}

export interface Treino {
  id: number;
  codigo: string;
  jogadorId: number;
  dataTreino: string;
  tipo: TipoTreino;
  duracaoMin: number;
  intensidade: number;
  carga: number;
  createdAt: string;
  updatedAt: string;
  jogador?: TreinoJogadorResumo;
}

export interface RegistrarTreinoPayload {
  codigo: string;
  jogadorId: number;
  dataTreino: string;
  tipo: TipoTreino;
  duracaoMin: number;
  intensidade: number;
}

export interface ExcluirTreinoResponse {
  mensagem: string;
}

export interface FiltrosTreino {
  jogadorId?: number;
  tipo?: TipoTreino;
  dataInicio?: string;
  dataFim?: string;
}

export interface RelatorioPeriodo {
  dataReferencia: string;
  inicioSemana: string;
  fimSemana: string;
}

export interface RelatorioJogadorItem {
  jogadorId: number;
  nome: string;
  posicao: PosicaoJogador;
  quantidadeTreinos: number;
  cargaSemanal: number;
  statusRisco: StatusRisco;
}

export interface RelatorioMaiorCargaItem {
  nome: string;
  posicao: PosicaoJogador;
  cargaSemanal: number;
  quantidadeTreinos: number;
}

export interface RelatorioMenorCargaItem {
  nome: string;
  posicao: PosicaoJogador;
  cargaSemanal: number;
}

export interface RelatorioEmpate<T> {
  empate: true;
  atletas: T[];
}

export type RelatorioExtremo<T> = T | RelatorioEmpate<T> | null;

export interface MediaPorTipoItem {
  tipo: TipoTreino;
  quantidadeTreinos: number;
  cargaMedia: number;
}

export interface PorPosicaoItem {
  posicao: PosicaoJogador;
  quantidadeTreinos: number;
  cargaMediaSessao: number;
}

export interface RelatorioSemanal {
  periodo: RelatorioPeriodo;
  criterioRanking: string;
  limiteCargaSemanal: number;
  totalTreinos: number;
  porJogador: RelatorioJogadorItem[];
  maiorCargaSemanal: RelatorioExtremo<RelatorioMaiorCargaItem>;
  menorCargaSemanal: RelatorioExtremo<RelatorioMenorCargaItem>;
  jogadoresEmRisco: number;
  mediaPorTipo: MediaPorTipoItem[];
  porPosicao: PorPosicaoItem[];
  observacao?: string;
}

export interface ApiErrorPayload {
  erro?: string;
  detalhes?: string[];
}

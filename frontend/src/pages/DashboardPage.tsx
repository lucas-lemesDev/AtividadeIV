import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Table2,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TopBar } from '@/components/layout/TopBar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { RiskBadge } from '@/components/shared/RiskBadge';
import { PositionBadge } from '@/components/shared/PositionBadge';
import { LoadProgressBar } from '@/components/shared/LoadProgressBar';
import { EmptyState } from '@/components/shared/EmptyState';
import { useRelatorioSemanal } from '@/hooks/useRelatorio';
import { useConfiguracao } from '@/hooks/useConfiguracao';
import { useTreinos } from '@/hooks/useTreinos';
import { ApiError } from '@/lib/api';
import { formatarPontos, POSICOES_INFO, TIPOS_TREINO_INFO } from '@/lib/carga';
import {
  deslocarDiasISO,
  extrairDataISO,
  formatarPeriodoSemana,
  hojeISO,
  obterSegundaSemanaISO,
} from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { JogadorDetalheAlvo } from '@/components/jogadores/JogadorDetalheSheet';
import type {
  PosicaoJogador,
  RelatorioEmpate,
  RelatorioExtremo,
  TipoTreino,
} from '@/types/api';

interface DashboardPageProps {
  onOpenRegister: (defaults?: { dataTreino?: string }) => void;
  onSelectJogadorDetalhe: (jogador: JogadorDetalheAlvo, contexto?: { inicioSemana: string; fimSemana: string; limite: number }) => void;
}

const TIPO_CORES: Record<TipoTreino, string> = {
  F: '#e11d48',
  T: '#0284c7',
  E: '#4f46e5',
};

const ORDEM_TIPOS: TipoTreino[] = ['F', 'T', 'E'];
const ORDEM_POSICOES: PosicaoJogador[] = ['G', 'Z', 'M', 'A'];

function ehEmpate<T>(extremo: RelatorioExtremo<T>): extremo is RelatorioEmpate<T> {
  return Boolean(extremo && typeof extremo === 'object' && 'empate' in extremo && extremo.empate);
}

function resumirExtremo<T extends { nome: string; cargaSemanal: number }>(
  extremo: RelatorioExtremo<T>,
): { atletasTexto: string; carga: number; empatado: boolean; quantidade: number } | null {
  if (!extremo) return null;
  if (ehEmpate(extremo)) {
    return {
      atletasTexto: extremo.atletas.map((a) => a.nome).join(', '),
      carga: extremo.atletas[0]?.cargaSemanal ?? 0,
      empatado: true,
      quantidade: extremo.atletas.length,
    };
  }
  return {
    atletasTexto: extremo.nome,
    carga: extremo.cargaSemanal,
    empatado: false,
    quantidade: 1,
  };
}

export function DashboardPage({
  onOpenRegister,
  onSelectJogadorDetalhe,
}: DashboardPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const dataParam = searchParams.get('semana');
  const dataValidaParam = dataParam && /^\d{4}-\d{2}-\d{2}$/.test(dataParam) ? dataParam : null;
  const dataReferencia = dataValidaParam ?? obterSegundaSemanaISO(hojeISO());

  const [mostrarTabelaTipos, setMostrarTabelaTipos] = useState(false);
  const [mostrarTabelaPosicoes, setMostrarTabelaPosicoes] = useState(false);

  const { data: config, error: configError } = useConfiguracao();
  const {
    data: relatorio,
    isLoading,
    isError,
    error: relatorioError,
    refetch,
  } = useRelatorioSemanal(dataReferencia);

  // Busca treinos existentes quando a semana está vazia para oferecer atalho real para semanas com dados (ex.: seeder 2026-10-05 / 2026-10-12)
  const semanaVazia = relatorio?.totalTreinos === 0;
  const { data: treinosGerais = [] } = useTreinos(undefined, Boolean(semanaVazia));

  const semanasComDados = useMemo(() => {
    const mapa = new Map<string, { inicio: string; fim: string }>();
    for (const t of treinosGerais) {
      const iso = extrairDataISO(t.dataTreino);
      if (!iso) continue;
      const inicio = obterSegundaSemanaISO(iso);
      if (!mapa.has(inicio)) {
        mapa.set(inicio, { inicio, fim: deslocarDiasISO(inicio, 6) });
      }
    }
    return Array.from(mapa.values()).sort((a, b) => b.inicio.localeCompare(a.inicio));
  }, [treinosGerais]);

  const selecionarSemana = (novaDataISO: string) => {
    const segunda = obterSegundaSemanaISO(novaDataISO);
    setSearchParams({ semana: segunda }, { replace: true });
  };

  const inicioSemanaVisivel = relatorio?.periodo.inicioSemana ?? obterSegundaSemanaISO(dataReferencia);
  const fimSemanaVisivel = relatorio?.periodo.fimSemana ?? deslocarDiasISO(inicioSemanaVisivel, 6);
  const dataHoje = hojeISO();
  const semanaAtualHoje = obterSegundaSemanaISO(dataHoje);
  const estaEmHoje = inicioSemanaVisivel === semanaAtualHoje;
  const dataSugeridaRegistro = estaEmHoje ? dataHoje : inicioSemanaVisivel;

  const semConfiguracao =
    (configError instanceof ApiError && configError.status === 404) ||
    (!config &&
      relatorioError instanceof ApiError &&
      (relatorioError.status === 400 || relatorioError.status === 404));

  const dadosGraficoTipo = useMemo(() => {
    if (!relatorio) return [];
    const mapa = new Map(relatorio.mediaPorTipo.map((item) => [item.tipo, item]));
    return ORDEM_TIPOS.map((codigo) => {
      const registro = mapa.get(codigo);
      return {
        codigo,
        nome: TIPOS_TREINO_INFO[codigo].nome,
        label: `${TIPOS_TREINO_INFO[codigo].nome} (${codigo})`,
        cargaMedia: registro?.cargaMedia ?? 0,
        quantidadeTreinos: registro?.quantidadeTreinos ?? 0,
      };
    });
  }, [relatorio]);

  const dadosGraficoPosicao = useMemo(() => {
    if (!relatorio) return [];
    const mapa = new Map(relatorio.porPosicao.map((item) => [item.posicao, item]));
    return ORDEM_POSICOES.map((codigo) => {
      const registro = mapa.get(codigo);
      return {
        codigo,
        nome: POSICOES_INFO[codigo].nome,
        label: `${codigo} · ${POSICOES_INFO[codigo].nome}`,
        cargaMediaSessao: registro?.cargaMediaSessao ?? 0,
        quantidadeTreinos: registro?.quantidadeTreinos ?? 0,
      };
    });
  }, [relatorio]);

  const maiorResumo = resumirExtremo(relatorio?.maiorCargaSemanal ?? null);
  const menorResumo = resumirExtremo(relatorio?.menorCargaSemanal ?? null);

  return (
    <div className="space-y-5">
      <TopBar
        title="Dashboard Semanal"
        subtitle="Acompanhamento de carga semanal e sinalização didática de sobrecarga."
        action={
          <Button onClick={() => onOpenRegister({ dataTreino: dataSugeridaRegistro })}>
            <Plus className="size-4" aria-hidden="true" />
            <span>Registrar Treino</span>
          </Button>
        }
      />

      {/* Seletor Rápido de Semana */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => selecionarSemana(deslocarDiasISO(inicioSemanaVisivel, -7))}
                aria-label="Semana anterior"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Anterior</span>
              </Button>

              <div className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 min-h-11">
                <Calendar className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span className="tabular-nums text-xs font-bold text-slate-900 sm:text-sm">
                  {formatarPeriodoSemana(inicioSemanaVisivel, fimSemanaVisivel)}
                </span>
                <span className="hidden text-xs font-medium text-slate-500 lg:inline">
                  (Seg–Dom)
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => selecionarSemana(deslocarDiasISO(inicioSemanaVisivel, 7))}
                aria-label="Próxima semana"
              >
                <span className="hidden sm:inline">Próxima</span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 sm:flex-initial">
                <label htmlFor="seletor-data-semana" className="visually-hidden">
                  Escolher data de referência da semana
                </label>
                <input
                  id="seletor-data-semana"
                  type="date"
                  value={dataReferencia}
                  onChange={(e) => {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                      selecionarSemana(e.target.value);
                    }
                  }}
                  aria-label="Escolher data de referência da semana"
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base md:text-sm font-medium text-slate-800 tabular-nums"
                />
              </div>

              <Button
                variant={estaEmHoje ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => selecionarSemana(hojeISO())}
              >
                Hoje
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estados principais */}
      {semConfiguracao ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="Configure o limite máximo semanal"
          description="Para gerar o relatório semanal e classificar o risco de sobrecarga dos atletas, defina primeiro a carga máxima semanal."
          actions={
            <Button asChild>
              <Link to="/configuracao">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                <span>Definir Limite Semanal</span>
              </Link>
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Carregando dashboard semanal">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Erro ao carregar o relatório semanal"
          description={
            relatorioError instanceof ApiError
              ? relatorioError.erro
              : 'Não foi possível carregar os indicadores desta semana.'
          }
          actions={
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : relatorio && relatorio.totalTreinos === 0 ? (
        <div className="space-y-4">
          <EmptyState
            icon={Calendar}
            title={`Nenhum treino registrado em ${formatarPeriodoSemana(inicioSemanaVisivel, fimSemanaVisivel)}`}
            description="Registre uma sessão para esta semana ou navegue diretamente para uma semana que já possui treinos cadastrados."
            actions={
              <>
                <Button onClick={() => onOpenRegister({ dataTreino: dataSugeridaRegistro })}>
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Registrar primeiro treino desta semana</span>
                </Button>
                {semanasComDados.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => selecionarSemana(semanasComDados[0].inicio)}
                  >
                    Ver última semana com treinos (
                    {formatarPeriodoSemana(semanasComDados[0].inicio, semanasComDados[0].fim)})
                  </Button>
                )}
              </>
            }
          />

          {semanasComDados.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
              <span className="font-semibold">Semanas com dados no banco:</span>
              {semanasComDados.slice(0, 4).map((sem) => (
                <button
                  key={sem.inicio}
                  type="button"
                  onClick={() => selecionarSemana(sem.inicio)}
                  className="min-h-11 rounded-full border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer tabular-nums"
                >
                  {formatarPeriodoSemana(sem.inicio, sem.fim)}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        relatorio && (
          <>
            {/* Grid de KPIs (2x2 no mobile, 4 colunas no desktop) */}
            <section aria-label="Indicadores principais da semana" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {/* Total de Treinos */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-600">Total de Treinos</p>
                    <Activity className="size-4 text-emerald-700" aria-hidden="true" />
                  </div>
                  <p className="tabular-nums mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {relatorio.totalTreinos}
                  </p>
                  <p className="tabular-nums mt-1 text-xs text-slate-600">
                    {relatorio.porJogador.length}{' '}
                    {relatorio.porJogador.length === 1 ? 'atleta ativo na semana' : 'atletas na semana'}
                  </p>
                </CardContent>
              </Card>

              {/* Jogadores em Risco */}
              <Card
                className={cn(
                  relatorio.jogadoresEmRisco > 0
                    ? 'border-rose-200 bg-rose-50/70'
                    : 'border-emerald-200 bg-emerald-50/60',
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        'text-xs font-semibold',
                        relatorio.jogadoresEmRisco > 0 ? 'text-rose-900' : 'text-emerald-900',
                      )}
                    >
                      Jogadores em Risco
                    </p>
                    {relatorio.jogadoresEmRisco > 0 ? (
                      <AlertTriangle className="size-4 text-rose-700" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="size-4 text-emerald-700" aria-hidden="true" />
                    )}
                  </div>
                  <p
                    className={cn(
                      'tabular-nums mt-2 font-display text-2xl font-extrabold sm:text-3xl',
                      relatorio.jogadoresEmRisco > 0 ? 'text-rose-950' : 'text-emerald-950',
                    )}
                  >
                    {relatorio.jogadoresEmRisco}
                  </p>
                  <p
                    className={cn(
                      'mt-1 text-xs font-medium',
                      relatorio.jogadoresEmRisco > 0 ? 'text-rose-800' : 'text-emerald-800',
                    )}
                  >
                    {relatorio.jogadoresEmRisco > 0
                      ? 'Acima do teto semanal'
                      : 'Todo elenco dentro do limite'}
                  </p>
                </CardContent>
              </Card>

              {/* Limite Vigente */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-600">Limite Vigente</p>
                    <SlidersHorizontal className="size-4 text-slate-500" aria-hidden="true" />
                  </div>
                  <p className="tabular-nums mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {formatarPontos(relatorio.limiteCargaSemanal)}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="text-xs text-slate-600 whitespace-nowrap">pts / semana</span>
                    <Link
                      to="/configuracao"
                      className="inline-flex min-h-11 -my-2.5 items-center px-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap underline-offset-4 hover:underline"
                    >
                      Ajustar
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Extremos (Maior e Menor Carga com tratamento explícito de empate) */}
              <Card className="col-span-2 lg:col-span-1">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-600">Extremos da Semana</p>
                    <Trophy className="size-4 text-amber-600" aria-hidden="true" />
                  </div>

                  {maiorResumo && (
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <ArrowUpRight className="size-3.5 text-rose-700" aria-hidden="true" />
                          Maior{maiorResumo.empatado ? ` (empate ${maiorResumo.quantidade})` : ''}
                        </span>
                        <span className="tabular-nums font-bold text-slate-900">
                          {formatarPontos(maiorResumo.carga)} pts
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-700">
                        {maiorResumo.atletasTexto}
                      </p>
                    </div>
                  )}

                  {menorResumo && (
                    <div className="border-t border-slate-100 pt-2 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <ArrowDownRight className="size-3.5 text-emerald-700" aria-hidden="true" />
                          Menor{menorResumo.empatado ? ` (empate ${menorResumo.quantidade})` : ''}
                        </span>
                        <span className="tabular-nums font-bold text-slate-900">
                          {formatarPontos(menorResumo.carga)} pts
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-700">
                        {menorResumo.atletasTexto}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Ranking Semanal por Jogador */}
            <section aria-labelledby="ranking-semanal-titulo" className="space-y-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="ranking-semanal-titulo"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    Carga Semanal por Atleta
                  </h2>
                  <p className="text-xs text-slate-600">{relatorio.criterioRanking}</p>
                </div>
                <p className="text-xs font-medium text-slate-600">
                  Toque em um atleta para abrir o histórico completo
                </p>
              </div>

              {/* Cards Mobile (< 768px) */}
              <ul className="space-y-3 md:hidden">
                {relatorio.porJogador.map((item, idx) => (
                  <li key={item.jogadorId}>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectJogadorDetalhe(
                          {
                            id: item.jogadorId,
                            nome: item.nome,
                            posicao: item.posicao,
                          },
                          {
                            inicioSemana: relatorio.periodo.inicioSemana,
                            fimSemana: relatorio.periodo.fimSemana,
                            limite: relatorio.limiteCargaSemanal,
                          },
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-emerald-300 hover:bg-slate-50/70 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums text-xs font-bold text-slate-500">
                              #{idx + 1}
                            </span>
                            <span className="font-display text-base font-bold text-slate-900">
                              {item.nome}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <PositionBadge posicao={item.posicao} />
                            <span className="tabular-nums text-xs font-medium text-slate-600">
                              {item.quantidadeTreinos}{' '}
                              {item.quantidadeTreinos === 1 ? 'treino' : 'treinos'}
                            </span>
                          </div>
                        </div>

                        <ChevronRight
                          className="mt-1 size-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-3 space-y-2.5">
                        <LoadProgressBar
                          cargaSemanal={item.cargaSemanal}
                          limiteCargaSemanal={relatorio.limiteCargaSemanal}
                          nomeJogador={item.nome}
                        />
                        <div>
                          <RiskBadge
                            cargaSemanal={item.cargaSemanal}
                            limiteCargaSemanal={relatorio.limiteCargaSemanal}
                          />
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>

              {/* Tabela Desktop (>= 768px) */}
              <Card className="hidden md:block">
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="ranking-semanal-titulo"
                  className="overflow-x-auto rounded-xl"
                >
                  <table className="w-full border-collapse text-left text-sm">
                    <caption className="visually-hidden">
                      Ranking semanal de carga acumulada por atleta
                    </caption>
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                      <tr>
                        <th scope="col" className="px-4 py-3.5">
                          Pos.
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                          Atleta
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                          Posição
                        </th>
                        <th scope="col" className="px-4 py-3.5 text-center">
                          Sessões
                        </th>
                        <th scope="col" className="px-4 py-3.5 min-w-56">
                          Progresso vs. Limite
                        </th>
                        <th scope="col" className="px-4 py-3.5">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {relatorio.porJogador.map((item, idx) => (
                        <tr
                          key={item.jogadorId}
                          className="transition-colors hover:bg-slate-50"
                        >
                          <td className="tabular-nums px-4 py-3 font-bold text-slate-500">
                            #{idx + 1}
                          </td>
                          <th scope="row" className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectJogadorDetalhe(
                                  {
                                    id: item.jogadorId,
                                    nome: item.nome,
                                    posicao: item.posicao,
                                  },
                                  {
                                    inicioSemana: relatorio.periodo.inicioSemana,
                                    fimSemana: relatorio.periodo.fimSemana,
                                    limite: relatorio.limiteCargaSemanal,
                                  },
                                )
                              }
                              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-slate-900 hover:text-emerald-800 cursor-pointer"
                            >
                              <span>{item.nome}</span>
                              <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
                            </button>
                          </th>
                          <td className="px-4 py-3">
                            <PositionBadge posicao={item.posicao} />
                          </td>
                          <td className="tabular-nums px-4 py-3 text-center font-semibold text-slate-700">
                            {item.quantidadeTreinos}
                          </td>
                          <td className="px-4 py-3">
                            <LoadProgressBar
                              cargaSemanal={item.cargaSemanal}
                              limiteCargaSemanal={relatorio.limiteCargaSemanal}
                              nomeJogador={item.nome}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <RiskBadge
                              cargaSemanal={item.cargaSemanal}
                              limiteCargaSemanal={relatorio.limiteCargaSemanal}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </section>

            {/* Gráficos Recharts Responsivos */}
            <section
              aria-label="Análise gráfica semanal"
              className="grid grid-cols-1 gap-5 lg:grid-cols-2"
            >
              {/* Gráfico 1: Média de Carga por Tipo */}
              <Card>
                <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
                  <div>
                    <CardTitle>Média de Carga por Tipo</CardTitle>
                    <CardDescription>
                      Comparativo entre treinos Físico (F), Técnico (T) e Estratégico (E)
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setMostrarTabelaTipos((v) => !v)}
                    aria-pressed={mostrarTabelaTipos}
                    aria-label="Alternar exibição em tabela para média por tipo"
                  >
                    <Table2 className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {mostrarTabelaTipos ? 'Gráfico' : 'Tabela'}
                    </span>
                  </Button>
                </CardHeader>
                <CardContent>
                  {mostrarTabelaTipos ? (
                    <div tabIndex={0} role="region" aria-label="Tabela de média de carga por tipo">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th scope="col" className="py-2">Tipo</th>
                            <th scope="col" className="py-2 text-right">Sessões</th>
                            <th scope="col" className="py-2 text-right">Média (pts)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {dadosGraficoTipo.map((row) => (
                            <tr key={row.codigo}>
                              <th scope="row" className="py-2.5 font-semibold text-slate-900">
                                {row.label}
                              </th>
                              <td className="tabular-nums py-2.5 text-right text-slate-700">
                                {row.quantidadeTreinos}
                              </td>
                              <td className="tabular-nums py-2.5 text-right font-bold text-slate-900">
                                {formatarPontos(row.cargaMedia)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <figure>
                      <div className="h-64 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={dadosGraficoTipo}
                            margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                              dataKey="nome"
                              interval={0}
                              tick={{ fill: '#334155', fontSize: 12 }}
                              axisLine={{ stroke: '#cbd5e1' }}
                              tickLine={false}
                            />
                            <YAxis
                              tick={{ fill: '#475569', fontSize: 12 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip
                              cursor={{ fill: '#f1f5f9' }}
                              content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload as (typeof dadosGraficoTipo)[number];
                                return (
                                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
                                    <p className="font-bold text-slate-900">{d.label}</p>
                                    <p className="tabular-nums mt-1 text-slate-700">
                                      Média: <strong>{formatarPontos(d.cargaMedia)} pts</strong>
                                    </p>
                                    <p className="tabular-nums text-slate-600">
                                      Sessões: <strong>{d.quantidadeTreinos}</strong>
                                    </p>
                                  </div>
                                );
                              }}
                            />
                            <Bar dataKey="cargaMedia" name="Carga média (pts)" radius={[8, 8, 0, 0]}>
                              {dadosGraficoTipo.map((entry) => (
                                <Cell key={entry.codigo} fill={TIPO_CORES[entry.codigo]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <figcaption className="mt-2 text-xs text-slate-500">
                        Passe o cursor ou alterne para Tabela para consultar sessões e média exata.
                      </figcaption>
                    </figure>
                  )}
                </CardContent>
              </Card>

              {/* Gráfico 2: Treinos e Carga Média por Posição */}
              <Card>
                <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
                  <div>
                    <CardTitle>Carga Média e Sessões por Posição</CardTitle>
                    <CardDescription>
                      Distribuição entre Goleiro (G), Zagueiro (Z), Meio (M) e Atacante (A)
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setMostrarTabelaPosicoes((v) => !v)}
                    aria-pressed={mostrarTabelaPosicoes}
                    aria-label="Alternar exibição em tabela para métricas por posição"
                  >
                    <Table2 className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {mostrarTabelaPosicoes ? 'Gráfico' : 'Tabela'}
                    </span>
                  </Button>
                </CardHeader>
                <CardContent>
                  {mostrarTabelaPosicoes ? (
                    <div tabIndex={0} role="region" aria-label="Tabela de métricas por posição">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th scope="col" className="py-2">Posição</th>
                            <th scope="col" className="py-2 text-right">Treinos</th>
                            <th scope="col" className="py-2 text-right">Média/sessão (pts)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {dadosGraficoPosicao.map((row) => (
                            <tr key={row.codigo}>
                              <th scope="row" className="py-2.5 font-semibold text-slate-900">
                                {row.label}
                              </th>
                              <td className="tabular-nums py-2.5 text-right text-slate-700">
                                {row.quantidadeTreinos}
                              </td>
                              <td className="tabular-nums py-2.5 text-right font-bold text-slate-900">
                                {formatarPontos(row.cargaMediaSessao)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <figure>
                      <div className="h-64 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={dadosGraficoPosicao}
                            margin={{ top: 10, right: 6, left: -12, bottom: 4 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                              dataKey="codigo"
                              tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                              axisLine={{ stroke: '#cbd5e1' }}
                              tickLine={false}
                            />
                            <YAxis
                              yAxisId="carga"
                              tick={{ fill: '#475569', fontSize: 12 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis
                              yAxisId="qtd"
                              orientation="right"
                              allowDecimals={false}
                              tick={{ fill: '#64748b', fontSize: 12 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip
                              cursor={{ fill: '#f1f5f9' }}
                              content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload as (typeof dadosGraficoPosicao)[number];
                                return (
                                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
                                    <p className="font-bold text-slate-900">{d.label}</p>
                                    <p className="tabular-nums mt-1 text-emerald-800">
                                      Carga média/sessão:{' '}
                                      <strong>{formatarPontos(d.cargaMediaSessao)} pts</strong>
                                    </p>
                                    <p className="tabular-nums text-slate-700">
                                      Treinos: <strong>{d.quantidadeTreinos}</strong>
                                    </p>
                                  </div>
                                );
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Bar
                              yAxisId="carga"
                              dataKey="cargaMediaSessao"
                              name="Carga média (pts)"
                              fill="#047857"
                              radius={[6, 6, 0, 0]}
                            />
                            <Bar
                              yAxisId="qtd"
                              dataKey="quantidadeTreinos"
                              name="Qtd. treinos"
                              fill="#94a3b8"
                              radius={[6, 6, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <figcaption className="mt-2 text-xs text-slate-500">
                        Comparativo entre carga média por sessão (eixo esquerdo) e volume de
                        treinos (eixo direito).
                      </figcaption>
                    </figure>
                  )}
                </CardContent>
              </Card>
            </section>
          </>
        )
      )}
    </div>
  );
}

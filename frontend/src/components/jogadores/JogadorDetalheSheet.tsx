import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Flame,
  Plus,
  Trash2,
  UserCheck,
  UserMinus,
  UserX,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PositionBadge } from '@/components/shared/PositionBadge';
import { TrainingTypeBadge } from '@/components/shared/TrainingTypeBadge';
import { RiskBadge } from '@/components/shared/RiskBadge';
import { LoadProgressBar } from '@/components/shared/LoadProgressBar';
import { EmptyState } from '@/components/shared/EmptyState';
import { useDesativarJogador, useJogadores } from '@/hooks/useJogadores';
import { useConfiguracao } from '@/hooks/useConfiguracao';
import { useExcluirTreino, useTreinosPorJogador } from '@/hooks/useTreinos';
import { ApiError } from '@/lib/api';
import { formatarPontos } from '@/lib/carga';
import { extrairDataISO, formatarDataBR, formatarPeriodoSemana } from '@/lib/dates';
import type { PosicaoJogador, Treino } from '@/types/api';

export interface JogadorDetalheAlvo {
  id: number;
  nome: string;
  posicao: PosicaoJogador;
  ativo?: boolean;
}

interface JogadorDetalheSheetProps {
  jogador: JogadorDetalheAlvo | null;
  inicioSemana?: string;
  fimSemana?: string;
  limiteCargaSemanal?: number;
  onClose: () => void;
  onRegisterForJogador?: (jogadorId: number) => void;
}

export function JogadorDetalheSheet({
  jogador,
  inicioSemana,
  fimSemana,
  limiteCargaSemanal,
  onClose,
  onRegisterForJogador,
}: JogadorDetalheSheetProps) {
  const jogadorId = jogador?.id ?? null;

  const { data: todosJogadores = [] } = useJogadores();
  const { data: config } = useConfiguracao();
  const {
    data: treinos = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTreinosPorJogador(jogadorId);

  const desativarMutation = useDesativarJogador();
  const excluirTreinoMutation = useExcluirTreino();

  const [confirmarDesativacao, setConfirmarDesativacao] = useState(false);
  const [treinoParaExcluir, setTreinoParaExcluir] = useState<Treino | null>(null);

  const jogadorCompleto = useMemo(() => {
    if (!jogador) return null;
    const encontrado = todosJogadores.find((j) => j.id === jogador.id);
    return encontrado ?? { ...jogador, ativo: jogador.ativo ?? true };
  }, [jogador, todosJogadores]);

  const limiteVigente = limiteCargaSemanal ?? config?.cargaMaximaSemanal ?? null;

  const resumo = useMemo(() => {
    const cargaTotalHistorica = treinos.reduce((acc, t) => acc + t.carga, 0);

    const treinosSemana =
      inicioSemana && fimSemana
        ? treinos.filter((t) => {
            const iso = extrairDataISO(t.dataTreino);
            return iso >= inicioSemana && iso <= fimSemana;
          })
        : [];

    const cargaSemana = Number(
      treinosSemana.reduce((acc, t) => acc + t.carga, 0).toFixed(2),
    );

    return {
      totalSessoes: treinos.length,
      cargaTotalHistorica: Number(cargaTotalHistorica.toFixed(2)),
      sessoesSemana: treinosSemana.length,
      cargaSemana,
    };
  }, [treinos, inicioSemana, fimSemana]);

  const handleDesativar = async () => {
    if (!jogadorCompleto) return;
    try {
      const resp = await desativarMutation.mutateAsync(jogadorCompleto.id);
      toast.success(resp.mensagem);
      setConfirmarDesativacao(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.erro : 'Erro ao desativar atleta.');
    }
  };

  const handleExcluirTreino = async () => {
    if (!treinoParaExcluir) return;
    try {
      const resp = await excluirTreinoMutation.mutateAsync(treinoParaExcluir.codigo);
      toast.success(resp.mensagem);
      setTreinoParaExcluir(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.erro : 'Erro ao excluir treino.');
    }
  };

  return (
    <>
      <Sheet open={Boolean(jogador)} onOpenChange={(open) => !open && onClose()}>
        <SheetContent mode="fullscreen-mobile" aria-describedby={undefined}>
          {jogadorCompleto && (
            <div className="flex h-full min-h-0 flex-col">
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <SheetTitle>{jogadorCompleto.nome}</SheetTitle>
                  <PositionBadge posicao={jogadorCompleto.posicao} />
                  {jogadorCompleto.ativo ? (
                    <Badge variant="emerald">
                      <UserCheck className="size-3.5" aria-hidden="true" />
                      <span>Ativo</span>
                    </Badge>
                  ) : (
                    <Badge variant="default">
                      <UserX className="size-3.5" aria-hidden="true" />
                      <span>Desativado</span>
                    </Badge>
                  )}
                </div>
                <SheetDescription>
                  Histórico individual de sessões e acompanhamento de carga semanal.
                </SheetDescription>
              </SheetHeader>

              <SheetBody className="space-y-5">
                {/* Resumo da Semana (quando contextualizado a uma semana) */}
                {inicioSemana && fimSemana && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                          Carga na semana ({formatarPeriodoSemana(inicioSemana, fimSemana)})
                        </p>
                        <p className="tabular-nums text-xs text-slate-600">
                          {resumo.sessoesSemana}{' '}
                          {resumo.sessoesSemana === 1 ? 'sessão' : 'sessões'} nesta semana
                        </p>
                      </div>
                      {limiteVigente !== null && (
                        <RiskBadge
                          cargaSemanal={resumo.cargaSemana}
                          limiteCargaSemanal={limiteVigente}
                        />
                      )}
                    </div>

                    {limiteVigente !== null ? (
                      <LoadProgressBar
                        cargaSemanal={resumo.cargaSemana}
                        limiteCargaSemanal={limiteVigente}
                        nomeJogador={jogadorCompleto.nome}
                      />
                    ) : (
                      <p className="tabular-nums font-display text-xl font-bold text-slate-900">
                        {formatarPontos(resumo.cargaSemana)} pts
                      </p>
                    )}
                  </div>
                )}

                {/* Resumo Geral do Histórico */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <p className="text-xs font-medium text-slate-600">Total de sessões</p>
                    <p className="tabular-nums mt-1 font-display text-xl font-bold text-slate-900">
                      {resumo.totalSessoes}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <p className="text-xs font-medium text-slate-600">Carga acumulada</p>
                    <p className="tabular-nums mt-1 font-display text-xl font-bold text-slate-900">
                      {formatarPontos(resumo.cargaTotalHistorica)}{' '}
                      <span className="text-xs font-semibold text-slate-600">pts</span>
                    </p>
                  </div>
                </div>

                {/* Lista Cronológica */}
                <section aria-labelledby="historico-atleta-titulo" className="space-y-3">
                  <h2
                    id="historico-atleta-titulo"
                    className="font-display text-sm font-bold uppercase tracking-wide text-slate-700"
                  >
                    Histórico de Treinos
                  </h2>

                  {isLoading ? (
                    <div className="space-y-2.5" aria-busy="true">
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                  ) : isError ? (
                    <EmptyState
                      icon={AlertTriangle}
                      title="Erro ao carregar histórico"
                      description={
                        error instanceof ApiError
                          ? error.erro
                          : 'Não foi possível buscar as sessões do atleta.'
                      }
                      actions={
                        <Button variant="outline" size="sm" onClick={() => void refetch()}>
                          Tentar novamente
                        </Button>
                      }
                    />
                  ) : treinos.length === 0 ? (
                    <EmptyState
                      icon={Calendar}
                      title="Nenhum treino registrado"
                      description="Este atleta ainda não possui sessões registradas no histórico."
                    />
                  ) : (
                    <ul className="space-y-2.5">
                      {treinos.map((treino) => (
                        <li
                          key={treino.codigo}
                          className="rounded-xl border border-slate-200 bg-white p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-slate-700">
                                  {treino.codigo}
                                </span>
                                <TrainingTypeBadge tipo={treino.tipo} showMultiplier />
                              </div>

                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="size-3.5 text-slate-400" aria-hidden="true" />
                                  {formatarDataBR(treino.dataTreino)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="size-3.5 text-slate-400" aria-hidden="true" />
                                  {treino.duracaoMin} min
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Flame className="size-3.5 text-slate-400" aria-hidden="true" />
                                  Int. {treino.intensidade}/10
                                </span>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <span className="tabular-nums font-display text-base font-extrabold text-slate-900">
                                {formatarPontos(treino.carga)}{' '}
                                <span className="text-xs font-semibold text-slate-500">pts</span>
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                                onClick={() => setTreinoParaExcluir(treino)}
                                aria-label={`Excluir treino ${treino.codigo}`}
                              >
                                <Trash2 className="size-4" aria-hidden="true" />
                              </Button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </SheetBody>

              <SheetFooter className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                {jogadorCompleto.ativo ? (
                  <Button
                    variant="outline"
                    className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    onClick={() => setConfirmarDesativacao(true)}
                  >
                    <UserMinus className="size-4" aria-hidden="true" />
                    <span>Desativar atleta</span>
                  </Button>
                ) : (
                  <p className="text-xs text-slate-600">
                    Atleta desativado (novos treinos bloqueados).
                  </p>
                )}

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button variant="outline" onClick={onClose}>
                    Fechar
                  </Button>
                  {jogadorCompleto.ativo && onRegisterForJogador && (
                    <Button
                      onClick={() => {
                        const id = jogadorCompleto.id;
                        onClose();
                        onRegisterForJogador(id);
                      }}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Registrar Treino</span>
                    </Button>
                  )}
                </div>
              </SheetFooter>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Confirmação de Desativação Segura */}
      <AlertDialog
        open={confirmarDesativacao}
        onOpenChange={(isOpen) => {
          if (!isOpen && !desativarMutation.isPending) setConfirmarDesativacao(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desativar {jogadorCompleto?.nome}?</AlertDialogTitle>
            <AlertDialogDescription>
              Desativar o atleta impede o registro de novos treinos, mas preserva todo o
              histórico de sessões. Esta ação não pode ser desfeita pela interface.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={desativarMutation.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleDesativar();
              }}
              disabled={desativarMutation.isPending}
            >
              {desativarMutation.isPending ? 'Desativando...' : 'Confirmar desativação'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmação de Exclusão de Treino */}
      <AlertDialog
        open={Boolean(treinoParaExcluir)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !excluirTreinoMutation.isPending) setTreinoParaExcluir(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir sessão {treinoParaExcluir?.codigo}?</AlertDialogTitle>
            <AlertDialogDescription>
              {treinoParaExcluir && jogadorCompleto && (
                <>
                  Sessão de <strong>{jogadorCompleto.nome}</strong> registrada em{' '}
                  <strong className="tabular-nums">
                    {formatarDataBR(treinoParaExcluir.dataTreino)}
                  </strong>{' '}
                  ({formatarPontos(treinoParaExcluir.carga)} pts). Esta exclusão recalculará a carga
                  semanal imediatamente.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={excluirTreinoMutation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleExcluirTreino();
              }}
              disabled={excluirTreinoMutation.isPending}
            >
              {excluirTreinoMutation.isPending ? 'Excluindo...' : 'Confirmar exclusão'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

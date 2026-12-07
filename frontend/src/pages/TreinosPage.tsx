import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Filter,
  Flame,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { TopBar } from '@/components/layout/TopBar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { PositionBadge } from '@/components/shared/PositionBadge';
import { TrainingTypeBadge } from '@/components/shared/TrainingTypeBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useJogadores } from '@/hooks/useJogadores';
import { useExcluirTreino, useTreinos } from '@/hooks/useTreinos';
import { ApiError } from '@/lib/api';
import { formatarPontos, POSICOES_INFO } from '@/lib/carga';
import { extrairDataISO, formatarDataBR } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { JogadorDetalheAlvo } from '@/components/jogadores/JogadorDetalheSheet';
import type { FiltrosTreino, TipoTreino, Treino } from '@/types/api';

interface TreinosPageProps {
  onOpenRegister: () => void;
  onSelectJogadorDetalhe: (jogador: JogadorDetalheAlvo) => void;
}

const TIPO_CHIPS: { value: 'todos' | TipoTreino; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'F', label: 'Físico (F)' },
  { value: 'T', label: 'Técnico (T)' },
  { value: 'E', label: 'Estratégico (E)' },
];

export function TreinosPage({ onOpenRegister, onSelectJogadorDetalhe }: TreinosPageProps) {
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | TipoTreino>('todos');
  const [jogadorFiltro, setJogadorFiltro] = useState<string>('todos');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [mobileFiltrosAbertos, setMobileFiltrosAbertos] = useState(false);
  const [treinoParaExcluir, setTreinoParaExcluir] = useState<Treino | null>(null);

  const filtrosApi: FiltrosTreino = useMemo(() => {
    const f: FiltrosTreino = {};
    if (jogadorFiltro !== 'todos') f.jogadorId = Number(jogadorFiltro);
    if (tipoFiltro !== 'todos') f.tipo = tipoFiltro;
    if (dataInicio && dataFim && dataInicio <= dataFim) {
      f.dataInicio = dataInicio;
      f.dataFim = dataFim;
    }
    return f;
  }, [jogadorFiltro, tipoFiltro, dataInicio, dataFim]);

  const { data: jogadores = [] } = useJogadores();
  const { data: treinosBrutos = [], isLoading, isError, error, refetch } = useTreinos(filtrosApi);
  const excluirMutation = useExcluirTreino();

  // Backend aplica filtro de data somente quando ambos dataInicio e dataFim são enviados;
  // filtramos localmente quando apenas uma extremidade estiver preenchida para não surpreender o usuário.
  const treinos = useMemo(() => {
    if (dataInicio && dataFim) {
      if (dataInicio > dataFim) return [];
      return treinosBrutos;
    }
    if (!dataInicio && !dataFim) return treinosBrutos;
    return treinosBrutos.filter((t) => {
      const iso = extrairDataISO(t.dataTreino);
      if (dataInicio && iso < dataInicio) return false;
      if (dataFim && iso > dataFim) return false;
      return true;
    });
  }, [treinosBrutos, dataInicio, dataFim]);

  const qtdFiltrosSecundarios =
    (jogadorFiltro !== 'todos' ? 1 : 0) + (dataInicio ? 1 : 0) + (dataFim ? 1 : 0);
  const temAlgumFiltro = tipoFiltro !== 'todos' || qtdFiltrosSecundarios > 0;
  const intervaloInvertido = Boolean(dataInicio && dataFim && dataInicio > dataFim);

  const limparFiltros = () => {
    setTipoFiltro('todos');
    setJogadorFiltro('todos');
    setDataInicio('');
    setDataFim('');
  };

  const confirmarExclusao = async () => {
    if (!treinoParaExcluir) return;
    try {
      const resp = await excluirMutation.mutateAsync(treinoParaExcluir.codigo);
      toast.success(resp.mensagem);
      setTreinoParaExcluir(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.erro : 'Não foi possível excluir o treino.');
    }
  };

  return (
    <div className="space-y-5">
      <TopBar
        title="Histórico de Treinos"
        subtitle={
          isLoading
            ? 'Carregando sessões...'
            : `${treinos.length} ${treinos.length === 1 ? 'sessão encontrada' : 'sessões encontradas'}`
        }
        action={
          <Button onClick={onOpenRegister} className="w-full sm:w-auto">
            <Plus className="size-4" aria-hidden="true" />
            <span>Registrar Treino</span>
          </Button>
        }
      />

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <search aria-label="Filtrar histórico de treinos" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label="Filtrar por tipo de treino" className="flex flex-wrap gap-1.5">
                {TIPO_CHIPS.map((chip) => (
                  <button
                    key={chip.value}
                    type="button"
                    aria-pressed={tipoFiltro === chip.value}
                    onClick={() => setTipoFiltro(chip.value)}
                    className={cn(
                      'min-h-11 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                      tipoFiltro === chip.value
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                    )}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                className="md:hidden gap-1.5"
                aria-expanded={mobileFiltrosAbertos}
                aria-controls="filtros-secundarios-treinos"
                onClick={() => setMobileFiltrosAbertos((v) => !v)}
              >
                <Filter className="size-4" aria-hidden="true" />
                <span>Filtrar</span>
                {qtdFiltrosSecundarios > 0 && (
                  <Badge variant="emerald" className="px-1.5 py-0.5 text-[11px] tabular-nums">
                    {qtdFiltrosSecundarios}
                  </Badge>
                )}
                {mobileFiltrosAbertos ? (
                  <ChevronUp className="size-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>

            {/* Filtros secundários (sempre visíveis no desktop, recolhíveis no mobile) */}
            <div
              id="filtros-secundarios-treinos"
              className={cn(
                'grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 md:grid md:grid-cols-12 md:items-end',
                !mobileFiltrosAbertos && 'hidden',
              )}
            >
              <div className="space-y-1.5 md:col-span-5">
                <Label htmlFor="filtro-jogador">Atleta</Label>
                <Select value={jogadorFiltro} onValueChange={setJogadorFiltro}>
                  <SelectTrigger id="filtro-jogador">
                    <SelectValue placeholder="Todos os atletas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os atletas</SelectItem>
                    {jogadores.map((j) => (
                      <SelectItem key={j.id} value={String(j.id)}>
                        {j.nome} · {POSICOES_INFO[j.posicao].codigo}
                        {!j.ativo ? ' (Desativado)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 md:col-span-3">
                <Label htmlFor="filtro-data-inicio">Data inicial</Label>
                <Input
                  id="filtro-data-inicio"
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5 md:col-span-3">
                <Label htmlFor="filtro-data-fim">Data final</Label>
                <Input
                  id="filtro-data-fim"
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="tabular-nums"
                />
              </div>

              <div className="md:col-span-1 flex md:justify-end">
                {temAlgumFiltro && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={limparFiltros}
                    aria-label="Limpar filtros"
                    className="w-full md:w-auto text-slate-600"
                  >
                    <X className="size-4" aria-hidden="true" />
                    <span className="md:sr-only">Limpar filtros</span>
                  </Button>
                )}
              </div>
            </div>

            {intervaloInvertido && (
              <p role="alert" className="text-xs font-medium text-rose-700">
                A data inicial não pode ser posterior à data final.
              </p>
            )}
          </search>
        </CardContent>
      </Card>

      {/* Listagem */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Erro ao carregar histórico de treinos"
          description={
            error instanceof ApiError
              ? error.erro
              : 'Não foi possível consultar as sessões registradas.'
          }
          actions={
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : treinos.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            temAlgumFiltro
              ? 'Nenhuma sessão encontrada com esses filtros'
              : 'Nenhum treino registrado ainda'
          }
          description={
            temAlgumFiltro
              ? 'Experimente limpar os filtros de atleta, tipo ou período para visualizar mais sessões.'
              : 'Registre a primeira sessão de treino para acompanhar carga e risco semanal.'
          }
          actions={
            temAlgumFiltro ? (
              <Button variant="outline" onClick={limparFiltros}>
                Limpar filtros
              </Button>
            ) : (
              <Button onClick={onOpenRegister}>
                <Plus className="size-4" aria-hidden="true" />
                <span>Registrar primeiro treino</span>
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Cards Mobile (< 768px) */}
          <ul className="space-y-3 md:hidden">
            {treinos.map((treino) => (
              <li key={treino.codigo}>
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-600">
                            {treino.codigo}
                          </span>
                          <span className="tabular-nums text-xs text-slate-500">
                            {formatarDataBR(treino.dataTreino)}
                          </span>
                        </div>

                        {treino.jogador ? (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectJogadorDetalhe({
                                id: treino.jogador!.id,
                                nome: treino.jogador!.nome,
                                posicao: treino.jogador!.posicao,
                                ativo: treino.jogador!.ativo,
                              })
                            }
                            className="inline-flex min-h-11 items-center gap-2 text-left font-display text-base font-bold text-slate-900 hover:text-emerald-800 cursor-pointer"
                          >
                            <span>{treino.jogador.nome}</span>
                            <PositionBadge posicao={treino.jogador.posicao} compact />
                          </button>
                        ) : (
                          <p className="font-display text-base font-bold text-slate-900">
                            Atleta #{treino.jogadorId}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <p className="tabular-nums font-display text-lg font-extrabold text-slate-900">
                          {formatarPontos(treino.carga)}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500">pontos</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <TrainingTypeBadge tipo={treino.tipo} />
                        <span className="tabular-nums inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Clock className="size-3.5 text-slate-400" aria-hidden="true" />
                          {treino.duracaoMin}min
                        </span>
                        <span className="tabular-nums inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Flame className="size-3.5 text-slate-400" aria-hidden="true" />
                          Int {treino.intensidade}/10
                        </span>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                        onClick={() => setTreinoParaExcluir(treino)}
                        aria-label={`Excluir treino ${treino.codigo}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        <span>Excluir</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>

          {/* Tabela Desktop (>= 768px) */}
          <Card className="hidden md:block">
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="tabela-treinos-titulo"
              className="overflow-x-auto rounded-xl"
            >
              <table className="w-full border-collapse text-left text-sm">
                <caption id="tabela-treinos-titulo" className="visually-hidden">
                  Lista de sessões de treino registradas
                </caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">
                      Código
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Data
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Atleta
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Tipo
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Duração / Int.
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right">
                      Carga
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {treinos.map((treino) => (
                    <tr key={treino.codigo} className="transition-colors hover:bg-slate-50">
                      <th scope="row" className="px-4 py-3 font-mono text-xs font-bold text-slate-800">
                        {treino.codigo}
                      </th>
                      <td className="tabular-nums px-4 py-3 text-slate-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="size-3.5 text-slate-400" aria-hidden="true" />
                          {formatarDataBR(treino.dataTreino)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {treino.jogador ? (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectJogadorDetalhe({
                                id: treino.jogador!.id,
                                nome: treino.jogador!.nome,
                                posicao: treino.jogador!.posicao,
                                ativo: treino.jogador!.ativo,
                              })
                            }
                            className="inline-flex min-h-11 items-center gap-2 font-semibold text-slate-900 hover:text-emerald-800 cursor-pointer"
                          >
                            <span>{treino.jogador.nome}</span>
                            <PositionBadge posicao={treino.jogador.posicao} compact />
                          </button>
                        ) : (
                          <span>Atleta #{treino.jogadorId}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <TrainingTypeBadge tipo={treino.tipo} />
                      </td>
                      <td className="tabular-nums px-4 py-3 text-slate-700">
                        {treino.duracaoMin} min · Int. {treino.intensidade}/10
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right font-display font-bold text-slate-900">
                        {formatarPontos(treino.carga)} pts
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                          onClick={() => setTreinoParaExcluir(treino)}
                          aria-label={`Excluir treino ${treino.codigo}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          <span>Excluir</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Confirmação de Exclusão */}
      <AlertDialog
        open={Boolean(treinoParaExcluir)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !excluirMutation.isPending) setTreinoParaExcluir(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir treino {treinoParaExcluir?.codigo}?</AlertDialogTitle>
            <AlertDialogDescription>
              {treinoParaExcluir && (
                <>
                  Atleta:{' '}
                  <strong>
                    {treinoParaExcluir.jogador?.nome ?? `#${treinoParaExcluir.jogadorId}`}
                  </strong>
                  . Data:{' '}
                  <strong className="tabular-nums">
                    {formatarDataBR(treinoParaExcluir.dataTreino)}
                  </strong>{' '}
                  ({formatarPontos(treinoParaExcluir.carga)} pts). Esta ação remove a sessão
                  permanentemente e atualiza os indicadores semanais.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={excluirMutation.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void confirmarExclusao();
              }}
              disabled={excluirMutation.isPending}
            >
              {excluirMutation.isPending ? 'Excluindo...' : 'Confirmar exclusão'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

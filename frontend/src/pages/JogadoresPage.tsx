import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  History,
  Pencil,
  Plus,
  Search,
  UserCheck,
  UserMinus,
  Users,
  UserX,
} from 'lucide-react';
import { toast } from 'sonner';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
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
import { EmptyState } from '@/components/shared/EmptyState';
import { JogadorFormSheet } from '@/components/jogadores/JogadorFormSheet';
import { useDesativarJogador, useJogadores } from '@/hooks/useJogadores';
import { ApiError } from '@/lib/api';
import { POSICOES_INFO } from '@/lib/carga';
import { cn } from '@/lib/utils';
import type { Jogador, PosicaoJogador } from '@/types/api';

type StatusFiltro = 'ativos' | 'desativados' | 'todos';
type PosicaoFiltro = 'todas' | PosicaoJogador;

interface JogadoresPageProps {
  onSelectJogadorDetalhe: (jogador: Jogador) => void;
}

const POSICAO_CHIPS: { value: PosicaoFiltro; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'G', label: 'G · Goleiro' },
  { value: 'Z', label: 'Z · Zagueiro' },
  { value: 'M', label: 'M · Meio-campo' },
  { value: 'A', label: 'A · Atacante' },
];

export function JogadoresPage({ onSelectJogadorDetalhe }: JogadoresPageProps) {
  const { data: jogadores = [], isLoading, isError, error, refetch } = useJogadores();
  const desativarMutation = useDesativarJogador();

  const [busca, setBusca] = useState('');
  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>('ativos');
  const [posicaoFiltro, setPosicaoFiltro] = useState<PosicaoFiltro>('todas');

  const [formOpen, setFormOpen] = useState(false);
  const [jogadorEditando, setJogadorEditando] = useState<Jogador | null>(null);
  const [jogadorParaDesativar, setJogadorParaDesativar] = useState<Jogador | null>(null);

  const resumo = useMemo(() => {
    const ativos = jogadores.filter((j) => j.ativo).length;
    const desativados = jogadores.length - ativos;
    return { total: jogadores.length, ativos, desativados };
  }, [jogadores]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return jogadores.filter((j) => {
      if (statusFiltro === 'ativos' && !j.ativo) return false;
      if (statusFiltro === 'desativados' && j.ativo) return false;
      if (posicaoFiltro !== 'todas' && j.posicao !== posicaoFiltro) return false;
      if (termo && !j.nome.toLowerCase().includes(termo)) return false;
      return true;
    });
  }, [jogadores, busca, statusFiltro, posicaoFiltro]);

  const abrirCadastro = () => {
    setJogadorEditando(null);
    setFormOpen(true);
  };

  const abrirEdicao = (jogador: Jogador) => {
    setJogadorEditando(jogador);
    setFormOpen(true);
  };

  const confirmarDesativacao = async () => {
    if (!jogadorParaDesativar) return;
    try {
      const resp = await desativarMutation.mutateAsync(jogadorParaDesativar.id);
      toast.success(resp.mensagem);
      setJogadorParaDesativar(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.erro : 'Não foi possível desativar o atleta.';
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-5">
      <TopBar
        title="Elenco de Jogadores"
        subtitle={
          isLoading
            ? 'Carregando elenco...'
            : `${resumo.ativos} ativos · ${resumo.desativados} desativados`
        }
        action={
          <Button onClick={abrirCadastro} className="w-full sm:w-auto">
            <Plus className="size-4" aria-hidden="true" />
            <span>Novo Atleta</span>
          </Button>
        }
      />

      {/* Busca e Filtros */}
      <Card>
        <CardContent className="p-4">
          <search aria-label="Filtrar elenco" className="space-y-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <label htmlFor="busca-elenco" className="visually-hidden">
                  Buscar atleta por nome
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="busca-elenco"
                  type="search"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar atleta por nome..."
                  className="pl-9"
                />
              </div>

              <div
                role="group"
                aria-label="Filtrar por status do atleta"
                className="flex flex-wrap gap-1.5"
              >
                {(
                  [
                    { value: 'ativos', label: `Ativos (${resumo.ativos})` },
                    { value: 'desativados', label: `Desativados (${resumo.desativados})` },
                    { value: 'todos', label: `Todos (${resumo.total})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={statusFiltro === item.value}
                    onClick={() => setStatusFiltro(item.value)}
                    className={cn(
                      'min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer tabular-nums',
                      statusFiltro === item.value
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              role="group"
              aria-label="Filtrar por posição"
              className="flex flex-wrap items-center gap-1.5"
            >
              {POSICAO_CHIPS.map((chip) => (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={posicaoFiltro === chip.value}
                  onClick={() => setPosicaoFiltro(chip.value)}
                  className={cn(
                    'min-h-11 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                    posicaoFiltro === chip.value
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
                  )}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </search>
        </CardContent>
      </Card>

      {/* Conteúdo */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Carregando lista de atletas">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Erro ao carregar o elenco"
          description={
            error instanceof ApiError
              ? error.erro
              : 'Não foi possível consultar os atletas cadastrados.'
          }
          actions={
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : jogadores.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum atleta cadastrado"
          description="Cadastre o primeiro jogador do elenco para começar a registrar sessões de treino e acompanhar a carga semanal."
          actions={
            <Button onClick={abrirCadastro}>
              <Plus className="size-4" aria-hidden="true" />
              <span>Cadastrar primeiro atleta</span>
            </Button>
          }
        />
      ) : filtrados.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Nenhum atleta encontrado com os filtros atuais"
          description="Ajuste a busca por nome, o status ou a posição selecionada."
          actions={
            <Button
              variant="outline"
              onClick={() => {
                setBusca('');
                setStatusFiltro('todos');
                setPosicaoFiltro('todas');
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <>
          {/* Cards Mobile (< 768px) */}
          <ul className="space-y-3 md:hidden">
            {filtrados.map((jogador) => (
              <li key={jogador.id}>
                <Card className={cn(!jogador.ativo && 'bg-slate-50/75 opacity-90')}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <p className="font-display text-base font-bold text-slate-900">
                          {jogador.nome}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <PositionBadge posicao={jogador.posicao} />
                          {jogador.ativo ? (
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
                      </div>
                      <span className="tabular-nums text-xs font-semibold text-slate-500">
                        #{jogador.id}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => onSelectJogadorDetalhe(jogador)}
                      >
                        <History className="size-4" aria-hidden="true" />
                        <span>Histórico</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => abrirEdicao(jogador)}
                        aria-label={`Editar ${jogador.nome}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        <span>Editar</span>
                      </Button>
                      {jogador.ativo && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                          onClick={() => setJogadorParaDesativar(jogador)}
                          aria-label={`Desativar ${jogador.nome}`}
                        >
                          <UserMinus className="size-4" aria-hidden="true" />
                          <span>Desativar</span>
                        </Button>
                      )}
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
              aria-labelledby="tabela-elenco-titulo"
              className="overflow-x-auto rounded-xl"
            >
              <table className="w-full border-collapse text-left text-sm">
                <caption id="tabela-elenco-titulo" className="visually-hidden">
                  Lista de atletas cadastrados no elenco
                </caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">
                      ID
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Atleta
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Posição
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filtrados.map((jogador) => (
                    <tr
                      key={jogador.id}
                      className={cn(
                        'transition-colors hover:bg-slate-50',
                        !jogador.ativo && 'bg-slate-50/60',
                      )}
                    >
                      <td className="tabular-nums px-4 py-3 font-medium text-slate-500">
                        #{jogador.id}
                      </td>
                      <th scope="row" className="px-4 py-3 font-semibold text-slate-900">
                        {jogador.nome}
                      </th>
                      <td className="px-4 py-3">
                        <PositionBadge posicao={jogador.posicao} />
                      </td>
                      <td className="px-4 py-3">
                        {jogador.ativo ? (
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
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onSelectJogadorDetalhe(jogador)}
                          >
                            <History className="size-4" aria-hidden="true" />
                            <span>Histórico</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => abrirEdicao(jogador)}
                            aria-label={`Editar ${jogador.nome}`}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                            <span>Editar</span>
                          </Button>
                          {jogador.ativo && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                              onClick={() => setJogadorParaDesativar(jogador)}
                              aria-label={`Desativar ${jogador.nome}`}
                            >
                              <UserMinus className="size-4" aria-hidden="true" />
                              <span>Desativar</span>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Form Sheet Cadastro / Edição */}
      <JogadorFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        jogador={jogadorEditando}
      />

      {/* AlertDialog de Desativação Segura */}
      <AlertDialog
        open={Boolean(jogadorParaDesativar)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !desativarMutation.isPending) setJogadorParaDesativar(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Desativar {jogadorParaDesativar?.nome}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {jogadorParaDesativar && (
                <>
                  Posição: <strong>{POSICOES_INFO[jogadorParaDesativar.posicao].nome}</strong>.{' '}
                </>
              )}
              Desativar o atleta impede o registro de novos treinos, mas preserva todo o
              histórico de sessões. Esta ação não pode ser desfeita pela interface.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={desativarMutation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void confirmarDesativacao();
              }}
              disabled={desativarMutation.isPending}
            >
              {desativarMutation.isPending ? 'Desativando...' : 'Confirmar desativação'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

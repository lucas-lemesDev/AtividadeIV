import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Compass,
  Dumbbell,
  Loader2,
  RefreshCw,
  Target,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RiskBadge } from '@/components/shared/RiskBadge';
import { ApiError } from '@/lib/api';
import {
  calcularCargaPreview,
  formatarPontos,
  POSICOES_INFO,
  TIPOS_TREINO_INFO,
} from '@/lib/carga';
import {
  extrairDataISO,
  hojeISO,
  paraPayloadDataTreino,
  sugerirCodigoTreino,
} from '@/lib/dates';
import { useJogadores } from '@/hooks/useJogadores';
import { useConfiguracao } from '@/hooks/useConfiguracao';
import { useRegistrarTreino, useTreinos } from '@/hooks/useTreinos';
import { useRelatorioSemanal } from '@/hooks/useRelatorio';
import { cn } from '@/lib/utils';
import type { TipoTreino } from '@/types/api';

interface RegistrarTreinoSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultJogadorId?: number;
  defaultDataTreino?: string;
}

const DURACOES_RAPIDAS = [30, 45, 60, 75, 90] as const;
const TIPOS: TipoTreino[] = ['F', 'T', 'E'];
const INTENSIDADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const TIPO_ICONS: Record<TipoTreino, typeof Dumbbell> = {
  F: Dumbbell,
  T: Target,
  E: Compass,
};

function descreverIntensidade(valor: number): { label: string; badgeClass: string } {
  if (valor <= 3) return { label: 'Leve', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  if (valor <= 6) return { label: 'Moderada', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' };
  if (valor <= 8) return { label: 'Intensa', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' };
  return { label: 'Máxima', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' };
}

function estiloBotaoIntensidade(valor: number, selected: boolean): string {
  if (!selected) {
    return 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50';
  }
  if (valor <= 3) return 'border-emerald-700 bg-emerald-700 text-white';
  if (valor <= 6) return 'border-sky-700 bg-sky-700 text-white';
  if (valor <= 8) return 'border-amber-600 bg-amber-600 text-white';
  return 'border-rose-700 bg-rose-700 text-white';
}

export function RegistrarTreinoSheet({
  open,
  onOpenChange,
  defaultJogadorId,
  defaultDataTreino,
}: RegistrarTreinoSheetProps) {
  const jogadorFieldId = useId();
  const jogadorErroId = useId();
  const dataFieldId = useId();
  const dataErroId = useId();
  const duracaoFieldId = useId();
  const duracaoHintId = useId();
  const duracaoErroId = useId();
  const codigoFieldId = useId();
  const codigoHintId = useId();
  const codigoErroId = useId();

  const jogadorTriggerRef = useRef<HTMLButtonElement>(null);
  const dataInputRef = useRef<HTMLInputElement>(null);
  const duracaoInputRef = useRef<HTMLInputElement>(null);
  const codigoInputRef = useRef<HTMLInputElement>(null);

  const { data: jogadores = [], isLoading: loadingJogadores } = useJogadores();
  const { data: config } = useConfiguracao();
  const { data: treinosExistentes = [] } = useTreinos(undefined, open);
  const registrarMutation = useRegistrarTreino();

  const [jogadorId, setJogadorId] = useState<string>('');
  const [dataTreino, setDataTreino] = useState<string>(hojeISO());
  const [tipo, setTipo] = useState<TipoTreino>('F');
  const [duracaoInput, setDuracaoInput] = useState<string>('60');
  const [intensidade, setIntensidade] = useState<number>(7);
  const [codigo, setCodigo] = useState<string>('');
  const [codigoManual, setCodigoManual] = useState(false);

  const [touched, setTouched] = useState<{
    jogador?: boolean;
    data?: boolean;
    duracao?: boolean;
    codigo?: boolean;
  }>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverCodigoError, setServerCodigoError] = useState<string | null>(null);

  const { data: relatorioSemana, isFetching: loadingRelatorioSemana } = useRelatorioSemanal(
    dataTreino,
    open && /^\d{4}-\d{2}-\d{2}$/.test(dataTreino),
  );

  const codigosExistentes = useMemo(
    () => treinosExistentes.map((t) => t.codigo),
    [treinosExistentes],
  );

  const jogadoresAtivos = useMemo(() => jogadores.filter((j) => j.ativo), [jogadores]);
  const jogadoresInativos = useMemo(() => jogadores.filter((j) => !j.ativo), [jogadores]);

  useEffect(() => {
    if (!open) return;
    const dataInicial = extrairDataISO(defaultDataTreino) || hojeISO();
    setDataTreino(dataInicial);
    setTipo('F');
    setDuracaoInput('60');
    setIntensidade(7);
    setCodigoManual(false);
    setCodigo(sugerirCodigoTreino(dataInicial, codigosExistentes));
    setTouched({});
    setSubmitted(false);
    setServerError(null);
    setServerCodigoError(null);

    if (defaultJogadorId && jogadoresAtivos.some((j) => j.id === defaultJogadorId)) {
      setJogadorId(String(defaultJogadorId));
    } else if (jogadoresAtivos.length === 1) {
      setJogadorId(String(jogadoresAtivos[0].id));
    } else {
      setJogadorId('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultJogadorId, defaultDataTreino]);

  // Se treinos existentes carregarem logo após abrir e o usuário não editou o código, garante sugestão sem colisão
  useEffect(() => {
    if (open && !codigoManual) {
      setCodigo(sugerirCodigoTreino(dataTreino, codigosExistentes));
    }
  }, [open, dataTreino, codigosExistentes, codigoManual]);

  const duracaoNum = Number(duracaoInput);
  const duracaoValida = Number.isInteger(duracaoNum) && duracaoNum > 0;

  const jogadorErro = !jogadorId ? 'Selecione um atleta ativo.' : null;
  const dataErro = !/^\d{4}-\d{2}-\d{2}$/.test(dataTreino)
    ? 'Informe uma data válida para o treino.'
    : null;
  const duracaoErro =
    duracaoInput.trim() === ''
      ? 'Informe a duração em minutos.'
      : !Number.isInteger(duracaoNum) || duracaoNum <= 0
        ? 'A duração deve ser um número inteiro maior que zero.'
        : null;
  const codigoErro =
    serverCodigoError ||
    (codigo.trim().length === 0 ? 'Informe o código único do treino.' : null);

  const showJogadorErro = Boolean((touched.jogador || submitted) && jogadorErro);
  const showDataErro = Boolean((touched.data || submitted) && dataErro);
  const showDuracaoErro = Boolean((touched.duracao || submitted) && duracaoErro);
  const showCodigoErro = Boolean(serverCodigoError || ((touched.codigo || submitted) && codigoErro));

  const cargaSessao = useMemo(
    () => (duracaoValida ? calcularCargaPreview(duracaoNum, intensidade, tipo) : 0),
    [duracaoValida, duracaoNum, intensidade, tipo],
  );

  const jogadorSelecionadoIdNum = Number(jogadorId);
  const atletaNaSemana = useMemo(() => {
    if (!relatorioSemana || !jogadorSelecionadoIdNum) return null;
    return (
      relatorioSemana.porJogador.find((j) => j.jogadorId === jogadorSelecionadoIdNum) ?? null
    );
  }, [relatorioSemana, jogadorSelecionadoIdNum]);

  const limiteSemanal =
    relatorioSemana?.limiteCargaSemanal ?? config?.cargaMaximaSemanal ?? null;
  const cargaAtualSemana = atletaNaSemana?.cargaSemanal ?? 0;
  const cargaProjetadaSemana = Number((cargaAtualSemana + cargaSessao).toFixed(2));
  const intensidadeInfo = descreverIntensidade(intensidade);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError(null);
    setServerCodigoError(null);

    if (jogadorErro) {
      jogadorTriggerRef.current?.focus();
      return;
    }
    if (dataErro) {
      dataInputRef.current?.focus();
      return;
    }
    if (duracaoErro) {
      duracaoInputRef.current?.focus();
      return;
    }
    if (!codigo.trim()) {
      codigoInputRef.current?.focus();
      return;
    }

    try {
      const criado = await registrarMutation.mutateAsync({
        codigo: codigo.trim(),
        jogadorId: Number(jogadorId),
        dataTreino: paraPayloadDataTreino(dataTreino),
        tipo,
        duracaoMin: duracaoNum,
        intensidade,
      });

      const nomeAtleta =
        jogadoresAtivos.find((j) => j.id === criado.jogadorId)?.nome ?? 'Atleta';
      toast.success(
        `Treino ${criado.codigo} registrado para ${nomeAtleta} (${formatarPontos(criado.carga)} pts).`,
      );
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setServerCodigoError(err.erro);
          codigoInputRef.current?.focus();
          return;
        }
        setServerError(err.detalhes?.length ? err.detalhes.join(' ') : err.erro);
      } else {
        setServerError('Não foi possível registrar o treino. Tente novamente.');
      }
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent mode="fullscreen-mobile" aria-describedby={undefined}>
        <form onSubmit={handleSubmit} noValidate className="flex h-full min-h-0 flex-col">
          <SheetHeader>
            <SheetTitle>Registrar Treino</SheetTitle>
            <SheetDescription>
              Preencha a sessão para calcular a carga e acompanhar o impacto semanal do atleta.
            </SheetDescription>
          </SheetHeader>

          <SheetBody className="space-y-5">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-700" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {/* 1. Seleção de Jogador */}
            <div className="space-y-1.5">
              <Label htmlFor={jogadorFieldId}>
                Atleta <span aria-hidden="true" className="text-rose-700">*</span>
              </Label>
              {!loadingJogadores && jogadoresAtivos.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950">
                  <p className="font-semibold">Nenhum atleta ativo disponível.</p>
                  <p className="mt-1 text-xs text-amber-900">
                    Somente atletas ativos podem receber novos treinos.
                  </p>
                  <Button asChild size="sm" variant="outline" className="mt-2.5">
                    <Link to="/jogadores" onClick={() => onOpenChange(false)}>
                      Ir para Elenco
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <Select
                    value={jogadorId}
                    onValueChange={(value) => {
                      setJogadorId(value);
                      setTouched((prev) => ({ ...prev, jogador: true }));
                    }}
                  >
                    <SelectTrigger
                      ref={jogadorTriggerRef}
                      id={jogadorFieldId}
                      aria-invalid={showJogadorErro ? 'true' : 'false'}
                      aria-describedby={showJogadorErro ? jogadorErroId : undefined}
                    >
                      <SelectValue
                        placeholder={
                          loadingJogadores ? 'Carregando atletas...' : 'Selecione o atleta ativo'
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {jogadoresAtivos.map((j) => (
                        <SelectItem key={j.id} value={String(j.id)}>
                          {j.nome} · {POSICOES_INFO[j.posicao].codigo} ({POSICOES_INFO[j.posicao].nome})
                        </SelectItem>
                      ))}
                      {jogadoresInativos.map((j) => (
                        <SelectItem key={j.id} value={String(j.id)} disabled>
                          {j.nome} · Desativado
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {showJogadorErro && (
                    <p
                      id={jogadorErroId}
                      className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                    >
                      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>{jogadorErro}</span>
                    </p>
                  )}
                </>
              )}
            </div>

            {/* 2. Data + Código */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={dataFieldId}>
                  Data do treino <span aria-hidden="true" className="text-rose-700">*</span>
                </Label>
                <Input
                  ref={dataInputRef}
                  id={dataFieldId}
                  name="dataTreino"
                  type="date"
                  value={dataTreino}
                  onChange={(e) => setDataTreino(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, data: true }))}
                  required
                  aria-invalid={showDataErro ? 'true' : 'false'}
                  aria-describedby={showDataErro ? dataErroId : undefined}
                  className="tabular-nums"
                />
                {showDataErro && (
                  <p
                    id={dataErroId}
                    className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{dataErro}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor={codigoFieldId}>
                    Código único <span aria-hidden="true" className="text-rose-700">*</span>
                  </Label>
                  <button
                    type="button"
                    onClick={() => {
                      setCodigoManual(false);
                      setServerCodigoError(null);
                      setCodigo(sugerirCodigoTreino(dataTreino, codigosExistentes));
                    }}
                    className="inline-flex min-h-11 items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                  >
                    <RefreshCw className="size-3" aria-hidden="true" />
                    <span>Sugerir</span>
                  </button>
                </div>
                <p id={codigoHintId} className="text-xs text-slate-600">
                  Identificador único da sessão (editável).
                </p>
                <Input
                  ref={codigoInputRef}
                  id={codigoFieldId}
                  name="codigo"
                  value={codigo}
                  onChange={(e) => {
                    setCodigoManual(true);
                    setCodigo(e.target.value);
                    if (serverCodigoError) setServerCodigoError(null);
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, codigo: true }))}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="TRN-20261019-001"
                  required
                  aria-invalid={showCodigoErro ? 'true' : 'false'}
                  aria-describedby={showCodigoErro ? `${codigoHintId} ${codigoErroId}` : codigoHintId}
                  className="tabular-nums font-mono text-sm"
                />
                {showCodigoErro && (
                  <p
                    id={codigoErroId}
                    className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{codigoErro}</span>
                  </p>
                )}
              </div>
            </div>

            {/* 3. Tipo de Treino */}
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-slate-800">
                Tipo de treino <span aria-hidden="true" className="text-rose-700">*</span>
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {TIPOS.map((codigoTipo) => {
                  const info = TIPOS_TREINO_INFO[codigoTipo];
                  const Icon = TIPO_ICONS[codigoTipo];
                  const selected = tipo === codigoTipo;
                  return (
                    <label
                      key={codigoTipo}
                      className={cn(
                        'relative flex min-h-20 cursor-pointer flex-col items-start justify-between rounded-xl border p-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-600',
                        selected
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="radio"
                        name="tipoTreino"
                        value={codigoTipo}
                        checked={selected}
                        onChange={() => setTipo(codigoTipo)}
                        className="visually-hidden"
                      />
                      <div className="flex w-full items-center justify-between gap-1">
                        <Icon
                          className={cn(
                            'size-4',
                            selected ? 'text-emerald-700' : 'text-slate-500',
                          )}
                          aria-hidden="true"
                        />
                        {selected && (
                          <Check className="size-4 text-emerald-700" aria-hidden="true" />
                        )}
                      </div>
                      <div className="mt-2">
                        <p className="text-xs font-bold sm:text-sm">
                          {info.nome} ({info.codigo})
                        </p>
                        <p className="tabular-nums text-xs font-semibold text-slate-600">
                          {info.multiplicadorTexto}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* 4. Duração */}
            <div className="space-y-2">
              <Label htmlFor={duracaoFieldId}>
                Duração (minutos) <span aria-hidden="true" className="text-rose-700">*</span>
              </Label>
              <p id={duracaoHintId} className="text-xs text-slate-600">
                Toque em um atalho rápido ou digite qualquer duração inteira maior que zero.
              </p>
              <div className="flex flex-wrap gap-2">
                {DURACOES_RAPIDAS.map((min) => {
                  const ativo = duracaoInput === String(min);
                  return (
                    <button
                      key={min}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => {
                        setDuracaoInput(String(min));
                        setTouched((prev) => ({ ...prev, duracao: true }));
                      }}
                      className={cn(
                        'min-h-11 rounded-lg border px-3.5 py-2 text-sm font-semibold tabular-nums transition-colors cursor-pointer',
                        ativo
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      {min}m
                    </button>
                  );
                })}
              </div>
              <Input
                ref={duracaoInputRef}
                id={duracaoFieldId}
                name="duracaoMin"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={duracaoInput}
                onChange={(e) => setDuracaoInput(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, duracao: true }))}
                placeholder="Ex.: 60"
                required
                aria-invalid={showDuracaoErro ? 'true' : 'false'}
                aria-describedby={
                  showDuracaoErro ? `${duracaoHintId} ${duracaoErroId}` : duracaoHintId
                }
                className="tabular-nums"
              />
              {showDuracaoErro && (
                <p
                  id={duracaoErroId}
                  className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{duracaoErro}</span>
                </p>
              )}
            </div>

            {/* 5. Escala tátil de Intensidade (1-10) */}
            <fieldset className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="text-sm font-semibold text-slate-800">
                  Intensidade (1 a 10) <span aria-hidden="true" className="text-rose-700">*</span>
                </legend>
                <span
                  className={cn(
                    'tabular-nums rounded-full border px-2.5 py-0.5 text-xs font-bold',
                    intensidadeInfo.badgeClass,
                  )}
                >
                  {intensidade}/10 · {intensidadeInfo.label}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                {INTENSIDADES.map((nivel) => {
                  const selected = intensidade === nivel;
                  return (
                    <label
                      key={nivel}
                      className={cn(
                        'flex min-h-11 cursor-pointer items-center justify-center rounded-lg border text-sm font-bold tabular-nums transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-600',
                        estiloBotaoIntensidade(nivel, selected),
                      )}
                    >
                      <input
                        type="radio"
                        name="intensidade"
                        value={nivel}
                        checked={selected}
                        onChange={() => setIntensidade(nivel)}
                        className="visually-hidden"
                      />
                      <span>{nivel}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </SheetBody>

          {/* Rodapé fixo com Live Preview */}
          <SheetFooter className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-600">Carga estimada da sessão</p>
                  <p className="tabular-nums text-[11px] text-slate-500">
                    ({duracaoValida ? duracaoNum : 0} ÷ 10) × {intensidade} ×{' '}
                    {TIPOS_TREINO_INFO[tipo].multiplicador.toFixed(1).replace('.', ',')}
                  </p>
                </div>
                <p className="tabular-nums font-display text-xl font-extrabold text-slate-900">
                  {formatarPontos(cargaSessao)} <span className="text-xs font-semibold">pts</span>
                </p>
              </div>

              {jogadorSelecionadoIdNum > 0 && (
                <div className="border-t border-slate-100 pt-2">
                  {loadingRelatorioSemana ? (
                    <p className="text-xs text-slate-500">
                      Calculando impacto semanal do atleta...
                    </p>
                  ) : limiteSemanal && limiteSemanal > 0 ? (
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="tabular-nums text-xs text-slate-700">
                        Semana: <strong>{formatarPontos(cargaAtualSemana)}</strong> +{' '}
                        <strong>{formatarPontos(cargaSessao)}</strong> ={' '}
                        <strong className="text-slate-900">
                          {formatarPontos(cargaProjetadaSemana)}
                        </strong>{' '}
                        / {formatarPontos(limiteSemanal)} pts
                      </p>
                      <RiskBadge
                        cargaSemanal={cargaProjetadaSemana}
                        limiteCargaSemanal={limiteSemanal}
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-amber-800">
                      Configure o limite semanal em{' '}
                      <Link
                        to="/configuracao"
                        onClick={() => onOpenChange(false)}
                        className="font-semibold underline"
                      >
                        Limite
                      </Link>{' '}
                      para visualizar a projeção de risco.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={registrarMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={registrarMutation.isPending || jogadoresAtivos.length === 0}
                className="gap-2"
              >
                {registrarMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                <span>Salvar Treino</span>
              </Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

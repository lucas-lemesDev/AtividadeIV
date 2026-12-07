import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { TopBar } from '@/components/layout/TopBar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { RiskBadge } from '@/components/shared/RiskBadge';
import { ApiError } from '@/lib/api';
import { formatarPontos } from '@/lib/carga';
import { extrairDataISO, formatarDataBR, hojeISO } from '@/lib/dates';
import { useAtualizarConfiguracao, useConfiguracao } from '@/hooks/useConfiguracao';

export function ConfiguracaoPage() {
  const { data: config, isLoading, isError, error, refetch } = useConfiguracao();
  const atualizarMutation = useAtualizarConfiguracao();

  const limiteId = useId();
  const limiteHintId = useId();
  const limiteErroId = useId();
  const vigenciaId = useId();
  const vigenciaHintId = useId();
  const limiteInputRef = useRef<HTMLInputElement>(null);

  const [cargaInput, setCargaInput] = useState('');
  const [vigenciaInput, setVigenciaInput] = useState(hojeISO());
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const isNotConfigured = error instanceof ApiError && error.status === 404;
  const hasRealFetchError = isError && !isNotConfigured;

  useEffect(() => {
    if (config) {
      setCargaInput(String(config.cargaMaximaSemanal));
      setVigenciaInput(extrairDataISO(config.dataVigencia) || hojeISO());
    } else if (isNotConfigured) {
      setCargaInput('');
      setVigenciaInput(hojeISO());
    }
  }, [config, isNotConfigured]);

  const parsedLimite = Number(cargaInput.replace(',', '.'));
  const limiteValidationMsg =
    cargaInput.trim() === ''
      ? 'Informe um valor para a carga máxima semanal.'
      : !Number.isFinite(parsedLimite) || parsedLimite <= 0
        ? 'A carga máxima semanal deve ser um número maior que zero.'
        : null;

  const showLimiteError = Boolean((touched || submitted) && limiteValidationMsg);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError(null);

    if (limiteValidationMsg) {
      limiteInputRef.current?.focus();
      return;
    }

    try {
      const saved = await atualizarMutation.mutateAsync({
        cargaMaximaSemanal: Number(parsedLimite.toFixed(2)),
        dataVigencia: vigenciaInput || undefined,
      });
      toast.success(
        `Limite semanal atualizado para ${formatarPontos(saved.cargaMaximaSemanal)} pts.`,
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.detalhes?.length ? err.detalhes.join(' ') : err.erro);
      } else {
        setServerError('Não foi possível salvar a configuração.');
      }
    }
  };

  return (
    <div className="space-y-5">
      <TopBar
        title="Limite Máximo Semanal"
        subtitle="Defina o teto de carga usado no relatório semanal e nos indicadores de risco."
      />

      {isLoading ? (
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : hasRealFetchError ? (
        <Card className="border-rose-200 bg-rose-50/70">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-700" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-bold text-rose-950">
                  Erro ao carregar configuração
                </h2>
                <p className="text-sm text-rose-800">
                  {error instanceof ApiError ? error.erro : 'Falha de comunicação com o servidor.'}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Coluna principal: formulário + status atual */}
          <div className="space-y-5 lg:col-span-7">
            {isNotConfigured ? (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
              >
                <AlertCircle
                  className="mt-0.5 size-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold">Nenhuma configuração cadastrada</p>
                  <p className="mt-0.5 text-amber-900">
                    Defina abaixo a carga máxima semanal inicial (ex.: 150,00 pts) para habilitar o
                    Dashboard Semanal e a classificação de risco.
                  </p>
                </div>
              </div>
            ) : (
              config && (
                <Card className="border-emerald-200 bg-emerald-50/50">
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                        <SlidersHorizontal className="size-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                          Limite Vigente
                        </p>
                        <p className="tabular-nums font-display text-2xl font-extrabold text-slate-900">
                          {formatarPontos(config.cargaMaximaSemanal)} pts
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-slate-700">
                      <span className="font-medium text-slate-600">Vigência: </span>
                      <span className="tabular-nums font-semibold text-slate-900">
                        {formatarDataBR(config.dataVigencia)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )
            )}

            <Card>
              <CardHeader>
                <CardTitle>
                  {isNotConfigured ? 'Cadastrar Limite Inicial' : 'Atualizar Limite Semanal'}
                </CardTitle>
                <CardDescription>
                  Alterar o limite recalcula automaticamente o status de risco no Dashboard Semanal.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0 text-rose-700"
                        aria-hidden="true"
                      />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor={limiteId}>
                      Carga máxima semanal (pts){' '}
                      <span aria-hidden="true" className="text-rose-700">
                        *
                      </span>
                    </Label>
                    <p id={limiteHintId} className="text-xs text-slate-600">
                      Valor numérico maior que zero. Referência sugerida do seeder: 150 pontos.
                    </p>
                    <Input
                      ref={limiteInputRef}
                      id={limiteId}
                      name="cargaMaximaSemanal"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0.01"
                      value={cargaInput}
                      onChange={(e) => {
                        setCargaInput(e.target.value);
                        if (serverError) setServerError(null);
                      }}
                      onBlur={() => setTouched(true)}
                      placeholder="Ex.: 150"
                      required
                      aria-invalid={showLimiteError ? 'true' : 'false'}
                      aria-describedby={
                        showLimiteError ? `${limiteHintId} ${limiteErroId}` : limiteHintId
                      }
                      className="tabular-nums"
                    />
                    {showLimiteError && (
                      <p
                        id={limiteErroId}
                        className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                      >
                        <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{limiteValidationMsg}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={vigenciaId}>Data de vigência</Label>
                    <p id={vigenciaHintId} className="text-xs text-slate-600">
                      Data de referência a partir da qual o limite entra em vigor.
                    </p>
                    <Input
                      id={vigenciaId}
                      name="dataVigencia"
                      type="date"
                      value={vigenciaInput}
                      onChange={(e) => setVigenciaInput(e.target.value)}
                      aria-describedby={vigenciaHintId}
                      className="tabular-nums"
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button type="submit" disabled={atualizarMutation.isPending} className="gap-2">
                      {atualizarMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      )}
                      <span>
                        {isNotConfigured ? 'Salvar Configuração Inicial' : 'Atualizar Limite'}
                      </span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Coluna didática: fórmula e regra de risco */}
          <div className="space-y-5 lg:col-span-5">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Calculator className="size-5 text-emerald-700" aria-hidden="true" />
                  <CardTitle>Como a carga é calculada</CardTitle>
                </div>
                <CardDescription>
                  Fórmula aplicada automaticamente em cada sessão registrada.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs sm:text-sm text-slate-900">
                  carga = (duração_min ÷ 10) × intensidade × multiplicador
                </div>
                <ul className="space-y-2 text-xs sm:text-sm">
                  <li className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <span>
                      <strong>F</strong> · Treino Físico
                    </span>
                    <span className="tabular-nums font-bold text-rose-800">× 1,5</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <span>
                      <strong>T</strong> · Treino Técnico
                    </span>
                    <span className="tabular-nums font-bold text-sky-800">× 1,2</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>
                      <strong>E</strong> · Treino Estratégico
                    </span>
                    <span className="tabular-nums font-bold text-indigo-800">× 1,0</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-emerald-700" aria-hidden="true" />
                  <CardTitle>Regra estrita de risco semanal</CardTitle>
                </div>
                <CardDescription>
                  Apenas somas estritamente maiores que o limite sinalizam sobrecarga. Empates
                  exatos permanecem dentro do limite.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5 rounded-xl border border-slate-200 p-3">
                  <p className="text-xs font-semibold text-slate-700">Abaixo de 80% do limite</p>
                  <RiskBadge cargaSemanal={60} limiteCargaSemanal={150} />
                </div>
                <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/30 p-3">
                  <p className="text-xs font-semibold text-slate-700">
                    De 80% até 100% (inclui empate exato com o teto)
                  </p>
                  <RiskBadge cargaSemanal={150} limiteCargaSemanal={150} />
                </div>
                <div className="space-y-1.5 rounded-xl border border-rose-200 bg-rose-50/30 p-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Estritamente maior que o limite (&gt; 100%)
                  </p>
                  <RiskBadge cargaSemanal={150.01} limiteCargaSemanal={150} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ApiError } from '@/lib/api';
import { POSICOES_INFO } from '@/lib/carga';
import { useAtualizarJogador, useCadastrarJogador } from '@/hooks/useJogadores';
import { cn } from '@/lib/utils';
import type { Jogador, PosicaoJogador } from '@/types/api';

interface JogadorFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jogador?: Jogador | null;
}

const POSICOES: PosicaoJogador[] = ['G', 'Z', 'M', 'A'];

export function JogadorFormSheet({ open, onOpenChange, jogador }: JogadorFormSheetProps) {
  const isEditing = Boolean(jogador);
  const nomeId = useId();
  const nomeHintId = useId();
  const nomeErroId = useId();
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState('');
  const [posicao, setPosicao] = useState<PosicaoJogador>('M');
  const [nomeTouched, setNomeTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const cadastrarMutation = useCadastrarJogador();
  const atualizarMutation = useAtualizarJogador();
  const isPending = cadastrarMutation.isPending || atualizarMutation.isPending;

  useEffect(() => {
    if (open) {
      setNome(jogador?.nome ?? '');
      setPosicao(jogador?.posicao ?? 'M');
      setNomeTouched(false);
      setSubmitted(false);
      setServerError(null);
    }
  }, [open, jogador]);

  const nomeTrimmed = nome.trim();
  const nomeValidationMsg =
    nomeTrimmed.length === 0 ? 'Informe o nome completo do atleta.' : null;
  const showNomeError = Boolean((nomeTouched || submitted) && nomeValidationMsg);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError(null);

    if (nomeValidationMsg) {
      nomeInputRef.current?.focus();
      return;
    }

    try {
      if (jogador) {
        await atualizarMutation.mutateAsync({
          id: jogador.id,
          payload: { nome: nomeTrimmed, posicao },
        });
        toast.success(`Dados de ${nomeTrimmed} atualizados.`);
      } else {
        await cadastrarMutation.mutateAsync({
          nome: nomeTrimmed,
          posicao,
          ativo: true,
        });
        toast.success(`Atleta ${nomeTrimmed} cadastrado no elenco.`);
      }
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.detalhes?.length ? error.detalhes.join(' ') : error.erro);
      } else {
        setServerError('Não foi possível salvar os dados do atleta.');
      }
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent mode="fullscreen-mobile" aria-describedby={undefined}>
        <form onSubmit={handleSubmit} noValidate className="flex h-full min-h-0 flex-col">
          <SheetHeader>
            <div className="flex flex-wrap items-center gap-2">
              <SheetTitle>{isEditing ? 'Editar Atleta' : 'Novo Atleta'}</SheetTitle>
              {isEditing && jogador && !jogador.ativo && (
                <Badge variant="outline">Desativado</Badge>
              )}
            </div>
            <SheetDescription>
              {isEditing
                ? 'Atualize nome e posição tática mantendo o histórico preservado.'
                : 'Cadastre um atleta ativo para habilitá-lo no registro de treinos.'}
            </SheetDescription>
          </SheetHeader>

          <SheetBody className="space-y-6">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-700" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {isEditing && jogador && !jogador.ativo && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                Este atleta está desativado. Você pode corrigir nome ou posição, mas não é
                possível reativá-lo nem registrar novos treinos pela interface.
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor={nomeId}>
                Nome completo <span aria-hidden="true" className="text-rose-700">*</span>
              </Label>
              <p id={nomeHintId} className="text-xs text-slate-600">
                Ex.: Bruno Costa, Rafael Silva
              </p>
              <Input
                ref={nomeInputRef}
                id={nomeId}
                name="nome"
                value={nome}
                onChange={(e) => {
                  setNome(e.target.value);
                  if (serverError) setServerError(null);
                }}
                onBlur={() => setNomeTouched(true)}
                placeholder="Digite o nome do atleta"
                required
                maxLength={120}
                autoComplete="name"
                aria-invalid={showNomeError ? 'true' : 'false'}
                aria-describedby={showNomeError ? `${nomeHintId} ${nomeErroId}` : nomeHintId}
              />
              {showNomeError && (
                <p
                  id={nomeErroId}
                  className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{nomeValidationMsg}</span>
                </p>
              )}
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-slate-800">
                Posição em campo <span aria-hidden="true" className="text-rose-700">*</span>
              </legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {POSICOES.map((codigo) => {
                  const info = POSICOES_INFO[codigo];
                  const selected = posicao === codigo;
                  return (
                    <label
                      key={codigo}
                      className={cn(
                        'flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-600',
                        selected
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="radio"
                        name="posicao"
                        value={codigo}
                        checked={selected}
                        onChange={() => setPosicao(codigo)}
                        className="visually-hidden"
                      />
                      <span className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'flex size-8 items-center justify-center rounded-lg text-xs font-bold',
                            selected
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-100 text-slate-700',
                          )}
                        >
                          {info.codigo}
                        </span>
                        <span className="text-sm font-semibold">{info.nome}</span>
                      </span>
                      {selected && (
                        <Check className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </SheetBody>

          <SheetFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              <span>{isEditing ? 'Salvar Alterações' : 'Cadastrar Atleta'}</span>
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

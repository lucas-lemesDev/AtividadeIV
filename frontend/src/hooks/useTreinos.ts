import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  excluirTreino,
  listarTreinos,
  listarTreinosPorJogador,
  registrarTreino,
} from '@/lib/api';
import type { FiltrosTreino, RegistrarTreinoPayload } from '@/types/api';

export const TREINOS_QUERY_KEY = ['treinos'] as const;

export function useTreinos(filtros?: FiltrosTreino, enabled = true) {
  return useQuery({
    queryKey: [...TREINOS_QUERY_KEY, filtros ?? {}],
    queryFn: () => listarTreinos(filtros),
    enabled,
  });
}

export function useTreinosPorJogador(jogadorId: number | null) {
  return useQuery({
    queryKey: ['treinos-jogador', jogadorId],
    queryFn: () => listarTreinosPorJogador(jogadorId!),
    enabled: jogadorId !== null && jogadorId > 0,
  });
}

export function useRegistrarTreino() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegistrarTreinoPayload) => registrarTreino(payload),
    onSuccess: (treino) => {
      void queryClient.invalidateQueries({ queryKey: ['relatorios'] });
      void queryClient.invalidateQueries({ queryKey: TREINOS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['treinos-jogador', treino.jogadorId] });
      void queryClient.invalidateQueries({ queryKey: ['treinos-jogador'] });
    },
  });
}

export function useExcluirTreino() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (codigo: string) => excluirTreino(codigo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['relatorios'] });
      void queryClient.invalidateQueries({ queryKey: TREINOS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['treinos-jogador'] });
    },
  });
}

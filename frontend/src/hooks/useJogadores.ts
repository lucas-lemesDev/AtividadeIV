import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  atualizarJogador,
  buscarJogadorPorId,
  cadastrarJogador,
  desativarJogador,
  listarJogadores,
} from '@/lib/api';
import type { AtualizarJogadorPayload, CriarJogadorPayload } from '@/types/api';

export const JOGADORES_QUERY_KEY = ['jogadores'] as const;

export function useJogadores() {
  return useQuery({
    queryKey: JOGADORES_QUERY_KEY,
    queryFn: listarJogadores,
  });
}

export function useJogador(id: number | null) {
  return useQuery({
    queryKey: ['jogadores', id],
    queryFn: () => buscarJogadorPorId(id!),
    enabled: id !== null && id > 0,
  });
}

export function useCadastrarJogador() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CriarJogadorPayload) => cadastrarJogador(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: JOGADORES_QUERY_KEY });
    },
  });
}

export function useAtualizarJogador() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AtualizarJogadorPayload }) =>
      atualizarJogador(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: JOGADORES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['jogadores', variables.id] });
      void queryClient.invalidateQueries({ queryKey: ['relatorios'] });
      void queryClient.invalidateQueries({ queryKey: ['treinos'] });
      void queryClient.invalidateQueries({ queryKey: ['treinos-jogador'] });
    },
  });
}

export function useDesativarJogador() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => desativarJogador(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: JOGADORES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['jogadores', id] });
      void queryClient.invalidateQueries({ queryKey: ['treinos'] });
      void queryClient.invalidateQueries({ queryKey: ['treinos-jogador', id] });
    },
  });
}

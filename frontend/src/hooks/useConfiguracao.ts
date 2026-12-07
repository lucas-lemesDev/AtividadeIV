import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, atualizarConfiguracao, consultarConfiguracao } from '@/lib/api';
import type { AtualizarConfiguracaoPayload } from '@/types/api';

export const CONFIGURACAO_QUERY_KEY = ['configuracao'] as const;

export function useConfiguracao() {
  return useQuery({
    queryKey: CONFIGURACAO_QUERY_KEY,
    queryFn: consultarConfiguracao,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useAtualizarConfiguracao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AtualizarConfiguracaoPayload) => atualizarConfiguracao(payload),
    onSuccess: (config) => {
      queryClient.setQueryData(CONFIGURACAO_QUERY_KEY, config);
      void queryClient.invalidateQueries({ queryKey: CONFIGURACAO_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['relatorios'] });
    },
  });
}

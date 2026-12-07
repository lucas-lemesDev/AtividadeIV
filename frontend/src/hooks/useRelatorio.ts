import { useQuery } from '@tanstack/react-query';
import { ApiError, consultarRelatorioSemanal } from '@/lib/api';

export function useRelatorioSemanal(dataRef: string, enabled = true) {
  const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(dataRef);

  return useQuery({
    queryKey: ['relatorios', 'semanal', dataRef],
    queryFn: () => consultarRelatorioSemanal(dataRef),
    enabled: enabled && isValidDate,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

import type {
  ApiErrorPayload,
  AtualizarConfiguracaoPayload,
  AtualizarJogadorPayload,
  Configuracao,
  CriarJogadorPayload,
  DesativarJogadorResponse,
  ExcluirTreinoResponse,
  FiltrosTreino,
  Jogador,
  RegistrarTreinoPayload,
  RelatorioSemanal,
  Treino,
} from '@/types/api';

export class ApiError extends Error {
  readonly status: number;
  readonly erro: string;
  readonly detalhes?: string[];

  constructor(status: number, erro: string, detalhes?: string[]) {
    super(detalhes?.length ? `${erro} ${detalhes.join(' ')}` : erro);
    this.name = 'ApiError';
    this.status = status;
    this.erro = erro;
    this.detalhes = detalhes;
  }
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      'Não foi possível conectar ao servidor da API. Verifique se o backend está ativo na porta 3000.',
    );
  }

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const payload = (parsed ?? {}) as ApiErrorPayload;
    const mensagemPadrao =
      response.status === 404
        ? 'Recurso não encontrado.'
        : response.status === 409
          ? 'Conflito: registro já existente.'
          : response.status >= 500
            ? 'Erro interno no servidor.'
            : 'Falha ao processar a requisição.';

    throw new ApiError(
      response.status,
      payload.erro || mensagemPadrao,
      Array.isArray(payload.detalhes) ? payload.detalhes : undefined,
    );
  }

  return parsed as T;
}

function normalizarTreino(raw: Treino): Treino {
  return {
    ...raw,
    carga: Number(raw.carga),
    duracaoMin: Number(raw.duracaoMin),
    intensidade: Number(raw.intensidade),
  };
}

function normalizarConfiguracao(raw: Configuracao): Configuracao {
  return {
    ...raw,
    cargaMaximaSemanal: Number(raw.cargaMaximaSemanal),
  };
}

export async function listarJogadores(): Promise<Jogador[]> {
  return apiRequest<Jogador[]>('/jogadores');
}

export async function buscarJogadorPorId(id: number): Promise<Jogador> {
  return apiRequest<Jogador>(`/jogadores/${id}`);
}

export async function cadastrarJogador(payload: CriarJogadorPayload): Promise<Jogador> {
  return apiRequest<Jogador>('/jogadores', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function atualizarJogador(
  id: number,
  payload: AtualizarJogadorPayload,
): Promise<Jogador> {
  return apiRequest<Jogador>(`/jogadores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function desativarJogador(id: number): Promise<DesativarJogadorResponse> {
  return apiRequest<DesativarJogadorResponse>(`/jogadores/${id}/desativar`, {
    method: 'PATCH',
  });
}

export async function consultarConfiguracao(): Promise<Configuracao> {
  const data = await apiRequest<Configuracao>('/configuracao');
  return normalizarConfiguracao(data);
}

export async function atualizarConfiguracao(
  payload: AtualizarConfiguracaoPayload,
): Promise<Configuracao> {
  const data = await apiRequest<Configuracao>('/configuracao', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return normalizarConfiguracao(data);
}

export async function listarTreinos(filtros?: FiltrosTreino): Promise<Treino[]> {
  const params = new URLSearchParams();
  if (filtros?.jogadorId) params.set('jogadorId', String(filtros.jogadorId));
  if (filtros?.tipo) params.set('tipo', filtros.tipo);
  if (filtros?.dataInicio && filtros?.dataFim) {
    params.set('dataInicio', filtros.dataInicio);
    params.set('dataFim', filtros.dataFim);
  }
  const qs = params.toString();
  const data = await apiRequest<Treino[]>(qs ? `/treinos?${qs}` : '/treinos');
  return data.map(normalizarTreino);
}

export async function listarTreinosPorJogador(id: number): Promise<Treino[]> {
  const data = await apiRequest<Treino[]>(`/treinos/jogador/${id}`);
  return data.map(normalizarTreino);
}

export async function registrarTreino(payload: RegistrarTreinoPayload): Promise<Treino> {
  const data = await apiRequest<Treino>('/treinos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizarTreino(data);
}

export async function excluirTreino(codigo: string): Promise<ExcluirTreinoResponse> {
  return apiRequest<ExcluirTreinoResponse>(`/treinos/${encodeURIComponent(codigo)}`, {
    method: 'DELETE',
  });
}

export async function consultarRelatorioSemanal(dataRef: string): Promise<RelatorioSemanal> {
  const params = new URLSearchParams({ data: dataRef });
  return apiRequest<RelatorioSemanal>(`/relatorios/semanal?${params.toString()}`);
}

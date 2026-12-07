const MESES_CURTOS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function hojeISO(): string {
  const agora = new Date();
  return `${agora.getFullYear()}-${pad2(agora.getMonth() + 1)}-${pad2(agora.getDate())}`;
}

/**
 * Extrai a parte YYYY-MM-DD de datas ISO vindas da API sem sofrer deslocamento
 * de fuso horário (ex.: `2026-10-01T00:00:00.000Z` em UTC-3 mantém `2026-10-01`).
 */
export function extrairDataISO(valor: string | null | undefined): string {
  if (!valor) return '';
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(valor.trim());
  return match ? match[1] : '';
}

function parsePartesISO(dataISO: string): { ano: number; mes: number; dia: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dataISO);
  if (!match) return null;
  return {
    ano: Number(match[1]),
    mes: Number(match[2]),
    dia: Number(match[3]),
  };
}

export function formatarDataBR(valor: string | null | undefined): string {
  const iso = extrairDataISO(valor);
  const partes = parsePartesISO(iso);
  if (!partes) return '—';
  return `${pad2(partes.dia)}/${pad2(partes.mes)}/${partes.ano}`;
}

export function formatarDiaMes(valor: string | null | undefined): string {
  const iso = extrairDataISO(valor);
  const partes = parsePartesISO(iso);
  if (!partes) return '—';
  return `${pad2(partes.dia)} ${MESES_CURTOS[partes.mes - 1]}`;
}

export function formatarPeriodoSemana(inicioISO: string, fimISO: string): string {
  const inicio = parsePartesISO(extrairDataISO(inicioISO));
  const fim = parsePartesISO(extrairDataISO(fimISO));
  if (!inicio || !fim) return 'Semana selecionada';

  const inicioTexto = `${pad2(inicio.dia)} ${MESES_CURTOS[inicio.mes - 1]}`;
  const fimTexto = `${pad2(fim.dia)} ${MESES_CURTOS[fim.mes - 1]}`;

  if (inicio.ano !== fim.ano) {
    return `${inicioTexto} ${inicio.ano} – ${fimTexto} ${fim.ano}`;
  }
  return `${inicioTexto} – ${fimTexto} ${fim.ano}`;
}

export function deslocarDiasISO(dataISO: string, dias: number): string {
  const partes = parsePartesISO(extrairDataISO(dataISO));
  if (!partes) return hojeISO();
  const dt = new Date(Date.UTC(partes.ano, partes.mes - 1, partes.dia));
  dt.setUTCDate(dt.getUTCDate() + dias);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function obterSegundaSemanaISO(dataISO: string): string {
  const partes = parsePartesISO(extrairDataISO(dataISO));
  if (!partes) return hojeISO();
  const dt = new Date(Date.UTC(partes.ano, partes.mes - 1, partes.dia));
  const diaSemana = dt.getUTCDay();
  const diffSegunda = diaSemana === 0 ? -6 : 1 - diaSemana;
  dt.setUTCDate(dt.getUTCDate() + diffSegunda);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function paraPayloadDataTreino(dataISO: string): string {
  const limpo = extrairDataISO(dataISO) || hojeISO();
  return `${limpo}T12:00:00.000Z`;
}

export function sugerirCodigoTreino(
  dataISO: string,
  codigosExistentes: string[] = [],
): string {
  const baseData = (extrairDataISO(dataISO) || hojeISO()).replace(/-/g, '');
  const prefixo = `TRN-${baseData}-`;
  const usados = new Set(codigosExistentes.map((c) => c.trim().toUpperCase()));

  let seq = 1;
  while (seq < 1000) {
    const candidato = `${prefixo}${String(seq).padStart(3, '0')}`;
    if (!usados.has(candidato)) {
      return candidato;
    }
    seq += 1;
  }
  return `${prefixo}${Date.now().toString().slice(-4)}`;
}

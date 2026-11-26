import { Op, fn, col } from 'sequelize';
import { Treino, Jogador, Configuracao } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export const obterIntervaloSemana = (dataRef) => {
  if (!dataRef || !/^\d{4}-\d{2}-\d{2}$/.test(dataRef)) {
    throw new AppError('Informe uma data de referência válida no formato YYYY-MM-DD (ex: ?data=2026-10-05).', 400);
  }

  const [ano, mes, dia] = dataRef.split('-').map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));

  if (Number.isNaN(data.getTime())) {
    throw new AppError('Data de referência inválida.', 400);
  }

  const diaSemana = data.getUTCDay();
  const diffSegunda = diaSemana === 0 ? -6 : 1 - diaSemana;

  const segunda = new Date(data);
  segunda.setUTCDate(data.getUTCDate() + diffSegunda);
  segunda.setUTCHours(0, 0, 0, 0);

  const domingo = new Date(segunda);
  domingo.setUTCDate(segunda.getUTCDate() + 6);
  domingo.setUTCHours(23, 59, 59, 999);

  return {
    inicio: segunda,
    fim: domingo,
    inicioFormatado: segunda.toISOString().split('T')[0],
    fimFormatado: domingo.toISOString().split('T')[0]
  };
};

export const gerarRelatorioSemanal = async (dataRef) => {
  const { inicio, fim, inicioFormatado, fimFormatado } = obterIntervaloSemana(dataRef);

  const config = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (!config) {
    throw new AppError('Configure a carga máxima semanal antes de gerar o relatório.', 400);
  }
  const cargaMaximaSemanal = Number(config.cargaMaximaSemanal);

  const filtroSemana = {
    dataTreino: {
      [Op.between]: [inicio, fim]
    }
  };

  const totalTreinos = await Treino.count({ where: filtroSemana });

  if (totalTreinos === 0) {
    return {
      periodo: {
        dataReferencia: dataRef,
        inicioSemana: inicioFormatado,
        fimSemana: fimFormatado
      },
      criterioRanking: 'Considerados apenas jogadores com pelo menos 1 treino registrado na semana.',
      limiteCargaSemanal: cargaMaximaSemanal,
      totalTreinos: 0,
      porJogador: [],
      maiorCargaSemanal: null,
      menorCargaSemanal: null,
      jogadoresEmRisco: 0,
      mediaPorTipo: [],
      porPosicao: [],
      observacao: 'Nenhum treino registrado na semana consultada.'
    };
  }

  const registrosPorJogador = await Treino.findAll({
    where: filtroSemana,
    attributes: [
      'jogadorId',
      [fn('COUNT', col('Treino.id')), 'quantidadeTreinos'],
      [fn('SUM', col('Treino.carga')), 'cargaSemanal']
    ],
    include: [
      {
        model: Jogador,
        as: 'jogador',
        attributes: ['id', 'nome', 'posicao', 'ativo']
      }
    ],
    group: ['Treino.jogadorId', 'jogador.id', 'jogador.nome', 'jogador.posicao', 'jogador.ativo'],
    raw: true,
    nest: true
  });

  const porJogador = registrosPorJogador
    .map((item) => {
      const cargaSemanal = Number(Number(item.cargaSemanal).toFixed(2));
      const quantidadeTreinos = Number(item.quantidadeTreinos);
      const emRisco = cargaSemanal > cargaMaximaSemanal;

      return {
        jogadorId: item.jogador.id,
        nome: item.jogador.nome,
        posicao: item.jogador.posicao,
        quantidadeTreinos,
        cargaSemanal,
        statusRisco: emRisco ? 'RISCO DE SOBRECARGA' : 'DENTRO DO LIMITE'
      };
    })
    .sort((a, b) => b.cargaSemanal - a.cargaSemanal);

  const maiorValor = porJogador[0].cargaSemanal;
  const menorValor = porJogador[porJogador.length - 1].cargaSemanal;

  const empatadosMaior = porJogador
    .filter((j) => j.cargaSemanal === maiorValor)
    .map(({ nome, posicao, cargaSemanal, quantidadeTreinos }) => ({
      nome,
      posicao,
      cargaSemanal,
      quantidadeTreinos
    }));

  const empatadosMenor = porJogador
    .filter((j) => j.cargaSemanal === menorValor)
    .map(({ nome, posicao, cargaSemanal }) => ({
      nome,
      posicao,
      cargaSemanal
    }));

  const jogadoresEmRisco = porJogador.filter((j) => j.statusRisco === 'RISCO DE SOBRECARGA').length;

  const registrosPorTipo = await Treino.findAll({
    where: filtroSemana,
    attributes: [
      'tipo',
      [fn('COUNT', col('id')), 'quantidadeTreinos'],
      [fn('AVG', col('carga')), 'cargaMedia']
    ],
    group: ['tipo'],
    raw: true
  });

  const mediaPorTipo = registrosPorTipo.map((item) => ({
    tipo: item.tipo,
    quantidadeTreinos: Number(item.quantidadeTreinos),
    cargaMedia: Number(Number(item.cargaMedia).toFixed(2))
  }));

  const registrosPorPosicao = await Treino.findAll({
    where: filtroSemana,
    attributes: [
      [col('jogador.posicao'), 'posicao'],
      [fn('COUNT', col('Treino.id')), 'quantidadeTreinos'],
      [fn('AVG', col('Treino.carga')), 'cargaMediaSessao']
    ],
    include: [
      {
        model: Jogador,
        as: 'jogador',
        attributes: []
      }
    ],
    group: ['jogador.posicao'],
    raw: true
  });

  const porPosicao = registrosPorPosicao.map((item) => ({
    posicao: item.posicao,
    quantidadeTreinos: Number(item.quantidadeTreinos),
    cargaMediaSessao: Number(Number(item.cargaMediaSessao).toFixed(2))
  }));

  return {
    periodo: {
      dataReferencia: dataRef,
      inicioSemana: inicioFormatado,
      fimSemana: fimFormatado
    },
    criterioRanking: 'Considerados apenas jogadores com pelo menos 1 treino registrado na semana.',
    limiteCargaSemanal: cargaMaximaSemanal,
    totalTreinos,
    porJogador,
    maiorCargaSemanal: empatadosMaior.length === 1 ? empatadosMaior[0] : { empate: true, atletas: empatadosMaior },
    menorCargaSemanal: empatadosMenor.length === 1 ? empatadosMenor[0] : { empate: true, atletas: empatadosMenor },
    jogadoresEmRisco,
    mediaPorTipo,
    porPosicao
  };
};
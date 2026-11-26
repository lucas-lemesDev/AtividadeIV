import { Op } from 'sequelize';
import { Treino, Jogador } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

const MULTIPLICADORES = {
  F: 1.5,
  T: 1.2,
  E: 1.0
};

export const calcularCarga = (duracaoMin, intensidade, tipo) => {
  const multiplicador = MULTIPLICADORES[tipo];
  if (!multiplicador) {
    throw new AppError('Tipo de treino inválido. Use F, T ou E.', 400);
  }
  if (!Number.isInteger(duracaoMin) || duracaoMin <= 0) {
    throw new AppError('A duração do treino deve ser um número inteiro maior que zero.', 400);
  }
  if (!Number.isInteger(intensidade) || intensidade < 1 || intensidade > 10) {
    throw new AppError('A intensidade deve ser um número inteiro entre 1 e 10.', 400);
  }

  const carga = (duracaoMin / 10) * intensidade * multiplicador;
  return Number(carga.toFixed(2));
};

export const registrarTreino = async ({ codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade }) => {
  const jogador = await Jogador.findByPk(jogadorId);
  if (!jogador) {
    throw new AppError('Jogador não encontrado.', 404);
  }
  if (!jogador.ativo) {
    throw new AppError('Não é possível registrar treino para um jogador desativado.', 400);
  }

  const treinoExistente = await Treino.findOne({ where: { codigo } });
  if (treinoExistente) {
    throw new AppError(`Já existe um treino cadastrado com o código '${codigo}'.`, 409);
  }

  const carga = calcularCarga(Number(duracaoMin), Number(intensidade), tipo);

  return await Treino.create({
    codigo,
    jogadorId,
    dataTreino,
    tipo,
    duracaoMin: Number(duracaoMin),
    intensidade: Number(intensidade),
    carga
  });
};

export const listarTreinos = async ({ jogadorId, tipo, dataInicio, dataFim } = {}) => {
  const where = {};

  if (jogadorId) where.jogadorId = jogadorId;
  if (tipo) where.tipo = tipo;
  if (dataInicio && dataFim) {
    where.dataTreino = {
      [Op.between]: [new Date(`${dataInicio}T00:00:00`), new Date(`${dataFim}T23:59:59`)]
    };
  }

  return await Treino.findAll({
    where,
    include: [{ model: Jogador, as: 'jogador', attributes: ['id', 'nome', 'posicao', 'ativo'] }],
    order: [['dataTreino', 'DESC']]
  });
};

export const listarTreinosPorJogador = async (jogadorId) => {
  const jogador = await Jogador.findByPk(jogadorId);
  if (!jogador) {
    throw new AppError('Jogador não encontrado.', 404);
  }

  return await Treino.findAll({
    where: { jogadorId },
    include: [{ model: Jogador, as: 'jogador', attributes: ['id', 'nome', 'posicao', 'ativo'] }],
    order: [['dataTreino', 'DESC']]
  });
};

export const excluirTreino = async (codigo) => {
  const treino = await Treino.findOne({ where: { codigo } });
  if (!treino) {
    throw new AppError(`Treino com código '${codigo}' não encontrado.`, 404);
  }

  await treino.destroy();
  return treino;
};

export default {
  calcularCarga,
  registrarTreino,
  listarTreinos,
  listarTreinosPorJogador,
  excluirTreino
};

import { Jogador } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export const cadastrarJogador = async ({ nome, posicao, ativo = true }) => {
  return await Jogador.create({ nome, posicao, ativo });
};

export const listarJogadores = async () => {
  return await Jogador.findAll({ order: [['id', 'ASC']] });
};

export const buscarJogadorPorId = async (id) => {
  const jogador = await Jogador.findByPk(id);
  if (!jogador) {
    throw new AppError('Jogador não encontrado.', 404);
  }
  return jogador;
};

export const atualizarJogador = async (id, dados) => {
  const jogador = await buscarJogadorPorId(id);
  const { nome, posicao } = dados;
  await jogador.update({ nome, posicao });
  return jogador;
};

export const desativarJogador = async (id) => {
  const jogador = await buscarJogadorPorId(id);
  if (!jogador.ativo) {
    throw new AppError('O jogador já se encontra desativado.', 400);
  }
  await jogador.update({ ativo: false });
  return jogador;
};

export default {
  cadastrarJogador,
  listarJogadores,
  buscarJogadorPorId,
  atualizarJogador,
  desativarJogador
};

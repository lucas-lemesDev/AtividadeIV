import {
  cadastrarJogador,
  listarJogadores,
  buscarJogadorPorId,
  atualizarJogador,
  desativarJogador
} from '../services/jogadorService.js';

export const criar = async (req, res, next) => {
  try {
    const novoJogador = await cadastrarJogador(req.body);
    return res.status(201).json(novoJogador);
  } catch (error) { next(error); }
};

export const listar = async (req, res, next) => {
  try {
    const jogadores = await listarJogadores();
    return res.status(200).json(jogadores);
  } catch (error) { next(error); }
};

export const buscarPorId = async (req, res, next) => {
  try {
    const jogador = await buscarJogadorPorId(req.params.id);
    return res.status(200).json(jogador);
  } catch (error) { next(error); }
};

export const atualizar = async (req, res, next) => {
  try {
    const jogador = await atualizarJogador(req.params.id, req.body);
    return res.status(200).json(jogador);
  } catch (error) { next(error); }
};

export const desativar = async (req, res, next) => {
  try {
    const jogador = await desativarJogador(req.params.id);
    return res.status(200).json({
      mensagem: 'Jogador desativado com sucesso. Histórico de treinos preservado.',
      jogador
    });
  } catch (error) { next(error); }
};

export default { criar, listar, buscarPorId, atualizar, desativar };

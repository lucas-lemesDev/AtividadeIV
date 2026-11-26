import {
  registrarTreino,
  listarTreinos,
  listarTreinosPorJogador,
  excluirTreino
} from '../services/treinoService.js';

export const criar = async (req, res, next) => {
  try {
    const treino = await registrarTreino(req.body);
    return res.status(201).json(treino);
  } catch (error) { next(error); }
};

export const listar = async (req, res, next) => {
  try {
    const treinos = await listarTreinos(req.query);
    return res.status(200).json(treinos);
  } catch (error) { next(error); }
};

export const listarPorJogador = async (req, res, next) => {
  try {
    const treinos = await listarTreinosPorJogador(req.params.id);
    return res.status(200).json(treinos);
  } catch (error) { next(error); }
};

export const excluir = async (req, res, next) => {
  try {
    await excluirTreino(req.params.codigo);
    return res.status(200).json({ mensagem: `Treino '${req.params.codigo}' excluído com sucesso.` });
  } catch (error) { next(error); }
};

export default { criar, listar, listarPorJogador, excluir };

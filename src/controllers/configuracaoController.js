import {
  consultarConfiguracao,
  atualizarConfiguracao
} from '../services/configuracaoService.js';

export const consultar = async (req, res, next) => {
  try {
    const config = await consultarConfiguracao();
    return res.status(200).json(config);
  } catch (error) { next(error); }
};

export const atualizar = async (req, res, next) => {
  try {
    const config = await atualizarConfiguracao(req.body);
    return res.status(200).json(config);
  } catch (error) { next(error); }
};

export default { consultar, atualizar };

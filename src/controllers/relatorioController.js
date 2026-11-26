import * as relatorioService from '../services/relatorioService.js';

export const semanal = async (req, res, next) => {
  try {
    const { data } = req.query;
    const relatorio = await relatorioService.gerarRelatorioSemanal(data);
    return res.status(200).json(relatorio);
  } catch (error) {
    next(error);
  }
};
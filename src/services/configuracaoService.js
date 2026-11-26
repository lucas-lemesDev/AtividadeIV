import { Configuracao } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export const consultarConfiguracao = async () => {
  const config = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (!config) {
    throw new AppError('Nenhuma configuração de carga semanal encontrada.', 404);
  }
  return config;
};

export const atualizarConfiguracao = async ({ cargaMaximaSemanal, dataVigencia }) => {
  if (cargaMaximaSemanal === undefined || Number(cargaMaximaSemanal) <= 0) {
    throw new AppError('A carga máxima semanal deve ser um valor numérico maior que zero.', 400);
  }

  const configExistente = await Configuracao.findOne({ order: [['id', 'DESC']] });

  if (configExistente) {
    await configExistente.update({
      cargaMaximaSemanal,
      dataVigencia: dataVigencia || configExistente.dataVigencia
    });
    return configExistente;
  }

  return await Configuracao.create({
    cargaMaximaSemanal,
    dataVigencia: dataVigencia || new Date()
  });
};

export default { consultarConfiguracao, atualizarConfiguracao };

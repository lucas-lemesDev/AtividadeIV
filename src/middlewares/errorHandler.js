export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorHandler = (err, req, res, next) => {
  if (err.name === 'SequelizeValidationError') {
    const detalhes = err.errors.map((e) => e.message);
    return res.status(400).json({ erro: 'Dados inválidos.', detalhes });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ erro: 'Registro duplicado. Verifique os campos únicos.' });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message });
  }

  console.error('[Erro Interno]:', err.message);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
};

export default errorHandler;

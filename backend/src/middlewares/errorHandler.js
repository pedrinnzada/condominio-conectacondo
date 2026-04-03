const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(`${err.message} - ${req.originalUrl} - ${req.method}`);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ erro: err.message, detalhes: err.errors });
  }

  // PostgreSQL error codes (Supabase)
  if (err.code === '23505') {
    return res.status(409).json({ erro: 'Registro duplicado' });
  }
  if (err.code === '23503') {
    return res.status(400).json({ erro: 'Referência inválida (registro relacionado não encontrado)' });
  }
  if (err.code === '23502') {
    return res.status(400).json({ erro: 'Campo obrigatório não preenchido' });
  }
  if (err.code?.startsWith('2')) {
    return res.status(500).json({ erro: 'Erro no banco de dados' });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    erro: err.message || 'Erro interno do servidor',
  });
};

module.exports = errorHandler;

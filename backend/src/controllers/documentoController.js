const documentoService = require('../services/documentoService');

const listar = async (req, res, next) => {
  try {
    const itens = await documentoService.listar(req.query);
    res.json(itens);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const item = await documentoService.buscarPorId(req.params.id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    res.json(item);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const item = await documentoService.criar(req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

module.exports = { listar, buscar, criar };

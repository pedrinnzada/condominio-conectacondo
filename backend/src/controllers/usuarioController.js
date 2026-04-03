const usuarioService = require('../services/usuarioService');

const listar = async (req, res, next) => {
  try {
    const itens = await usuarioService.listar(req.query);
    res.json(itens);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const id = req.params.id === 'me' ? req.usuario.id : req.params.id;
    if (req.usuario.tipo === 'morador' && id !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    const item = await usuarioService.buscarPorId(id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    res.json(item);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const item = await usuarioService.criar(req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const atualizar = async (req, res, next) => {
  try {
    const id = req.params.id === 'me' ? req.usuario.id : req.params.id;
    if (req.usuario.tipo === 'morador' && id !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    const item = await usuarioService.atualizar(id, req.body);
    res.json(item);
  } catch (err) { next(err); }
};

module.exports = { listar, buscar, criar, atualizar };

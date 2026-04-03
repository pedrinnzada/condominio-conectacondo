const veiculoService = require('../services/veiculoService');

const listar = async (req, res, next) => {
  try {
    const idMorador = req.usuario.tipo === 'porteiro' ? req.params.idMorador || req.query.id_morador : req.usuario.id;
    if (!idMorador) return res.status(400).json({ erro: 'id_morador necessário' });
    const itens = await veiculoService.listar(idMorador);
    res.json(itens);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const dados = req.usuario.tipo === 'porteiro' ? req.body : { ...req.body, id_morador: req.usuario.id };
    const item = await veiculoService.criar(dados);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const remover = async (req, res, next) => {
  try {
    await veiculoService.remover(req.params.id, req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
};

module.exports = { listar, criar, remover };

const financeiroService = require('../services/financeiroService');

const listar = async (req, res, next) => {
  try {
    const filtros = { ...req.query };
    if (req.usuario.tipo === 'morador') filtros.id_morador = req.usuario.id;
    const itens = await financeiroService.listar(filtros);
    res.json(itens);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const item = await financeiroService.criar(req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const item = await financeiroService.buscarPorId(req.params.id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    if (req.usuario.tipo === 'morador' && item.id_morador !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    res.json(item);
  } catch (err) { next(err); }
};

const marcarPago = async (req, res, next) => {
  try {
    const item = await financeiroService.marcarPago(req.params.id, req.body?.data_pagamento);
    res.json(item);
  } catch (err) { next(err); }
};

module.exports = { listar, criar, buscar, marcarPago };

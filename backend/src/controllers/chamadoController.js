const chamadoService = require('../services/chamadoService');
const notificacaoService = require('../services/notificacaoService');

const listar = async (req, res, next) => {
  try {
    const filtros = { ...req.query };
    if (req.usuario.tipo === 'morador') filtros.id_morador = req.usuario.id;
    const itens = await chamadoService.listar(filtros);
    res.json(itens);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const dados = { ...req.body, id_morador: req.usuario.id };
    const item = await chamadoService.criar(dados);
    await notificacaoService.criar(req.usuario.id, `Chamado #${item.id} aberto com sucesso.`, 'chamado', '/chamados');
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const item = await chamadoService.buscarPorId(req.params.id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    if (req.usuario.tipo === 'morador' && item.id_morador !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    res.json(item);
  } catch (err) { next(err); }
};

const responder = async (req, res, next) => {
  try {
    const item = await chamadoService.responder(req.params.id, req.body.resposta, req.usuario.id);
    await notificacaoService.criar(item.id_morador, `Chamado #${item.id} foi respondido.`, 'chamado', '/chamados');
    res.json(item);
  } catch (err) { next(err); }
};

const atualizarStatus = async (req, res, next) => {
  try {
    const item = await chamadoService.atualizarStatus(req.params.id, req.body.status);
    res.json(item);
  } catch (err) { next(err); }
};

module.exports = { listar, criar, buscar, responder, atualizarStatus };

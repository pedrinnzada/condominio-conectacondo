const reservaService = require('../services/reservaService');
const whatsappService = require('../services/whatsappService');

const listar = async (req, res, next) => {
  try {
    const filtros = { ...req.query };
    if (req.usuario.tipo === 'morador') filtros.id_morador = req.usuario.id;
    const itens = await reservaService.listar(filtros);
    res.json(itens);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const dados = { ...req.body, id_morador: req.usuario.id };
    const item = await reservaService.criar(dados);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const item = await reservaService.buscarPorId(req.params.id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    if (req.usuario.tipo === 'morador' && item.id_morador !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    res.json(item);
  } catch (err) { next(err); }
};

const atualizarStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const item = await reservaService.atualizarStatus(req.params.id, status);
    
    // Notificação WhatsApp (se houver telefone)
    if (item.telefone) {
      await whatsappService.notificarReserva(item.telefone, item.morador_nome, item.tipo_area, item.data, status);
    }
    
    res.json(item);
  } catch (err) { next(err); }
};

const cancelar = async (req, res, next) => {
  try {
    const item = await reservaService.cancelar(req.params.id, req.usuario.id);
    res.json(item);
  } catch (err) { next(err); }
};

const calendario = async (req, res, next) => {
  try {
    const { tipo_area, mes, ano } = req.query;
    const ocupados = await reservaService.diasOcupados(tipo_area, mes, ano);
    const bloqueados = await reservaService.datasBloqueadas(tipo_area, mes, ano);
    res.json({ ocupados, bloqueados });
  } catch (err) { next(err); }
};

const bloquearData = async (req, res, next) => {
  try {
    const result = await reservaService.bloquearData(req.body, req.usuario.id);
    res.status(201).json(result);
  } catch (err) { next(err); }
};

module.exports = {
  listar, criar, buscar, atualizarStatus, cancelar, calendario, bloquearData,
};


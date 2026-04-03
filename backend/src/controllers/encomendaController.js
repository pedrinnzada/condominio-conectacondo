const encomendaService = require('../services/encomendaService');
const whatsappService = require('../services/whatsappService');

const listar = async (req, res, next) => {
  try {
    const filtros = { ...req.query };
    if (req.usuario.tipo === 'morador') filtros.id_morador = req.usuario.id;
    const itens = await encomendaService.listar(filtros);
    res.json(itens);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const dados = req.usuario.tipo === 'porteiro' ? req.body : { ...req.body, id_morador: req.usuario.id };
    const item = await encomendaService.criar(dados);
    
    // Notificação WhatsApp (se houver telefone)
    if (item.telefone) {
      await whatsappService.notificarEncomenda(item.telefone, item.morador_nome, item.codigo_retirada);
    }
    
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const item = await encomendaService.buscarPorId(req.params.id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    if (req.usuario.tipo === 'morador' && item.id_morador !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    res.json(item);
  } catch (err) { next(err); }
};

const marcarRetirado = async (req, res, next) => {
  try {
    const item = await encomendaService.marcarRetirado(req.params.id, req.body?.codigo);
    res.json(item);
  } catch (err) { next(err); }
};

module.exports = { listar, criar, buscar, marcarRetirado };


const visitanteService = require('../services/visitanteService');

const listar = async (req, res, next) => {
  try {
    const filtros = { ...req.query };
    if (req.usuario.tipo === 'morador') filtros.id_morador = req.usuario.id;
    const itens = await visitanteService.listar(filtros);
    res.json(itens);
  } catch (err) { next(err); }
};

const criar = async (req, res, next) => {
  try {
    const dados = req.usuario.tipo === 'porteiro' ? req.body : { ...req.body, id_morador: req.usuario.id };
    const item = await visitanteService.criar(dados);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

const buscar = async (req, res, next) => {
  try {
    const item = await visitanteService.buscarPorId(req.params.id);
    if (!item) return res.status(404).json({ erro: 'Não encontrado' });
    if (req.usuario.tipo === 'morador' && item.id_morador !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado' });
    }
    res.json(item);
  } catch (err) { next(err); }
};

const validarCodigo = async (req, res, next) => {
  try {
    const { codigo } = req.body;
    const item = await visitanteService.validarCodigo(codigo);
    if (!item) return res.status(404).json({ erro: 'Código inválido ou expirado' });
    res.json(item);
  } catch (err) { next(err); }
};

const registrarEntrada = async (req, res, next) => {
  try {
    const item = await visitanteService.registrarEntrada(req.params.id);
    res.json(item);
  } catch (err) { next(err); }
};

const registrarSaida = async (req, res, next) => {
  try {
    const item = await visitanteService.registrarSaida(req.params.id);
    res.json(item);
  } catch (err) { next(err); }
};

module.exports = {
  listar, criar, buscar, validarCodigo, registrarEntrada, registrarSaida,
};

const notificacaoService = require('../services/notificacaoService');

const listar = async (req, res, next) => {
  try {
    const itens = await notificacaoService.listar(req.usuario.id, req.query.somente_nao_lidas === 'true');
    res.json(itens);
  } catch (err) { next(err); }
};

const marcarLida = async (req, res, next) => {
  try {
    await notificacaoService.marcarLida(req.params.id, req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const marcarTodasLidas = async (req, res, next) => {
  try {
    await notificacaoService.marcarTodasLidas(req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
};

module.exports = { listar, marcarLida, marcarTodasLidas };

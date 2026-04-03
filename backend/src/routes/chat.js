const express = require('express');
const router = express.Router();
const chatService = require('../services/chatService');
const { auth } = require('../middlewares/auth');

/**
 * @route GET /api/chat/mural
 * @desc Retorna o histórico de mensagens do mural (protegido)
 */
router.get('/mural', auth, async (req, res, next) => {
  try {
    const historicalMessages = await chatService.getMuralHistory(50);
    res.json(historicalMessages);
  } catch (err) {
    console.error('❌ Erro ao buscar histórico do mural:', err.message);
    next(err);
  }
});

/**
 * @route POST /api/chat/mural
 * @desc Envia uma nova mensagem no mural (protegido)
 */
router.post('/mural', auth, async (req, res, next) => {
  try {
    const savedMessage = await chatService.saveMuralMessage({
      usuario_id: req.usuario.id,
      nome_usuario: req.usuario.nome,
      tipo_usuario: req.usuario.tipo,
      conteudo: req.body.conteudo,
      bloco: req.usuario.bloco,
      apartamento: req.usuario.apartamento
    });
    res.status(201).json(savedMessage);
  } catch (err) {
    console.error('❌ Erro ao enviar mensagem do mural:', err.message);
    next(err);
  }
});

module.exports = router;


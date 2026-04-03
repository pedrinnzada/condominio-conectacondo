const express = require('express');
const notificacaoController = require('../controllers/notificacaoController');
const { auth } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', notificacaoController.listar);
router.patch('/:id/lida', notificacaoController.marcarLida);
router.post('/marcar-todas-lidas', notificacaoController.marcarTodasLidas);

module.exports = router;

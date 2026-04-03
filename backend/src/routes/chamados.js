const express = require('express');
const chamadoController = require('../controllers/chamadoController');
const { auth, requirePorteiro } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', chamadoController.listar);
router.post('/', chamadoController.criar);
router.get('/:id', chamadoController.buscar);
router.put('/:id/responder', requirePorteiro, chamadoController.responder);
router.patch('/:id/status', requirePorteiro, chamadoController.atualizarStatus);

module.exports = router;

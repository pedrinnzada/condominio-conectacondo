const express = require('express');
const reservaController = require('../controllers/reservaController');
const { auth, requirePorteiro, requireMorador } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', reservaController.listar);
router.get('/calendario', reservaController.calendario);
router.post('/', requireMorador, reservaController.criar);
router.get('/:id', reservaController.buscar);
router.put('/:id/status', requirePorteiro, reservaController.atualizarStatus);
router.delete('/:id', requireMorador, reservaController.cancelar);
router.post('/bloquear-data', requirePorteiro, reservaController.bloquearData);

module.exports = router;

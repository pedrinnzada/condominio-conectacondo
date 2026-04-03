const express = require('express');
const visitanteController = require('../controllers/visitanteController');
const { auth } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', visitanteController.listar);
router.post('/', visitanteController.criar);
router.get('/:id', visitanteController.buscar);
router.post('/validar-codigo', visitanteController.validarCodigo);
router.patch('/:id/entrada', visitanteController.registrarEntrada);
router.patch('/:id/saida', visitanteController.registrarSaida);

module.exports = router;

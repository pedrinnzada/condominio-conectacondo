const express = require('express');
const encomendaController = require('../controllers/encomendaController');
const { auth } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', encomendaController.listar);
router.post('/', encomendaController.criar);
router.get('/:id', encomendaController.buscar);
router.patch('/:id/retirar', encomendaController.marcarRetirado);

module.exports = router;

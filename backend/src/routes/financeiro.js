const express = require('express');
const financeiroController = require('../controllers/financeiroController');
const { auth, requirePorteiro } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', financeiroController.listar);
router.post('/', requirePorteiro, financeiroController.criar);
router.get('/:id', financeiroController.buscar);
router.patch('/:id/pagar', financeiroController.marcarPago);

module.exports = router;

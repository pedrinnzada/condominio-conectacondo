const express = require('express');
const avisoController = require('../controllers/avisoController');
const { auth, requirePorteiro } = require('../middlewares/auth');

const router = express.Router();

router.get('/', auth, avisoController.listar);
router.get('/:id', auth, avisoController.buscar);
router.post('/', auth, requirePorteiro, avisoController.criar);

module.exports = router;

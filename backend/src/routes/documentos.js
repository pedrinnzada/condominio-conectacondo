const express = require('express');
const documentoController = require('../controllers/documentoController');
const { auth, requirePorteiro } = require('../middlewares/auth');

const router = express.Router();

router.get('/', auth, documentoController.listar);
router.get('/:id', auth, documentoController.buscar);
router.post('/', auth, requirePorteiro, documentoController.criar);

module.exports = router;

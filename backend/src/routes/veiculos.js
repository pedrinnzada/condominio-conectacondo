const express = require('express');
const veiculoController = require('../controllers/veiculoController');
const { auth, requirePorteiro } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', veiculoController.listar);
router.post('/', veiculoController.criar);
router.delete('/:id', veiculoController.remover);

module.exports = router;

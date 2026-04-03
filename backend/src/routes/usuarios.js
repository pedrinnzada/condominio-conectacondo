const express = require('express');
const usuarioController = require('../controllers/usuarioController');
const { auth, requirePorteiro } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/', requirePorteiro, usuarioController.listar);
router.get('/:id', usuarioController.buscar);
router.post('/', requirePorteiro, usuarioController.criar);
router.put('/:id', usuarioController.atualizar);

module.exports = router;

const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { auth, requirePorteiro, requireMorador } = require('../middlewares/auth');

const router = express.Router();

router.use(auth);

router.get('/porteiro', requirePorteiro, dashboardController.porteiro);
router.get('/morador', requireMorador, dashboardController.morador);

module.exports = router;

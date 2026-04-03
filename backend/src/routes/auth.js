const express = require('express');
const authController = require('../controllers/authController');
const { auth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { loginSchema, registerSchema } = require('../validators/authValidator');
const { authLimiter } = require('../middlewares/rateLimit');

const router = express.Router();

router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/registrar', validate(registerSchema), authController.register);
router.post('/refresh', authController.refresh);
router.get('/me', auth, authController.me);

module.exports = router;

const authService = require('../services/authService');

const login = async (req, res, next) => {
  try {
    const { email, senha } = req.body;
    const result = await authService.login(email, senha);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const me = async (req, res) => {
  res.json({ usuario: req.usuario });
};

module.exports = { login, register, refresh, me };

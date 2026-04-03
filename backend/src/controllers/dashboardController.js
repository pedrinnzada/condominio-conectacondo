const dashboardService = require('../services/dashboardService');

const porteiro = async (req, res, next) => {
  try {
    const stats = await dashboardService.estatisticasPorteiro();
    res.json(stats);
  } catch (err) { next(err); }
};

const morador = async (req, res, next) => {
  try {
    const stats = await dashboardService.estatisticasMorador(req.usuario.id);
    res.json(stats);
  } catch (err) { next(err); }
};

module.exports = { porteiro, morador };

const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: errors });
    }
    req.validated = result.data;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = validate;

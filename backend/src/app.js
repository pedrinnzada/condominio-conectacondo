const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { apiLimiter } = require('./middlewares/rateLimit');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth');
const reservasRoutes = require('./routes/reservas');
const encomendasRoutes = require('./routes/encomendas');
const visitantesRoutes = require('./routes/visitantes');
const avisosRoutes = require('./routes/avisos');
const chamadosRoutes = require('./routes/chamados');
const usuariosRoutes = require('./routes/usuarios');
const financeiroRoutes = require('./routes/financeiro');
const veiculosRoutes = require('./routes/veiculos');
const documentosRoutes = require('./routes/documentos');
const notificacoesRoutes = require('./routes/notificacoes');
const dashboardRoutes = require('./routes/dashboard');
const chatRoutes = require('./routes/chat');

const app = express();


app.use(helmet());

app.use(cors({
  origin: true, // Aceita qualquer origem
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/encomendas', encomendasRoutes);
app.use('/api/visitantes', visitantesRoutes);
app.use('/api/avisos', avisosRoutes);
app.use('/api/chamados', chamadosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/financeiro', financeiroRoutes);
app.use('/api/veiculos', veiculosRoutes);
app.use('/api/documentos', documentosRoutes);
app.use('/api/notificacoes', notificacoesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/chat', chatRoutes);
app.get('/api/health', (_, res) => res.json({ ok: true }));


app.use(errorHandler);

module.exports = app;
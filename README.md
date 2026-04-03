# Sistema de Gestão de Condomínio

Sistema completo com **backend Node.js + Express**, **MySQL** e dois frontends separados (Porteiro e Morador), ambos consumindo a mesma API REST.

## Estrutura do Projeto

```
condominio/
├── backend/                 # API Node.js + Express
│   ├── src/
│   │   ├── config/         # Configurações (database)
│   │   ├── controllers/    # Controllers
│   │   ├── middlewares/    # Auth, validação, rate limit, erro
│   │   ├── routes/         # Rotas da API
│   │   ├── services/       # Lógica de negócio
│   │   ├── utils/          # Logger, Socket
│   │   └── validators/     # Schemas Zod
│   ├── scripts/
│   │   └── seed-admin.js   # Cria usuário porteiro admin
│   └── package.json
├── database/
│   └── schema.sql          # Script completo MySQL
├── frontend-porteiro/      # Painel administrativo (porta 5173)
├── frontend-morador/       # Área do morador (porta 5174)
└── README.md
```

## Pré-requisitos

- Node.js 18+
- MySQL 8+
- npm ou yarn

## Instalação

### 1. Banco de Dados

```bash
# Crie o banco e tabelas
mysql -u root -p < database/schema.sql

# Crie o usuário admin porteiro (senha: Admin@123)
cd backend && node scripts/seed-admin.js
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edite .env com suas credenciais do MySQL
npm install
npm run dev
```

API em: `http://localhost:3001`

### 3. Frontend Porteiro

```bash
cd frontend-porteiro
npm install
npm run dev
```

Acesse: `http://localhost:5173`  
Login: `porteiro@condominio.com` / `Admin@123`

### 4. Frontend Morador

```bash
cd frontend-morador
npm install
npm run dev
```

Acesse: `http://localhost:5174`  
Crie conta ou use um morador cadastrado pelo porteiro.

## Variáveis de Ambiente (.env)

```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=condominio_db
JWT_SECRET=sua_chave_secreta_super_segura
JWT_EXPIRES_IN=1h

# WhatsApp (opcional - usa mock se não configurado)
WHATSAPP_API_URL=
WHATSAPP_API_KEY=
```

## API - Principais Rotas

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/auth/login | Login |
| POST | /api/auth/registrar | Cadastro morador |
| GET | /api/auth/me | Usuário logado |
| GET | /api/dashboard/porteiro | Dashboard porteiro |
| GET | /api/dashboard/morador | Dashboard morador |
| CRUD | /api/reservas | Reservas |
| CRUD | /api/encomendas | Encomendas |
| CRUD | /api/visitantes | Visitantes |
| CRUD | /api/avisos | Avisos |
| CRUD | /api/chamados | Chamados |
| CRUD | /api/usuarios | Usuários/Moradores |
| CRUD | /api/financeiro | Financeiro |
| CRUD | /api/veiculos | Veículos |
| CRUD | /api/documentos | Documentos |
| GET | /api/notificacoes | Notificações |

## Funcionalidades

### Porteiro (Admin)
- Dashboard com estatísticas
- Aprovar/recusar reservas
- Bloquear datas
- Registrar encomendas
- Validar visitantes (código/QR)
- Registrar entrada/saída
- Cadastrar visitantes manualmente
- Publicar avisos
- Responder chamados
- Gerenciar moradores

### Morador
- Dashboard pessoal
- Solicitar reservas
- Ver encomendas
- Cadastrar visitantes antecipadamente
- Ver avisos
- Consultar financeiro
- Abrir chamados
- Cadastrar veículos
- Acessar documentos
- Perfil e alterar senha

### Integrações
- **Socket.io**: Notificações em tempo real
- **WhatsApp**: Envio de avisos, encomendas, reservas (configure API)

## Segurança

- JWT com expiração
- Bcrypt para hash de senhas
- Rate limit (auth: 5/15min, API: 100/15min)
- Helmet
- Validação com Zod
- Middleware de permissões por tipo de usuário

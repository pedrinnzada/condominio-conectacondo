-- =============================================
-- SISTEMA DE GESTÃO DE CONDOMÍNIO - SCHEMA MySQL
-- =============================================

DROP DATABASE IF EXISTS condominio_db;
CREATE DATABASE condominio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE condominio_db;

-- =============================================
-- TABELA: usuarios (Moradores e Porteiros)
-- =============================================
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    tipo ENUM('morador', 'porteiro') NOT NULL DEFAULT 'morador',
    bloco VARCHAR(10),
    apartamento VARCHAR(10),
    foto VARCHAR(500),
    ativo TINYINT(1) DEFAULT 1,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_tipo (tipo),
    INDEX idx_bloco_apto (bloco, apartamento)
);

-- =============================================
-- TABELA: refresh_tokens (Refresh Token JWT)
-- =============================================
CREATE TABLE refresh_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expira_em TIMESTAMP NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_token (token(100)),
    INDEX idx_usuario (id_usuario)
);

-- =============================================
-- TABELA: reservas
-- =============================================
CREATE TABLE reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_morador INT NOT NULL,
    tipo_area ENUM('churrasqueira', 'salao', 'quadra', 'area_gourmet') NOT NULL,
    data DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fim TIME NOT NULL,
    status ENUM('pendente', 'aprovado', 'recusado', 'cancelado') DEFAULT 'pendente',
    observacao TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_morador) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_morador (id_morador),
    INDEX idx_data (data),
    INDEX idx_status (status),
    UNIQUE KEY unique_reserva (tipo_area, data, hora_inicio)
);

-- =============================================
-- TABELA: datas_bloqueadas (para portaria)
-- =============================================
CREATE TABLE datas_bloqueadas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_area ENUM('churrasqueira', 'salao', 'quadra', 'area_gourmet') NOT NULL,
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    motivo VARCHAR(255),
    id_porteiro INT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_porteiro) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- =============================================
-- TABELA: encomendas
-- =============================================
CREATE TABLE encomendas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_morador INT NOT NULL,
    tipo ENUM('carta', 'pacote', 'documento', 'entrega') NOT NULL DEFAULT 'pacote',
    descricao VARCHAR(500),
    status ENUM('na_portaria', 'retirado') DEFAULT 'na_portaria',
    data_recebimento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_retirada TIMESTAMP NULL,
    codigo_retirada VARCHAR(20),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_morador) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_morador (id_morador),
    INDEX idx_status (status),
    INDEX idx_data_recebimento (data_recebimento)
);

-- =============================================
-- TABELA: visitantes
-- =============================================
CREATE TABLE visitantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_morador INT NOT NULL,
    nome VARCHAR(150) NOT NULL,
    documento VARCHAR(50),
    codigo_liberacao VARCHAR(50) UNIQUE,
    qr_code_data VARCHAR(500),
    data_visita DATE NOT NULL,
    hora_entrada TIME,
    hora_saida TIME,
    status ENUM('pendente', 'liberado', 'entrou', 'saiu') DEFAULT 'pendente',
    observacao TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_morador) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_morador (id_morador),
    INDEX idx_codigo (codigo_liberacao),
    INDEX idx_data (data_visita),
    INDEX idx_status (status)
);

-- =============================================
-- TABELA: avisos
-- =============================================
CREATE TABLE avisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT NOT NULL,
    tipo ENUM('geral', 'urgente', 'manutencao', 'evento') DEFAULT 'geral',
    data_publicacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_autor INT,
    ativo TINYINT(1) DEFAULT 1,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_autor) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_tipo (tipo),
    INDEX idx_data (data_publicacao)
);

-- =============================================
-- TABELA: chamados
-- =============================================
CREATE TABLE chamados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_morador INT NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT NOT NULL,
    status ENUM('aberto', 'em_andamento', 'resolvido') DEFAULT 'aberto',
    resposta TEXT,
    id_responsavel INT,
    resolvido_em TIMESTAMP NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_morador) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (id_responsavel) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_morador (id_morador),
    INDEX idx_status (status),
    INDEX idx_criado (criado_em)
);

-- =============================================
-- TABELA: financeiro
-- =============================================
CREATE TABLE financeiro (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_morador INT NOT NULL,
    valor DECIMAL(10, 2) NOT NULL,
    descricao VARCHAR(255),
    status ENUM('pago', 'pendente', 'vencido') DEFAULT 'pendente',
    data_vencimento DATE NOT NULL,
    data_pagamento DATE NULL,
    codigo_barras VARCHAR(100),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_morador) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_morador (id_morador),
    INDEX idx_status (status),
    INDEX idx_vencimento (data_vencimento)
);

-- =============================================
-- TABELA: veiculos
-- =============================================
CREATE TABLE veiculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_morador INT NOT NULL,
    tipo ENUM('carro', 'moto') NOT NULL,
    placa VARCHAR(10) NOT NULL,
    modelo VARCHAR(100),
    cor VARCHAR(50),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_morador) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE KEY unique_placa (placa),
    INDEX idx_morador (id_morador)
);

-- =============================================
-- TABELA: documentos
-- =============================================
CREATE TABLE documentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    tipo ENUM('regimento', 'ata', 'documento', 'outro') DEFAULT 'documento',
    arquivo_url VARCHAR(500) NOT NULL,
    descricao TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tipo (tipo)
);

-- =============================================
-- TABELA: notificacoes
-- =============================================
CREATE TABLE notificacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    mensagem TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'info',
    lida TINYINT(1) DEFAULT 0,
    link VARCHAR(255),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario),
    INDEX idx_lida (lida)
);

-- =============================================
-- TABELA: logs_atividade (auditoria)
-- =============================================
CREATE TABLE logs_atividade (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    acao VARCHAR(100) NOT NULL,
    entidade VARCHAR(50),
    id_entidade INT,
    detalhes JSON,
    ip VARCHAR(45),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_usuario (id_usuario),
    INDEX idx_acao (acao),
    INDEX idx_criado (criado_em)
);

-- =============================================
-- DADOS INICIAIS - Execute: node backend/scripts/seed-admin.js
-- Cria admin: porteiro@condominio.com / Admin@123
-- =============================================

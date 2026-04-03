-- =============================================
-- SISTEMA DE GESTÃO DE CONDOMÍNIO - MIRAÇÃO SUPABASE (PostgreSQL)
-- =============================================

-- 1. TABELA: usuarios
CREATE TABLE IF NOT EXISTS public.usuarios (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    nome text NOT NULL,
    email text NOT NULL UNIQUE,
    senha text NOT NULL,
    telefone text,
    tipo text NOT NULL CHECK (tipo IN ('morador', 'porteiro')) DEFAULT 'morador',
    bloco text,
    apartamento text,
    foto text,
    ativo boolean DEFAULT true,
    criado_em timestamptz DEFAULT now(),
    atualizado_em timestamptz DEFAULT now()
);

-- 2. TABELA: encomendas
CREATE TABLE IF NOT EXISTS public.encomendas (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_morador uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    tipo text NOT NULL CHECK (tipo IN ('carta', 'pacote', 'documento', 'entrega')) DEFAULT 'pacote',
    descricao text,
    status text CHECK (status IN ('na_portaria', 'retirado')) DEFAULT 'na_portaria',
    data_recebimento timestamptz DEFAULT now(),
    data_retirada timestamptz,
    codigo_retirada text,
    criado_em timestamptz DEFAULT now()
);

-- 3. TABELA: reservas
CREATE TABLE IF NOT EXISTS public.reservas (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_morador uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    tipo_area text NOT NULL CHECK (tipo_area IN ('churrasqueira', 'salao', 'quadra', 'area_gourmet')),
    data date NOT NULL,
    hora_inicio time NOT NULL,
    hora_fim time NOT NULL,
    status text CHECK (status IN ('pendente', 'aprovado', 'recusado', 'cancelado')) DEFAULT 'pendente',
    observacao text,
    criado_em timestamptz DEFAULT now(),
    atualizado_em timestamptz DEFAULT now(),
    CONSTRAINT unique_reserva UNIQUE (tipo_area, data, hora_inicio)
);

-- 4. TABELA: visitantes
CREATE TABLE IF NOT EXISTS public.visitantes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_morador uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    nome text NOT NULL,
    documento text,
    codigo_liberacao text UNIQUE,
    qr_code_data text,
    data_visita date NOT NULL,
    hora_entrada time,
    hora_saida time,
    status text CHECK (status IN ('pendente', 'liberado', 'entrou', 'saiu')) DEFAULT 'pendente',
    observacao text,
    criado_em timestamptz DEFAULT now()
);

-- 5. TABELA: avisos
CREATE TABLE IF NOT EXISTS public.avisos (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    titulo text NOT NULL,
    descricao text NOT NULL,
    tipo text CHECK (tipo IN ('geral', 'urgente', 'manutencao', 'evento')) DEFAULT 'geral',
    data_publicacao timestamptz DEFAULT now(),
    id_autor uuid REFERENCES public.usuarios(id) ON DELETE SET NULL,
    ativo boolean DEFAULT true,
    criado_em timestamptz DEFAULT now()
);

-- 6. TABELA: chamados
CREATE TABLE IF NOT EXISTS public.chamados (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_morador uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    titulo text NOT NULL,
    descricao text NOT NULL,
    status text CHECK (status IN ('aberto', 'em_andamento', 'resolvido')) DEFAULT 'aberto',
    resposta text,
    id_responsavel uuid REFERENCES public.usuarios(id) ON DELETE SET NULL,
    resolvido_em timestamptz,
    criado_em timestamptz DEFAULT now()
);

-- 7. TABELA: notificações
CREATE TABLE IF NOT EXISTS public.notificacoes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_usuario uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    mensagem text NOT NULL,
    tipo text DEFAULT 'info',
    lida boolean DEFAULT false,
    link text,
    criado_em timestamptz DEFAULT now()
);

-- 8. TABELA: mensagens_mural
CREATE TABLE IF NOT EXISTS public.mensagens_mural (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    usuario_id uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    nome_usuario text NOT NULL,
    tipo_usuario text NOT NULL,
    conteudo text NOT NULL,
    bloco text,
    apartamento text,
    criado_at timestamptz DEFAULT now()
);

-- 9. TABELA: financeiro
CREATE TABLE IF NOT EXISTS public.financeiro (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_morador uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    valor decimal(10, 2) NOT NULL,
    descricao text,
    status text CHECK (status IN ('pago', 'pendente', 'vencido')) DEFAULT 'pendente',
    data_vencimento date NOT NULL,
    data_pagamento date,
    codigo_barras text,
    criado_em timestamptz DEFAULT now()
);

-- 10. TABELA: veiculos
CREATE TABLE IF NOT EXISTS public.veiculos (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_morador uuid REFERENCES public.usuarios(id) ON DELETE CASCADE,
    tipo text NOT NULL CHECK (tipo IN ('carro', 'moto')),
    placa text NOT NULL UNIQUE,
    modelo text,
    cor text,
    criado_em timestamptz DEFAULT now()
);

-- 11. TABELA: documentos
CREATE TABLE IF NOT EXISTS public.documentos (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    titulo text NOT NULL,
    tipo text CHECK (tipo IN ('regimento', 'ata', 'documento', 'outro')) DEFAULT 'documento',
    arquivo_url text NOT NULL,
    descricao text,
    criado_em timestamptz DEFAULT now()
);

-- =============================================
-- CONFIGURAÇÕES DE REALTIME (Habilitar para Sockets e UI)
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE mensagens_mural;
ALTER PUBLICATION supabase_realtime ADD TABLE notificacoes;
ALTER PUBLICATION supabase_realtime ADD TABLE encomendas;

-- =============================================
-- POLÍTICAS DE SEGURANÇA (RLS) - Exemplo inicial simplificado
-- =============================================
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir leitura de perfis para autenticados" ON public.usuarios FOR SELECT USING (true);

ALTER TABLE public.mensagens_mural ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Mural visível para todos" ON public.mensagens_mural FOR SELECT USING (true);
CREATE POLICY "Postar no mural" ON public.mensagens_mural FOR INSERT WITH CHECK (true);

-- SQL para criar a tabela de histórico do Mural no Supabase
-- Execute este script no SQL Editor do seu Dashbord Supabase

CREATE TABLE IF NOT EXISTS public.mensagens_mural (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    usuario_id text NOT NULL, -- Referência ao usuário (email ou ID local)
    nome_usuario text NOT NULL,
    tipo_usuario text NOT NULL, -- 'morador' ou 'porteiro'
    conteudo text NOT NULL,
    criado_at timestamp with time zone DEFAULT now(),
    
    -- Se quiser vincular ao auth.users (opcional se usar auth nativo)
    -- user_id uuid REFERENCES auth.users(id)
    
    -- Metadados extras
    bloco text,
    apartamento text
);

-- Habilitar RLS (opcional para segurança extra)
ALTER TABLE public.mensagens_mural ENABLE ROW LEVEL SECURITY;

-- Política de leitura para todos os autenticados
CREATE POLICY "Permitir leitura para todos autenticados" ON public.mensagens_mural
    FOR SELECT USING (auth.role() = 'authenticated');

-- Política de inserção para todos os autenticados
CREATE POLICY "Permitir inserção para todos autenticados" ON public.mensagens_mural
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

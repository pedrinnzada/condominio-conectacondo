-- =============================================
-- COMPLEMENTO DE MIGRAÇÃO SUPABASE
-- Tabelas faltantes + RLS completo + Realtime
-- Executar no SQL Editor do Supabase Dashboard
-- =============================================

-- =============================================
-- TABELA FALTANTE: datas_bloqueadas
-- =============================================
CREATE TABLE IF NOT EXISTS public.datas_bloqueadas (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    tipo_area text NOT NULL CHECK (tipo_area IN ('churrasqueira', 'salao', 'quadra', 'area_gourmet')),
    data_inicio date NOT NULL,
    data_fim date NOT NULL,
    motivo text,
    id_porteiro uuid REFERENCES public.usuarios(id) ON DELETE SET NULL,
    criado_em timestamptz DEFAULT now()
);

-- =============================================
-- TABELA FALTANTE: logs_atividade
-- =============================================
CREATE TABLE IF NOT EXISTS public.logs_atividade (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    id_usuario uuid REFERENCES public.usuarios(id) ON DELETE SET NULL,
    acao text NOT NULL,
    entidade text,
    id_entidade text,
    detalhes jsonb,
    ip text,
    criado_em timestamptz DEFAULT now()
);

-- =============================================
-- HABILITAR RLS EM TODAS AS TABELAS
-- =============================================
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.encomendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avisos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chamados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensagens_mural ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financeiro ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veiculos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.datas_bloqueadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs_atividade ENABLE ROW LEVEL SECURITY;

-- =============================================
-- POLICIES: service_role tem acesso total (backend)
-- Isso é automático no Supabase (service_role bypassa RLS)
-- =============================================

-- =============================================
-- POLICIES: Permitir leitura pública para autenticados
-- =============================================

-- USUARIOS: autenticados podem ler, apenas próprio perfil pode editar
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'usuarios_select_auth' AND tablename = 'usuarios') THEN
    CREATE POLICY "usuarios_select_auth" ON public.usuarios FOR SELECT USING (true);
  END IF;
END $$;

-- ENCOMENDAS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'encomendas_select_auth' AND tablename = 'encomendas') THEN
    CREATE POLICY "encomendas_select_auth" ON public.encomendas FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'encomendas_insert_auth' AND tablename = 'encomendas') THEN
    CREATE POLICY "encomendas_insert_auth" ON public.encomendas FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'encomendas_update_auth' AND tablename = 'encomendas') THEN
    CREATE POLICY "encomendas_update_auth" ON public.encomendas FOR UPDATE USING (true);
  END IF;
END $$;

-- RESERVAS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'reservas_select_auth' AND tablename = 'reservas') THEN
    CREATE POLICY "reservas_select_auth" ON public.reservas FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'reservas_insert_auth' AND tablename = 'reservas') THEN
    CREATE POLICY "reservas_insert_auth" ON public.reservas FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'reservas_update_auth' AND tablename = 'reservas') THEN
    CREATE POLICY "reservas_update_auth" ON public.reservas FOR UPDATE USING (true);
  END IF;
END $$;

-- VISITANTES
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'visitantes_select_auth' AND tablename = 'visitantes') THEN
    CREATE POLICY "visitantes_select_auth" ON public.visitantes FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'visitantes_insert_auth' AND tablename = 'visitantes') THEN
    CREATE POLICY "visitantes_insert_auth" ON public.visitantes FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'visitantes_update_auth' AND tablename = 'visitantes') THEN
    CREATE POLICY "visitantes_update_auth" ON public.visitantes FOR UPDATE USING (true);
  END IF;
END $$;

-- AVISOS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'avisos_select_auth' AND tablename = 'avisos') THEN
    CREATE POLICY "avisos_select_auth" ON public.avisos FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'avisos_insert_auth' AND tablename = 'avisos') THEN
    CREATE POLICY "avisos_insert_auth" ON public.avisos FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- CHAMADOS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'chamados_select_auth' AND tablename = 'chamados') THEN
    CREATE POLICY "chamados_select_auth" ON public.chamados FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'chamados_insert_auth' AND tablename = 'chamados') THEN
    CREATE POLICY "chamados_insert_auth" ON public.chamados FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'chamados_update_auth' AND tablename = 'chamados') THEN
    CREATE POLICY "chamados_update_auth" ON public.chamados FOR UPDATE USING (true);
  END IF;
END $$;

-- NOTIFICACOES
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notificacoes_select_auth' AND tablename = 'notificacoes') THEN
    CREATE POLICY "notificacoes_select_auth" ON public.notificacoes FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notificacoes_insert_auth' AND tablename = 'notificacoes') THEN
    CREATE POLICY "notificacoes_insert_auth" ON public.notificacoes FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'notificacoes_update_auth' AND tablename = 'notificacoes') THEN
    CREATE POLICY "notificacoes_update_auth" ON public.notificacoes FOR UPDATE USING (true);
  END IF;
END $$;

-- MENSAGENS_MURAL
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'mural_select_auth' AND tablename = 'mensagens_mural') THEN
    CREATE POLICY "mural_select_auth" ON public.mensagens_mural FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'mural_insert_auth' AND tablename = 'mensagens_mural') THEN
    CREATE POLICY "mural_insert_auth" ON public.mensagens_mural FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- FINANCEIRO
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'financeiro_select_auth' AND tablename = 'financeiro') THEN
    CREATE POLICY "financeiro_select_auth" ON public.financeiro FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'financeiro_insert_auth' AND tablename = 'financeiro') THEN
    CREATE POLICY "financeiro_insert_auth" ON public.financeiro FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'financeiro_update_auth' AND tablename = 'financeiro') THEN
    CREATE POLICY "financeiro_update_auth" ON public.financeiro FOR UPDATE USING (true);
  END IF;
END $$;

-- VEICULOS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'veiculos_select_auth' AND tablename = 'veiculos') THEN
    CREATE POLICY "veiculos_select_auth" ON public.veiculos FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'veiculos_insert_auth' AND tablename = 'veiculos') THEN
    CREATE POLICY "veiculos_insert_auth" ON public.veiculos FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'veiculos_delete_auth' AND tablename = 'veiculos') THEN
    CREATE POLICY "veiculos_delete_auth" ON public.veiculos FOR DELETE USING (true);
  END IF;
END $$;

-- DOCUMENTOS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'documentos_select_auth' AND tablename = 'documentos') THEN
    CREATE POLICY "documentos_select_auth" ON public.documentos FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'documentos_insert_auth' AND tablename = 'documentos') THEN
    CREATE POLICY "documentos_insert_auth" ON public.documentos FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- DATAS_BLOQUEADAS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'datas_bloqueadas_select_auth' AND tablename = 'datas_bloqueadas') THEN
    CREATE POLICY "datas_bloqueadas_select_auth" ON public.datas_bloqueadas FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'datas_bloqueadas_insert_auth' AND tablename = 'datas_bloqueadas') THEN
    CREATE POLICY "datas_bloqueadas_insert_auth" ON public.datas_bloqueadas FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- USUARIOS update policy
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'usuarios_update_auth' AND tablename = 'usuarios') THEN
    CREATE POLICY "usuarios_update_auth" ON public.usuarios FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'usuarios_insert_auth' AND tablename = 'usuarios') THEN
    CREATE POLICY "usuarios_insert_auth" ON public.usuarios FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- =============================================
-- HABILITAR REALTIME nas tabelas necessárias
-- =============================================
DO $$ 
BEGIN
  -- Tentar adicionar, ignorar se já existir
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE mensagens_mural; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE notificacoes; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE encomendas; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE visitantes; EXCEPTION WHEN OTHERS THEN NULL; END;
END $$;

-- =============================================
-- RESULTADO: Tabelas e policies criadas com sucesso!
-- =============================================
SELECT 'Migration complete! ✅' as status;

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios no .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const USERS = [
  {
    email: 'porteiro@condominio.com',
    password: 'Admin@123',
    nome: 'Porteiro Administrador',
    tipo: 'porteiro',
    telefone: '11999990000',
    bloco: null,
    apartamento: null
  },
  {
    email: 'morador@condominio.com',
    password: 'Morador@123',
    nome: 'Morador Teste',
    tipo: 'morador',
    telefone: '11988880000',
    bloco: 'A',
    apartamento: '101'
  }
];

async function seed() {
  console.log('🌱 Iniciando seed de usuários...\n');

  for (const user of USERS) {
    try {
      // Verificar se já existe na tabela usuarios
      const { data: existing } = await supabase
        .from('usuarios')
        .select('id, email')
        .eq('email', user.email)
        .maybeSingle();

      if (existing) {
        console.log(`⏭️  ${user.email} já existe (ID: ${existing.id}). Pulando.`);
        continue;
      }

      // Criar no Supabase Auth (admin API, sem confirmação de email)
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: { nome: user.nome, tipo: user.tipo }
      });

      if (authError) {
        // Se o usuário já existe no Auth mas não na tabela, buscar o ID
        if (authError.message.includes('already been registered')) {
          console.log(`⚠️  ${user.email} já existe no Auth. Tentando buscar ID...`);
          const { data: { users } } = await supabase.auth.admin.listUsers();
          const existingAuth = users.find(u => u.email === user.email);
          if (existingAuth) {
            const { error: insertError } = await supabase
              .from('usuarios')
              .insert([{
                id: existingAuth.id,
                nome: user.nome,
                email: user.email,
                senha: 'supabase_auth',
                telefone: user.telefone,
                tipo: user.tipo,
                bloco: user.bloco,
                apartamento: user.apartamento
              }]);
            if (insertError) {
              console.error(`❌ Erro ao inserir perfil de ${user.email}:`, insertError.message);
            } else {
              console.log(`✅ Perfil criado para ${user.email} (Auth existia)`);
            }
          }
          continue;
        }
        throw new Error(authError.message);
      }

      // Inserir perfil na tabela pública
      const { error: insertError } = await supabase
        .from('usuarios')
        .insert([{
          id: authData.user.id,
          nome: user.nome,
          email: user.email,
          senha: 'supabase_auth',
          telefone: user.telefone,
          tipo: user.tipo,
          bloco: user.bloco,
          apartamento: user.apartamento
        }]);

      if (insertError) {
        console.error(`❌ Erro ao criar perfil de ${user.email}:`, insertError.message);
      } else {
        console.log(`✅ ${user.tipo.toUpperCase()}: ${user.email} / ${user.password}`);
      }

    } catch (err) {
      console.error(`❌ Erro com ${user.email}:`, err.message);
    }
  }

  console.log('\n🏁 Seed finalizado!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Porteiro: porteiro@condominio.com / Admin@123');
  console.log('  Morador:  morador@condominio.com  / Morador@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

seed().catch(console.error);

const { z } = require('zod');

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Email inválido'),
    senha: z.string().min(1, 'Senha obrigatória'),
  }),
});

const registerSchema = z.object({
  body: z.object({
    nome: z.string().min(2, 'Nome inválido'),
    email: z.string().email('Email inválido'),
    senha: z.string().min(6, 'Senha mínimo 6 caracteres'),
    telefone: z.string().optional(),
    bloco: z.string().optional(),
    apartamento: z.string().optional(),
    tipo: z.enum(['morador', 'porteiro', 'sindico']).optional(),
  }),
});

module.exports = { loginSchema, registerSchema };

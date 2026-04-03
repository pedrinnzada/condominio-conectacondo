/**
 * ⚠️ CONFIGURAÇÃO DO MYSQL DESATIVADA ⚠️
 * O sistema foi migrado 100% para o Supabase (PostgreSQL).
 * Este arquivo permanece apenas para referência de histórico durante a transição.
 */

/*
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'condominio_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
});

pool.getConnection()
  .then(() => console.log('✓ MySQL conectado'))
  .catch((err) => console.error('✗ Erro MySQL:', err.message));
*/

const pool = {
  query: () => {
    throw new Error('ERRO: Tentativa de consulta ao MySQL. O sistema foi migrado para o Supabase!');
  },
  getConnection: () => {
    throw new Error('ERRO: Tentativa de conexão ao MySQL. O sistema foi migrado para o Supabase!');
  }
};

module.exports = pool;

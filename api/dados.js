// Versão da Vercel: usa o Neon. No Netlify, veja netlify/functions/dados.mjs.
import { neon } from '@neondatabase/serverless';
import { dados } from '../lib/dados.js';

export default dados(async () => {
  const sql = neon(process.env.DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS central (chave text PRIMARY KEY, valor text NOT NULL, atualizado timestamptz DEFAULT now())`;
  return sql;
});

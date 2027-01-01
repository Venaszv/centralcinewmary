import { neon } from '@neondatabase/serverless';
import { liberado } from '../lib/senha.js';

export default async function handler(req, res) {
  if (!liberado(req, res)) return;
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS central (chave text PRIMARY KEY, valor text NOT NULL, atualizado timestamptz DEFAULT now())`;
    const { v } = req.body || {};
    if (typeof v === 'string') {
      await sql`INSERT INTO central (chave, valor) VALUES ('central', ${v})
        ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado = now()`;
      return res.json({ ok: true });
    }
    const linhas = await sql`SELECT valor FROM central WHERE chave = 'central'`;
    res.json({ v: linhas[0]?.valor ?? null });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Banco de dados indisponível.' });
  }
}

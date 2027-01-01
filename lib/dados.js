import { liberado } from './senha.js';

// Lê e grava a central inteira numa linha só. "conectar" devolve a função sql do banco usado.
export const dados = conectar => async (req, res) => {
  if (!liberado(req, res)) return;
  try {
    const sql = await conectar();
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
};

export function liberado(req, res) {
  const senha = process.env.APP_SENHA;
  if (req.method !== 'POST') { res.status(405).end(); return false; }
  if (!senha) { res.status(500).json({ erro: 'Falta configurar a variável APP_SENHA.' }); return false; }
  if (decodeURIComponent(req.headers['x-senha'] || '') !== senha) { res.status(401).json({ erro: 'Senha incorreta.' }); return false; }
  return true;
}

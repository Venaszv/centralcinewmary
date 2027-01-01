import { liberado } from '../lib/senha.js';

async function gemini(parts, busca) {
  const modelo = (busca && process.env.GEMINI_SEARCH_MODEL) || process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], ...(busca && { tools: [{ google_search: {} }] }) }),
  });
  const j = await r.json();
  if (!r.ok) {
    console.error(j);
    throw new Error(r.status === 429
      ? (busca ? 'Busca na web sem cota. Ative o faturamento no Gemini.' : 'Limite do Gemini atingido. Espere um pouco.')
      : `O Gemini recusou o pedido (${r.status}).`);
  }
  const c = j.candidates?.[0];
  return {
    text: (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''),
    links: c?.groundingMetadata?.groundingChunks?.map(g => g.web).filter(Boolean) || [],
  };
}

// A busca do Google devolve links de redirecionamento; aqui pegamos o endereço real.
async function real(url) {
  try {
    const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(4000) });
    return r.headers.get('location') || url;
  } catch { return url; }
}

export default async function handler(req, res) {
  if (!liberado(req, res)) return;
  try {
    const { content, busca } = req.body;
    const parts = typeof content === 'string' ? [{ text: content }] : content.map(b =>
      b.type === 'image' ? { inline_data: { mime_type: 'image/jpeg', data: b.source.data } } : { text: b.text });
    if (!busca) return res.json({ text: (await gemini(parts)).text, sources: [] });

    const pesquisa = await gemini(parts, true);
    const sources = await Promise.all(pesquisa.links.slice(0, 12).map(async l => ({ url: await real(l.uri), title: l.title })));
    const final = await gemini([{ text: `${content}\n\nUse só a pesquisa abaixo. Nos campos "url", copie exatamente um link da lista.\nPesquisa:\n${pesquisa.text}\n\nLinks:\n${sources.map(s => `- ${s.title}: ${s.url}`).join('\n')}` }]);
    res.json({ text: final.text, sources });
  } catch (e) {
    console.error(e);
    res.status(502).json({ erro: e.message });
  }
}

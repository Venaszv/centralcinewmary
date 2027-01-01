import { liberado } from '../lib/senha.js';

async function gemini(parts, busca) {
  const modelo = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], ...(busca && { tools: [{ google_search: {} }] }) }),
  });
  const j = await r.json();
  if (!r.ok) {
    console.error(j);
    throw new Error(r.status === 429 ? 'Limite do Gemini atingido. Espere um pouco.' : `O Gemini recusou o pedido (${r.status}).`);
  }
  const c = j.candidates?.[0];
  return {
    text: (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''),
    links: c?.groundingMetadata?.groundingChunks?.map(g => g.web).filter(Boolean) || [],
  };
}

// Busca gratuita pelo Tavily (1 crédito por busca).
async function pesquisar(pedido) {
  if (!process.env.TAVILY_API_KEY) throw new Error('Falta configurar TAVILY_API_KEY na Vercel.');
  const { text } = await gemini([{ text: `Escreva só uma consulta de busca curta (máximo 15 palavras), sem aspas, para atender a este pedido:\n${pedido}` }]);
  const r = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.TAVILY_API_KEY}` },
    body: JSON.stringify({ query: text.trim().slice(0, 380), max_results: 8, search_depth: 'basic' }),
  });
  if (!r.ok) throw new Error(r.status === 429 || r.status === 432 ? 'Limite de buscas do Tavily atingido.' : `A busca falhou (${r.status}).`);
  return (await r.json()).results || [];
}

// Reserva: busca do Google pelo Gemini (precisa de faturamento). Troca os links de redirecionamento pelos reais.
async function pesquisarGoogle(pedido) {
  const { text, links } = await gemini([{ text: pedido }], true);
  return Promise.all(links.slice(0, 8).map(async (l, i) => {
    let url = l.uri;
    try { url = (await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(4000) })).headers.get('location') || url; } catch {}
    return { url, title: l.title, content: i ? '' : text };
  }));
}

export default async function handler(req, res) {
  if (!liberado(req, res)) return;
  try {
    const { content, busca } = req.body;
    const parts = typeof content === 'string' ? [{ text: content }] : content.map(b =>
      b.type === 'image' ? { inline_data: { mime_type: 'image/jpeg', data: b.source.data } } : { text: b.text });
    if (!busca) return res.json({ text: (await gemini(parts)).text, sources: [] });

    const achados = await pesquisar(content).catch(async erro => {
      console.error(erro);
      return pesquisarGoogle(content).catch(() => { throw erro; });
    });
    const sources = achados.map(x => ({ url: x.url, title: x.title }));
    const final = await gemini([{ text: `${content}\n\nUse só a pesquisa abaixo. Nos campos "url", copie exatamente um link da pesquisa.\n\n${achados.map(x => `- ${x.title}\n${x.url}\n${x.content}`).join('\n\n')}` }]);
    res.json({ text: final.text, sources });
  } catch (e) {
    console.error(e);
    res.status(502).json({ erro: e.message });
  }
}

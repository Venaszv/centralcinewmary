import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { liberado } from '../lib/senha.js';

const PERMITIDAS = ['getBestTimeToPostByNetwork', 'getAnalyticsDataByMetrics']; // só leitura

export default async function handler(req, res) {
  if (!liberado(req, res)) return;
  const { tool, args } = req.body || {};
  if (!PERMITIDAS.includes(tool)) return res.status(400).json({ erro: 'Ferramenta não permitida.' });
  if (!process.env.METRICOOL_TOKEN) return res.status(500).json({ erro: 'Metricool não configurado.' });
  const client = new Client({ name: 'central-da-ana', version: '1.0.0' });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL('https://ai.metricool.com/mcp'), {
      requestInit: { headers: { 'X-Mc-Auth': process.env.METRICOOL_TOKEN } },
    }));
    const r = await client.callTool({ name: tool, arguments: args });
    if (r.isError) throw new Error(JSON.stringify(r.content));
    res.json({ content: r.content });
  } catch (e) {
    console.error(e);
    res.status(502).json({ erro: 'O Metricool não respondeu.' });
  } finally {
    await client.close().catch(() => {});
  }
}

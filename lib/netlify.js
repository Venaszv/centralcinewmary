// Deixa o mesmo código da pasta api/ rodar no Netlify.
export const adaptar = handler => async request => {
  const req = {
    method: request.method,
    headers: Object.fromEntries(request.headers),
    body: await request.json().catch(() => ({})),
  };
  let status = 200, resposta;
  const res = {
    status(s) { status = s; return res; },
    json(j) { resposta = Response.json(j, { status }); },
    end() { resposta = new Response(null, { status }); },
  };
  await handler(req, res);
  return resposta;
};

// Função serverless da Vercel. O Client Secret fica só no servidor.
const crypto = require('crypto');

module.exports = async (req, res) => {
  const { LINKEDIN_CLIENT_ID: id, LINKEDIN_CLIENT_SECRET: secret } = process.env;
  const base = `https://${req.headers.host}`;
  const redirect = `${base}/api/linkedin`;
  const ir = (url) => { res.writeHead(302, { Location: url }); res.end(); };
  const { code, state, error } = req.query;
  if (!id || !secret) return ir('/index.html#li_erro=1');

  if (!code && !error) {
    const novo = crypto.randomBytes(16).toString('hex');
    res.setHeader('Set-Cookie', `li_state=${novo}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600`);
    const q = new URLSearchParams({ response_type: 'code', client_id: id, redirect_uri: redirect, state: novo, scope: 'openid profile email' });
    return ir(`https://www.linkedin.com/oauth/v2/authorization?${q}`);
  }

  try {
    const salvo = /li_state=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
    if (error || !salvo || salvo !== state) throw new Error('retorno inválido');
    const token = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      body: new URLSearchParams({ grant_type: 'authorization_code', code, client_id: id, client_secret: secret, redirect_uri: redirect }),
    }).then((r) => r.json());
    const u = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${token.access_token}` },
    }).then((r) => { if (!r.ok) throw new Error('userinfo'); return r.json(); });
    ir(`/index.html#${new URLSearchParams({ li_nome: u.name, li_email: u.email || '' })}`);
  } catch {
    ir('/index.html#li_erro=1');
  }
};

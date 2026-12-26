// Função serverless da Vercel. O Client Secret fica só no servidor.
const crypto = require('crypto');

module.exports = async (req, res) => {
  const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env;
  const redirect = `https://${req.headers.host}/api/github`;
  const ir = (url) => { res.writeHead(302, { Location: url }); res.end(); };
  const { code, state, error } = req.query;
  if (!id || !secret) return ir('/index.html#gh_erro=1');

  if (!code && !error) {
    const novo = crypto.randomBytes(16).toString('hex');
    res.setHeader('Set-Cookie', `gh_state=${novo}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600`);
    const q = new URLSearchParams({ client_id: id, redirect_uri: redirect, state: novo, scope: 'read:user user:email' });
    return ir(`https://github.com/login/oauth/authorize?${q}`);
  }

  try {
    const salvo = /gh_state=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
    if (error || !salvo || salvo !== state) throw new Error('retorno inválido');
    const token = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams({ client_id: id, client_secret: secret, code, redirect_uri: redirect }),
    }).then((r) => r.json());
    const api = (rota) => fetch(`https://api.github.com${rota}`, {
      headers: { Authorization: `Bearer ${token.access_token}`, 'User-Agent': 'azius' },
    }).then((r) => { if (!r.ok) throw new Error('api'); return r.json(); });
    const [u, emails] = await Promise.all([api('/user'), api('/user/emails')]);
    const email = emails.find((e) => e.primary && e.verified)?.email || '';
    ir(`/index.html#${new URLSearchParams({ gh_nome: u.name || u.login, gh_email: email })}`);
  } catch {
    ir('/index.html#gh_erro=1');
  }
};

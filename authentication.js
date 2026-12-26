// Demonstração no navegador: para contas reais, valide os tokens no backend.
const GOOGLE_CLIENT_ID = '446437390712-crblhq4mra859chqfsd1q2qct679j7jd.apps.googleusercontent.com';

function conectado(n, mail) {
  if (nome && n) nome.value = n;
  if (mail) email.value = mail;
  [nome, email].filter(Boolean).forEach((c) => c.value && marcar(c, false));
  mensagem(`Conectado como ${n || mail}`, true);
}

// Google
window.addEventListener('load', () => {
  if (!window.google) return;
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: ({ credential }) => {
      const b64 = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const dados = JSON.parse(new TextDecoder().decode(bytes)); // mantém os acentos
      conectado(dados.name, dados.email);
    },
  });
  google.accounts.id.renderButton(document.getElementById('google-signin-btn'), { theme: 'outline', size: 'large' });
});

document.getElementById('btn-google').addEventListener('click', (e) => {
  e.preventDefault();
  const botao = document.querySelector('#google-signin-btn [role="button"]');
  if (botao) botao.click();
  else if (window.google) google.accounts.id.prompt();
  else mensagem('Google indisponível. Recarregue a página.');
});

// Retorno do LinkedIn (vem de /api/linkedin)
const retorno = new URLSearchParams(location.hash.slice(1));
if (retorno.has('li_nome')) conectado(retorno.get('li_nome'), retorno.get('li_email'));
if (retorno.has('li_erro')) mensagem('Não foi possível entrar com o LinkedIn.');
if (retorno.has('gh_nome')) conectado(retorno.get('gh_nome'), retorno.get('gh_email'));
if (retorno.has('gh_erro')) mensagem('Não foi possível entrar com o GitHub.');
if (location.hash) history.replaceState(null, '', location.pathname);

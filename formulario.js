const $ = (s) => document.querySelector(s);
const form = $('form');
const nome = $('.nome-usuario'); // não existe no login
const email = $('.email-usuario');
const senha = $('.senha-usuario');
const status = $('#pfinal');
const toggle = $('.toggle-password');

function mensagem(texto, ok = false) {
  status.textContent = texto;
  status.classList.toggle('ok', ok);
}

function marcar(input, erro) {
  input.closest('.label-123').classList.toggle('active2', erro);
  input.setAttribute('aria-invalid', erro);
}

toggle.addEventListener('click', () => {
  const mostrar = senha.type === 'password';
  senha.type = mostrar ? 'text' : 'password';
  toggle.innerHTML = `<i class="fa-solid ${mostrar ? 'fa-lock-open' : 'fa-lock'}"></i>`;
  toggle.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
});

document.querySelector('[data-ir]').addEventListener('click', (e) => {
  location.href = e.currentTarget.dataset.ir;
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const campos = [nome, email, senha].filter(Boolean);
  campos.forEach((c) => marcar(c, !c.value.trim()));
  if (campos.some((c) => !c.value.trim())) return mensagem('Preencha todos os campos para continuar.');

  const erros = [];
  const validar = (input, ok, texto) => {
    marcar(input, !ok);
    if (!ok) erros.push(texto);
  };
  if (nome) validar(nome, /^\p{L}[\p{L}\p{M}\d ._'-]{2,}$/u.test(nome.value.trim()), 'Nome inválido.');
  validar(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), 'Email inválido.');
  // No login não se aplica a regra de criação de senha
  if (nome) validar(senha, /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/.test(senha.value), 'Senha: 8+ caracteres, com letra, número e símbolo.');

  if (erros.length) return mensagem(erros.join(' '));
  mensagem(nome ? 'Dados do cadastro válidos!' : 'Dados de login válidos!', true);
});

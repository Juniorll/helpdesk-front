// js/pagina-login.js · página: entrar e criar conta
// Rotas usadas: POST /api/auth/login e POST /api/auth/cadastro
import { login, cadastrarUsuario, ErroDaApi } from './api.js';

const formLogin = document.querySelector('#form-login');
const formCadastro = document.querySelector('#form-cadastro');
const mensagem = document.querySelector('#mensagem');

function mostrar(erro) {
  const detalhes = erro.detalhes?.length ? ': ' + erro.detalhes.join('; ') : '';
  mensagem.textContent = erro instanceof ErroDaApi ? erro.message + detalhes : 'Sem conexão com a API';
}

formLogin.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const f = new FormData(formLogin);
  try {
    await login(f.get('email'), f.get('senha'));
    window.location.href = 'index.html';
  } catch (erro) {
    mostrar(erro);
  }
});

formCadastro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const f = new FormData(formCadastro);
  try {
    await cadastrarUsuario(f.get('nome'), f.get('email'), f.get('senha'));
    await login(f.get('email'), f.get('senha'));        // já entra depois de criar a conta
    window.location.href = 'index.html';
  } catch (erro) {
    mostrar(erro);
  }
});

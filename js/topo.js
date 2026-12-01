// js/topo.js · em todas as páginas: "Olá, Ana" + Sair, ou o link Entrar
// Rota usada: GET /api/auth/me
import { api, estaLogado, sair } from './api.js';

const area = document.querySelector('#usuario');

async function iniciar() {
  if (!estaLogado()) {
    const link = document.createElement('a');
    link.href = 'login.html';
    link.textContent = 'Entrar';
    area.replaceChildren(link);
    return;
  }
  const eu = await api('/api/auth/me');
  const botao = document.createElement('button');
  botao.textContent = 'Sair';
  botao.addEventListener('click', () => { sair(); window.location.href = 'index.html'; });
  area.replaceChildren(`Olá, ${eu.nome} `, botao);
}

iniciar().catch(() => { sair(); });

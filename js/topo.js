// js/topo.js · em todas as páginas: menu, "Olá, Ana" + perfil + Sair, ou o link Entrar
// Rota usada: GET /api/auth/me
import { estaLogado, sair, usuarioAtual, NOME_PERFIL } from './api.js';

const area = document.querySelector('#usuario');
const menu = document.querySelector('.navegacao');

async function iniciar() {
  if (!estaLogado()) {
    const link = document.createElement('a');
    link.href = 'login.html';
    link.textContent = 'Entrar';
    area.replaceChildren(link);
    return;
  }
  const eu = await usuarioAtual();   // melhoria R: o perfil de agora, vindo do banco
  const botao = document.createElement('button');
  botao.textContent = 'Sair';
  botao.addEventListener('click', () => { sair(); window.location.href = 'login.html'; });
  // melhorias E e N: o perfil aparece ao lado do nome
  const perfil = document.createElement('span');
  perfil.className = 'perfil';
  perfil.textContent = NOME_PERFIL[eu.perfil] ?? eu.perfil;
  area.replaceChildren(`Olá, ${eu.nome}`, perfil, ' ', botao);
  // melhorias Q, R e U: a página Minha conta, para todo mundo que entrou
  const conta = document.createElement('a');
  conta.href = 'conta.html';
  conta.textContent = 'Minha conta';
  menu.append(conta);
  // melhoria N: só o administrador vê o link da página de usuários
  if (eu.perfil === 'admin') {
    const link = document.createElement('a');
    link.href = 'usuarios.html';
    link.textContent = 'Usuários';
    menu.append(link);
  }
}

iniciar().catch(() => { sair(); });

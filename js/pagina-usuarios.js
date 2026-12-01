// js/pagina-usuarios.js · página nova (melhoria N): o administrador muda o perfil de cada usuário
// e redefine a senha de quem esqueceu (melhoria Q)
// Rotas usadas: GET /api/usuarios, PATCH /api/usuarios/:id/perfil e PATCH /api/usuarios/:id/senha (só admin)
import { api, estaLogado, usuarioAtual, NOME_PERFIL } from './api.js';

const corpo = document.querySelector('#usuarios');          // o <tbody> da tabela
const mensagem = document.querySelector('#mensagem');

function celula(conteudo) {
  const td = document.createElement('td');
  td.append(conteudo);
  return td;
}

async function carregar() {
  const usuarios = await api('/api/usuarios');
  const eu = await usuarioAtual();
  corpo.replaceChildren(...usuarios.map((u) => {
    const select = document.createElement('select');
    select.append(...Object.entries(NOME_PERFIL).map(([valor, texto]) => new Option(texto, valor)));
    select.value = u.perfil;
    select.disabled = u.id === eu.id;                       // ninguém muda o próprio perfil
    const botao = document.createElement('button');
    botao.className = 'botao sec';
    botao.textContent = 'Salvar';
    botao.disabled = u.id === eu.id;
    botao.addEventListener('click', async () => {
      try {
        await api(`/api/usuarios/${u.id}/perfil`, { metodo: 'PATCH', corpo: { perfil: select.value } });
        mensagem.textContent = `${u.nome} agora é ${NOME_PERFIL[select.value]}. Vale na próxima ação dessa pessoa (melhoria R).`;
      } catch (erro) {
        mensagem.textContent = erro.message;
      }
    });
    // melhoria Q: senha provisória para quem esqueceu
    const caixa = document.createElement('div');
    caixa.className = 'senha-provisoria';
    const provisoria = document.createElement('input');
    provisoria.type = 'text';
    provisoria.placeholder = 'mín. 6 caracteres';
    provisoria.setAttribute('aria-label', `Senha provisória para ${u.nome}`);
    const redefinir = document.createElement('button');
    redefinir.className = 'botao sec';
    redefinir.textContent = 'Redefinir';
    redefinir.disabled = u.id === eu.id;
    provisoria.disabled = u.id === eu.id;
    redefinir.addEventListener('click', async () => {
      try {
        await api(`/api/usuarios/${u.id}/senha`, { metodo: 'PATCH', corpo: { novaSenha: provisoria.value } });
        provisoria.value = '';
        mensagem.textContent = `Senha de ${u.nome} redefinida. Passe a senha provisória para a pessoa.`;
      } catch (erro) {
        mensagem.textContent = [erro.message, ...erro.detalhes].join(': ');
      }
    });
    caixa.append(provisoria, redefinir);
    const tr = document.createElement('tr');
    tr.append(celula(u.nome), celula(u.email), celula(select), celula(botao), celula(caixa));
    return tr;
  }));
}

if (!estaLogado()) {
  window.location.href = 'login.html';
} else {
  carregar().catch((erro) => { mensagem.textContent = erro.message; });   // 403: não é admin
}

// js/pagina-usuarios.js · página nova (melhoria N): o administrador muda o perfil de cada usuário
// Rotas usadas: GET /api/usuarios e PATCH /api/usuarios/:id/perfil (as duas só para admin)
import { api, estaLogado, usuarioDoToken, NOME_PERFIL } from './api.js';

const corpo = document.querySelector('#usuarios');          // o <tbody> da tabela
const mensagem = document.querySelector('#mensagem');

function celula(conteudo) {
  const td = document.createElement('td');
  td.append(conteudo);
  return td;
}

async function carregar() {
  const usuarios = await api('/api/usuarios');
  const eu = usuarioDoToken();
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
        mensagem.textContent = `${u.nome} agora é ${NOME_PERFIL[select.value]}. A mudança vale no próximo login dessa pessoa.`;
      } catch (erro) {
        mensagem.textContent = erro.message;
      }
    });
    const tr = document.createElement('tr');
    tr.append(celula(u.nome), celula(u.email), celula(select), celula(botao));
    return tr;
  }));
}

if (!estaLogado()) {
  window.location.href = 'login.html';
} else {
  carregar().catch((erro) => { mensagem.textContent = erro.message; });   // 403: não é admin
}

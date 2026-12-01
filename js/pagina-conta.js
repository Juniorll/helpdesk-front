// js/pagina-conta.js · página nova: Minha conta
// melhoria U (ver, baixar e excluir os próprios dados), Q (trocar a senha), R (sair de todos os aparelhos)
// Rotas usadas: GET /api/auth/meus-dados, PATCH /api/auth/senha, POST /api/auth/sair-de-todos, DELETE /api/auth/conta
import { api, estaLogado, salvarToken, sair, NOME_PERFIL } from './api.js';

const dados = document.querySelector('#meus-dados');
const botaoBaixar = document.querySelector('#baixar');
const formSenha = document.querySelector('#form-senha');
const avisoSenha = document.querySelector('#aviso-senha');
const botaoSairTodos = document.querySelector('#sair-todos');
const avisoSair = document.querySelector('#aviso-sair');
const formExcluir = document.querySelector('#form-excluir');
const avisoExcluir = document.querySelector('#aviso-excluir');

let copia = null;   // os dados que a API devolveu, para o botão de baixar

function linha(rotulo, valor) {
  const dt = document.createElement('dt');
  dt.textContent = rotulo;
  const dd = document.createElement('dd');
  dd.textContent = valor;
  return [dt, dd];
}

// ---- melhoria U: o que o sistema guarda sobre mim ----
async function carregar() {
  copia = await api('/api/auth/meus-dados');
  dados.replaceChildren(
    ...linha('Nome', copia.nome),
    ...linha('E-mail', copia.email),
    ...linha('Perfil', NOME_PERFIL[copia.perfil] ?? copia.perfil),
    ...linha('Conta criada em', new Date(copia.criadoEm).toLocaleString('pt-BR')),
    ...linha('Chamados abertos', String(copia.chamados.length)),
    ...linha('Comentários', String(copia.comentarios.length)),
  );
}

// baixar: transforma o objeto em um arquivo .json e "clica" num link de download
botaoBaixar.addEventListener('click', () => {
  const arquivo = new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = 'meus-dados-helpdesk.json';
  link.click();
  URL.revokeObjectURL(link.href);
});

// ---- melhoria Q: trocar a própria senha ----
formSenha.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const f = new FormData(formSenha);
  if (f.get('novaSenha') !== f.get('confirmar')) {
    avisoSenha.textContent = 'A confirmação não é igual à nova senha.';
    return;
  }
  try {
    const resposta = await api('/api/auth/senha', {
      metodo: 'PATCH',
      corpo: { senhaAtual: f.get('senhaAtual'), novaSenha: f.get('novaSenha') },
    });
    salvarToken(resposta.token);   // este aparelho continua logado; os outros saem (melhoria R)
    formSenha.reset();
    avisoSenha.textContent = 'Senha trocada. Os outros aparelhos precisam entrar de novo.';
  } catch (erro) {
    avisoSenha.textContent = [erro.message, ...erro.detalhes].join(': ');
  }
});

// ---- melhoria R: sair de todos os aparelhos ----
botaoSairTodos.addEventListener('click', async () => {
  try {
    await api('/api/auth/sair-de-todos', { metodo: 'POST' });
    sair();
    window.location.href = 'login.html';
  } catch (erro) {
    avisoSair.textContent = erro.message;
  }
});

// ---- melhoria U: excluir a conta ----
formExcluir.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (!confirm('Excluir a sua conta? Isso não pode ser desfeito.')) return;
  try {
    await api('/api/auth/conta', { metodo: 'DELETE', corpo: { senha: new FormData(formExcluir).get('senha') } });
    sair();
    window.location.href = 'login.html';
  } catch (erro) {
    avisoExcluir.textContent = [erro.message, ...erro.detalhes].join(': ');
  }
});

if (!estaLogado()) {
  window.location.href = 'login.html';
} else {
  carregar().catch((erro) => { avisoSair.textContent = erro.message; });
}

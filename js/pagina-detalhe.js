// js/pagina-detalhe.js · página: um chamado
// melhorias B (comentários), C (só o dono edita e exclui), H (cores), I (mudar o status aqui)
// N (três perfis: quem abriu, quem atende, assumir o chamado) e T (histórico de alterações)
// Rotas usadas: GET e DELETE /api/chamados/:id, PATCH /api/chamados/:id/status,
//               PATCH /api/chamados/:id/assumir, GET e POST /api/chamados/:id/comentarios,
//               GET /api/chamados/:id/historico
import { api, estaLogado, usuarioAtual, ehEquipe, ErroDaApi, NOME_PERFIL } from './api.js';
import { buscarChamado, excluirChamado } from './chamados.js';

const titulo = document.querySelector('#titulo');
const pessoas = document.querySelector('#pessoas');       // melhoria N: quem abriu e quem atende
const botaoAssumir = document.querySelector('#assumir');
const dados = document.querySelector('#dados');
const acoes = document.querySelector('#acoes');
const mensagem = document.querySelector('#mensagem');
const formStatus = document.querySelector('#form-status');
const listaComentarios = document.querySelector('#comentarios');
const formComentario = document.querySelector('#form-comentarios');
const avisoComentario = document.querySelector('#aviso-comentarios');
const listaHistorico = document.querySelector('#historico');

const id = new URLSearchParams(window.location.search).get('id');

const TEXTO = { em_andamento: 'em andamento', media: 'média' };
const STATUS = ['aberto', 'em_andamento', 'resolvido', 'fechado'];

function etiqueta(campo, valor) {
  const span = document.createElement('span');
  span.className = `etiqueta ${campo}-${valor}`;
  span.textContent = TEXTO[valor] ?? valor;
  return span;
}

function linha(rotulo, valor) {
  const dt = document.createElement('dt');
  dt.textContent = rotulo;
  const dd = document.createElement('dd');
  dd.append(valor);
  return [dt, dd];
}

async function iniciar() {
  if (!estaLogado()) {                                 // melhoria N: tudo exige login
    window.location.href = 'login.html';
    return;
  }
  mensagem.textContent = 'Carregando...';
  const item = await buscarChamado(id);
  titulo.textContent = item.titulo;
  dados.replaceChildren(
    ...linha('Descrição', item.descricao || '-'),
    ...linha('Prioridade', etiqueta('prioridade', item.prioridade)),
    ...linha('Status', etiqueta('status', item.status)),
    ...linha('Categoria', item.categoria.nome),
    ...linha('Aberto em', new Date(item.criadoEm).toLocaleString('pt-BR')),
  );

  // melhoria N: quem abriu e quem está atendendo
  const eu = await usuarioAtual();   // melhoria R: o perfil de agora
  const abriu = item.criadoPor ? (item.criadoPor.id === eu.id ? 'você' : item.criadoPor.nome) : 'não registrado';
  const atende = item.tecnico ? (item.tecnico.id === eu.id ? 'você' : item.tecnico.nome) : 'ninguém ainda';
  pessoas.textContent = `Aberto por ${abriu} · Responsável: ${atende}`;
  botaoAssumir.hidden = !ehEquipe(eu) || item.tecnicoId === eu.id || item.status === 'fechado';

  // melhoria C: só quem abriu (ou o admin, melhoria N) vê Editar e Excluir
  const souDono = item.criadoPorId === null || item.criadoPorId === eu.id;
  acoes.hidden = !(souDono || eu.perfil === 'admin');

  // melhoria I, só para a equipe (melhoria N)
  formStatus.elements.status.value = item.status;
  formStatus.hidden = !ehEquipe(eu);

  formComentario.hidden = !estaLogado();
  mensagem.textContent = '';
  await Promise.all([carregarComentarios(), carregarHistorico()]);
}

// ---- melhoria T: histórico de alterações, o mais recente primeiro ----
async function carregarHistorico() {
  const itens = await api(`/api/chamados/${id}/historico`);
  listaHistorico.replaceChildren(...itens.map((x) => {
    const li = document.createElement('li');
    const quem = x.usuario?.nome ?? 'Conta excluída';
    const quando = new Date(x.criadoEm).toLocaleString('pt-BR');
    li.textContent = x.campo === 'tecnico'
      ? `${quando} · ${quem} assumiu o chamado`
      : `${quando} · ${quem} mudou o status de ${TEXTO[x.de] ?? x.de} para ${TEXTO[x.para] ?? x.para}`;
    return li;
  }));
  if (itens.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Nenhuma alteração ainda.';
    listaHistorico.append(li);
  }
}

// ---- melhoria I: mudar o status sem abrir o formulário ----
formStatus.elements.status.replaceChildren(...STATUS.map((x) => new Option(TEXTO[x] ?? x, x)));
formStatus.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  try {
    await api(`/api/chamados/${id}/status`, { metodo: 'PATCH', corpo: { status: formStatus.elements.status.value } });
    await iniciar();
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

// ---- melhoria N: o técnico assume o chamado ----
botaoAssumir.addEventListener('click', async () => {
  try {
    await api(`/api/chamados/${id}/assumir`, { metodo: 'PATCH' });
    await iniciar();
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

// ---- melhoria B: comentários do chamado ----
async function carregarComentarios() {
  const itens = await api(`/api/chamados/${id}/comentarios`);
  listaComentarios.replaceChildren(...itens.map((x) => {
    const li = document.createElement('li');
    const quando = document.createElement('small');
    const autor = x.autor ? `${x.autor.nome} (${NOME_PERFIL[x.autor.perfil] ?? x.autor.perfil}) · ` : '';   // melhoria N
    quando.textContent = autor + new Date(x.criadoEm).toLocaleString('pt-BR');
    li.append(quando, x.texto);
    return li;
  }));
  if (itens.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Nenhum comentário ainda.';
    listaComentarios.append(li);
  }
}

formComentario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const f = new FormData(formComentario);
  try {
    await api(`/api/chamados/${id}/comentarios`, { metodo: 'POST', corpo: { texto: f.get('texto') } });
    formComentario.reset();
    avisoComentario.textContent = '';
    await carregarComentarios();
  } catch (erro) {
    avisoComentario.textContent = erro.message;      // 409: chamado fechado não recebe comentário
  }
});

document.querySelector('#editar').addEventListener('click', () => {
  window.location.href = `formulario.html?id=${id}`;
});

document.querySelector('#excluir').addEventListener('click', async () => {
  if (!confirm('Excluir este chamado?')) return;
  try {
    await excluirChamado(id);
    window.location.href = 'index.html';
  } catch (erro) {
    mensagem.textContent = erro.message;              // 403: não é quem abriu
  }
});

iniciar().catch((erro) => {
  mensagem.textContent = erro instanceof ErroDaApi && erro.status === 404
    ? 'Chamado não encontrado.' : erro.message;      // 403: o solicitante abriu um chamado de outra pessoa
});

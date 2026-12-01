// js/pagina-formulario.js · página: cadastrar (sem id) ou editar (com ?id=)
// melhoria D: cada erro aparece embaixo do campo dele
// Rotas usadas: GET /api/categorias, GET /api/chamados/:id, POST /api/chamados, PUT /api/chamados/:id
import { estaLogado, ehEquipe, usuarioAtual, ErroDaApi } from './api.js';
import { listarCategorias, buscarChamado, montarDados, cadastrarChamado, alterarChamado } from './chamados.js';

const formulario = document.querySelector('#formulario');
const titulo = document.querySelector('#titulo');
const erros = document.querySelector('#erros');           // um <ul> para os detalhes
const id = new URLSearchParams(window.location.search).get('id');

// melhoria D: erro ao lado do campo certo, em vez de uma lista solta.
// Cada detalhe da API começa com o nome do campo: "preco precisa ser um número"
function mostrarErrosNosCampos(formulario, erro) {
  formulario.querySelectorAll('.erro-campo').forEach((el) => el.remove());
  formulario.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  for (const detalhe of erro.detalhes ?? []) {
    const nome = detalhe.split(/[\s:]/)[0];              // primeira palavra = nome do campo
    const campo = formulario.elements[nome];
    if (!campo) continue;
    campo.setAttribute('aria-invalid', 'true');            // o CSS pode pintar a borda de vermelho
    const aviso = document.createElement('small');
    aviso.className = 'erro-campo';
    aviso.textContent = detalhe;
    campo.after(aviso);
  }
}

function mostrarErros(erro) {
  const texto = erro instanceof ErroDaApi && erro.status === 401 ? 'Faça login para continuar.' : erro.message;
  const li = document.createElement('li');
  li.textContent = texto;
  erros.replaceChildren(li);                               // a mensagem geral fica no #erros
  mostrarErrosNosCampos(formulario, erro);
}

async function iniciar() {
  if (!estaLogado()) {
    window.location.href = 'login.html';
    return;
  }
  // melhoria N: só técnico e admin escolhem o status; chamado novo de solicitante começa aberto
  if (!ehEquipe(await usuarioAtual())) formulario.elements.status.closest('label').remove();
  const categorias = await listarCategorias();
  formulario.elements.categoriaId.replaceChildren(...categorias.map((x) => new Option(x.nome, x.id)));
  if (id) {                                              // modo edição: preenche com os dados atuais
    titulo.textContent = 'Editar';
    const item = await buscarChamado(id);
    formulario.elements.titulo.value = item.titulo ?? '';
    formulario.elements.descricao.value = item.descricao ?? '';
    formulario.elements.prioridade.value = item.prioridade ?? '';
    if (formulario.elements.status) formulario.elements.status.value = item.status ?? '';
    formulario.elements.categoriaId.value = item.categoriaId;
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  erros.replaceChildren();
  try {
    const dados = montarDados(new FormData(formulario));
    const salvo = id ? await alterarChamado(id, dados) : await cadastrarChamado(dados);
    window.location.href = `detalhe.html?id=${salvo.id}`;
  } catch (erro) {
    mostrarErros(erro);
  }
});

iniciar().catch(mostrarErros);

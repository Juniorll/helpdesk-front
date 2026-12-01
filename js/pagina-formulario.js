// js/pagina-formulario.js · página: cadastrar (sem id) ou editar (com ?id=)
// Rotas usadas: GET /api/categorias, GET /api/chamados/:id, POST /api/chamados, PUT /api/chamados/:id
import { estaLogado, ErroDaApi } from './api.js';
import { listarCategorias, buscarChamado, montarDados, cadastrarChamado, alterarChamado } from './chamados.js';

const formulario = document.querySelector('#formulario');
const titulo = document.querySelector('#titulo');
const erros = document.querySelector('#erros');           // um <ul> para os detalhes
const id = new URLSearchParams(window.location.search).get('id');

function mostrarErros(erro) {
  const linhas = erro instanceof ErroDaApi && erro.status === 401
    ? ['Faça login para continuar.']
    : [erro.message, ...(erro.detalhes ?? [])];
  erros.replaceChildren(...linhas.map((texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    return li;
  }));
}

async function iniciar() {
  if (!estaLogado()) {
    window.location.href = 'login.html';
    return;
  }
  const categorias = await listarCategorias();
  formulario.elements.categoriaId.replaceChildren(...categorias.map((x) => new Option(x.nome, x.id)));
  if (id) {                                              // modo edição: preenche com os dados atuais
    titulo.textContent = 'Editar';
    const item = await buscarChamado(id);
    formulario.elements.titulo.value = item.titulo ?? '';
    formulario.elements.descricao.value = item.descricao ?? '';
    formulario.elements.prioridade.value = item.prioridade ?? '';
    formulario.elements.status.value = item.status ?? '';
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

// js/pagina-categoria.js · página nova (melhoria G): uma categoria com todos os seus chamados
// endereço: categoria.html?id=2
import { api } from './api.js';

const titulo = document.querySelector('#titulo');
const lista = document.querySelector('#lista');
const id = new URLSearchParams(window.location.search).get('id');

async function iniciar() {
  const categoria = await api(`/api/categorias/${id}`);
  titulo.textContent = categoria.nome;
  lista.replaceChildren(...categoria.chamados.map((x) => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = `detalhe.html?id=${x.id}`;
    link.textContent = `${x.titulo}`;
    li.append(link);
    return li;
  }));
  if (categoria.chamados.length === 0) lista.textContent = 'Nenhum item nesta categoria.';
}

iniciar();

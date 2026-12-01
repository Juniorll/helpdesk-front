// js/pagina-detalhe.js · página: um item, com editar e excluir
// Rotas usadas: GET /api/chamados/:id e DELETE /api/chamados/:id
import { estaLogado, ErroDaApi } from './api.js';
import { buscarChamado, excluirChamado } from './chamados.js';

const titulo = document.querySelector('#titulo');
const dados = document.querySelector('#dados');           // um <dl>
const acoes = document.querySelector('#acoes');           // área dos botões
const mensagem = document.querySelector('#mensagem');

// detalhe.html?id=3  ->  '3'
const id = new URLSearchParams(window.location.search).get('id');

const CAMPOS = [['titulo', 'Título'], ['descricao', 'Descrição'], ['prioridade', 'Prioridade'], ['status', 'Status']];
const FORMATO = {};

function linha(rotulo, valor) {
  const dt = document.createElement('dt');
  dt.textContent = rotulo;
  const dd = document.createElement('dd');
  dd.textContent = valor;
  return [dt, dd];
}

async function iniciar() {
  if (!estaLogado()) {                                 // a API passou a exigir login para ver os chamados
    window.location.href = 'login.html';
    return;
  }
  mensagem.textContent = 'Carregando...';
  const item = await buscarChamado(id);
  titulo.textContent = `${item.titulo}`;
  dados.replaceChildren(
    ...CAMPOS.flatMap(([campo, rotulo]) => {
      const valor = item[campo];
      if (valor === null || valor === undefined || valor === '') return linha(rotulo, '-');
      return linha(rotulo, FORMATO[campo] ? FORMATO[campo](valor) : String(valor));
    }),
    ...linha('Categoria', item.categoria.nome),
  );
  acoes.hidden = !estaLogado();
  mensagem.textContent = '';
}

document.querySelector('#editar').addEventListener('click', () => {
  window.location.href = `formulario.html?id=${id}`;
});

document.querySelector('#excluir').addEventListener('click', async () => {
  if (!confirm('Excluir este item?')) return;
  try {
    await excluirChamado(id);
    window.location.href = 'index.html';
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

iniciar().catch((erro) => {
  mensagem.textContent = erro instanceof ErroDaApi && erro.status === 404
    ? 'Item não encontrado.' : erro.message;
});

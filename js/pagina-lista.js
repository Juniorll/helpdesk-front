// js/pagina-lista.js · página: lista de chamados com filtro por categoria
// Rotas usadas: GET /api/chamados e GET /api/categorias
import { estaLogado } from './api.js';
import { listarChamados, listarCategorias } from './chamados.js';

const lista = document.querySelector('#lista');
const filtro = document.querySelector('#filtro');
const mensagem = document.querySelector('#mensagem');
const botaoNovo = document.querySelector('#novo');

let todos = [];   // guarda a lista para filtrar sem chamar a API de novo

function desenhar() {
  const escolhido = filtro.value;                      // '' = todas
  const visiveis = escolhido ? todos.filter((x) => String(x.categoriaId) === escolhido) : todos;
  lista.replaceChildren(...visiveis.map((x) => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = `detalhe.html?id=${x.id}`;            // leva o id para a página de detalhe
    link.textContent = `${x.titulo} · ${x.categoria.nome}`;
    li.append(link);
    return li;
  }));
  mensagem.textContent = visiveis.length === 0 ? 'Nenhum item encontrado.' : '';
}

async function iniciar() {
  if (!estaLogado()) {                                 // a API passou a exigir login para ver os chamados
    window.location.href = 'login.html';
    return;
  }
  mensagem.textContent = 'Carregando...';             // a API do Render pode estar acordando
  botaoNovo.hidden = !estaLogado();                    // só quem fez login vê "Novo"
  const [categorias, itens] = await Promise.all([listarCategorias(), listarChamados()]);
  filtro.replaceChildren(new Option('Todas', ''), ...categorias.map((x) => new Option(x.nome, x.id)));
  todos = itens;
  desenhar();
}

filtro.addEventListener('change', desenhar);
iniciar().catch((erro) => { mensagem.textContent = erro.message; });

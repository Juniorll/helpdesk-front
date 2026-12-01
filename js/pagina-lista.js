// js/pagina-lista.js · página: lista de chamados
// melhoria A: filtros e paginação feitos pela API · melhoria H: status com cores
// melhoria N: exige login; o solicitante vê só os seus; o técnico pode ver só os que atende
// melhoria S: busca por texto, feita pela API
// Rotas usadas: GET /api/chamados?status=&categoriaId=&pagina=&limite= e GET /api/categorias
import { api, estaLogado, ehEquipe, usuarioAtual } from './api.js';
import { listarCategorias } from './chamados.js';

const lista = document.querySelector('#lista');
const filtroCategoria = document.querySelector('#filtro');
const filtroStatus = document.querySelector('#filtro-status');
const anterior = document.querySelector('#anterior');
const proxima = document.querySelector('#proxima');
const info = document.querySelector('#paginacao');
const mensagem = document.querySelector('#mensagem');
const botaoNovo = document.querySelector('#novo');
const tituloPagina = document.querySelector('#titulo-lista');
const soMeus = document.querySelector('#so-meus');           // caixa "Só os que eu atendo"
const busca = document.querySelector('#busca');
const LIMITE = 5;
let pagina = 1;
let eu = null;   // quem está usando (vem do /me, melhoria R)

// melhoria H: textos com espaço e acento (o valor guardado no banco continua sem)
const TEXTO = { em_andamento: 'em andamento', media: 'média' };

function etiqueta(campo, valor) {
  const span = document.createElement('span');
  span.className = `etiqueta ${campo}-${valor}`;   // ex.: "etiqueta status-aberto": o CSS dá a cor
  span.textContent = TEXTO[valor] ?? valor;
  return span;
}

async function carregar() {
  mensagem.textContent = 'Carregando...';             // a API do Render pode estar acordando
  const params = new URLSearchParams({ pagina, limite: LIMITE });
  if (filtroCategoria.value) params.set('categoriaId', filtroCategoria.value);
  if (filtroStatus.value) params.set('status', filtroStatus.value);
  if (busca.value.trim()) params.set('busca', busca.value.trim());   // melhoria S
  if (soMeus.checked) params.set('tecnicoId', eu.id);   // melhoria N
  const itens = await api(`/api/chamados?${params}`);
  lista.replaceChildren(...itens.map((x) => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = `detalhe.html?id=${x.id}`;
    link.textContent = `${x.titulo} · ${x.categoria.nome}`;
    link.append(' ', etiqueta('status', x.status), ' ', etiqueta('prioridade', x.prioridade));
    // melhoria N: quem está atendendo
    const resp = document.createElement('small');
    resp.className = 'responsavel';
    resp.textContent = x.tecnico ? `com ${x.tecnico.nome}` : 'sem responsável';
    link.append(' ', resp);
    li.append(link);
    return li;
  }));
  info.textContent = `Página ${pagina}`;
  anterior.disabled = pagina === 1;
  proxima.disabled = itens.length < LIMITE;          // veio menos que o limite: é a última página
  mensagem.textContent = itens.length === 0 ? 'Nenhum chamado encontrado.' : '';
}

async function iniciar() {
  if (!estaLogado()) {                                 // melhoria N: a lista exige login
    window.location.href = 'login.html';
    return;
  }
  eu = await usuarioAtual();
  if (!ehEquipe(eu)) tituloPagina.textContent = 'Meus chamados';
  soMeus.closest('[data-melhoria]').hidden = !ehEquipe(eu);   // só técnico e admin
  const categorias = await listarCategorias();
  filtroCategoria.replaceChildren(new Option('Todas', ''), ...categorias.map((x) => new Option(x.nome, x.id)));
  await carregar();
}

function mostrarErro(erro) { mensagem.textContent = erro.message; }
filtroCategoria.addEventListener('change', () => { pagina = 1; carregar().catch(mostrarErro); });
filtroStatus.addEventListener('change', () => { pagina = 1; carregar().catch(mostrarErro); });
soMeus.addEventListener('change', () => { pagina = 1; carregar().catch(mostrarErro); });

// melhoria S: espera a pessoa parar de digitar (300 ms) antes de chamar a API
let espera;
busca.addEventListener('input', () => {
  clearTimeout(espera);
  espera = setTimeout(() => { pagina = 1; carregar().catch(mostrarErro); }, 300);
});
anterior.addEventListener('click', () => { pagina -= 1; carregar().catch(mostrarErro); });
proxima.addEventListener('click', () => { pagina += 1; carregar().catch(mostrarErro); });
iniciar().catch(mostrarErro);

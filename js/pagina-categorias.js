// js/pagina-categorias.js · página nova (melhoria F): as categorias, quantos chamados em cada uma,
// e o cadastro de uma nova, só para administradores (melhoria E)
// Rotas usadas: GET /api/categorias (com a melhoria F, vem o _count) e POST /api/categorias
import { api, estaLogado, usuarioAtual } from './api.js';

const painel = document.querySelector('#painel');
const formulario = document.querySelector('#form-categoria');
const mensagem = document.querySelector('#mensagem');

async function carregar() {
  const itens = await api('/api/categorias');
  const maior = Math.max(1, ...itens.map((x) => x._count.chamados));
  painel.replaceChildren(...itens.map((x) => {
    const linha = document.createElement('a');
    linha.className = 'barra';
    linha.href = `categoria.html?id=${x.id}`;               // página da melhoria G
    linha.textContent = `${x.nome} (${x._count.chamados})`;
    const barra = document.createElement('div');
    barra.style.width = `${(x._count.chamados / maior) * 100}%`;   // tamanho proporcional à quantidade
    barra.style.height = '10px';
    barra.style.background = '#00547c';
    linha.append(barra);
    return linha;
  }));
}

// melhoria E: só o admin vê o cadastro (o perfil vem do /me, melhoria R)
if (estaLogado()) {
  usuarioAtual().then((eu) => { formulario.hidden = eu.perfil !== 'admin'; }).catch(() => {});
}
formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  try {
    await api('/api/categorias', { metodo: 'POST', corpo: { nome: new FormData(formulario).get('nome') } });
    formulario.reset();
    mensagem.textContent = '';
    await carregar();
  } catch (erro) {
    mensagem.textContent = erro.message;        // 409: nome repetido; 403: só administrador (melhoria E)
  }
});

carregar().catch((erro) => { mensagem.textContent = erro.message; });

// js/anotacoes.js · só desta versão de demonstração: marca na tela cada melhoria
// e liga cada marca à explicação no material do aluno ("Ir além").
const MATERIAL = 'https://desenvolvimento-web-psi.vercel.app/melhorias.html';
const MELHORIAS = {
  A: 'Filtros e paginação pela API',
  B: 'Comentários: o recurso do tema',
  C: 'Só o dono edita e exclui',
  D: 'Erros ao lado de cada campo',
  E: 'Perfis: administrador e comum',
  F: 'Página de categorias com contagem',
  G: 'Página de uma categoria',
  H: 'Status com cores',
  I: 'Mudar o status no Detalhe',
  N: 'Três perfis: solicitante, técnico e admin',
  O: 'Proteções básicas e limites de tamanho',
  P: 'Limite de tentativas no login',
  Q: 'Trocar e redefinir senha',
  R: 'Sair de todos os aparelhos',
  S: 'Busca por texto',
  T: 'Histórico de alterações',
  U: 'Minha conta e LGPD',
  V: 'Monitoramento: saúde da API',
};

function marcar(raiz = document) {
  raiz.querySelectorAll('[data-melhoria]').forEach((el) => {
    if (el.querySelector(':scope > .tag-melhoria')) return;
    const letra = el.dataset.melhoria;
    const tag = document.createElement('a');
    tag.className = 'tag-melhoria';
    tag.href = `${MATERIAL}#m-${letra.toLowerCase()}`;
    tag.target = '_blank';
    tag.rel = 'noopener';
    tag.textContent = `Melhoria ${letra} · ${MELHORIAS[letra]}`;
    tag.title = 'Abrir a explicação no material do aluno';
    el.prepend(tag);
  });
}

// faixa no topo: explica as marcas, liga e desliga, e leva às outras versões
const faixa = document.createElement('div');
faixa.className = 'aviso-versao';
const texto = document.createElement('span');
texto.textContent = 'Versão pronta para produção. Cada quadro tracejado é uma melhoria: clique na etiqueta para ver como fazer.';
const botao = document.createElement('button');
const basica = document.createElement('a');
basica.href = 'https://helpdesk-front-chi.vercel.app';
basica.textContent = 'Versão básica';
const melhorias = document.createElement('a');
melhorias.href = 'https://helpdesk-front-melhorias.vercel.app';
melhorias.textContent = 'Versão com melhorias';
faixa.append(texto, botao, basica, melhorias);
document.body.prepend(faixa);

function aplicar(ocultar) {
  document.body.classList.toggle('sem-anotacoes', ocultar);
  botao.textContent = ocultar ? 'Mostrar marcas' : 'Ocultar marcas';
  localStorage.setItem('ocultarMelhorias', ocultar ? '1' : '');
}
botao.addEventListener('click', () => aplicar(!document.body.classList.contains('sem-anotacoes')));
aplicar(localStorage.getItem('ocultarMelhorias') === '1');
marcar();

// js/chamados.js: as operações do seu recurso, usando o api.js.
import { api } from './api.js';

// GET: lista (cada item vem com a categoria junto)
export function listarChamados() {
  return api('/api/chamados');
}

export function buscarChamado(id) {
  return api(`/api/chamados/${id}`);
}

// GET da tabela de apoio (para montar o <select> do formulário)
export function listarCategorias() {
  return api('/api/categorias');
}

// O formulário entrega tudo como texto: aqui cada campo vira o tipo que a API espera.
// "form" é um FormData:  new FormData(elementoDoFormulario)
export function montarDados(form) {
  const dados = {};
  dados.titulo = form.get('titulo');
  if (form.get('descricao')) dados.descricao = form.get('descricao');
  if (form.get('prioridade')) dados.prioridade = form.get('prioridade');
  if (form.get('status')) dados.status = form.get('status');
  dados.categoriaId = Number(form.get('categoriaId'));
  return dados;
}

// POST, PUT e DELETE exigem login: o api.js envia o token sozinho
export function cadastrarChamado(dados) {
  return api('/api/chamados', { metodo: 'POST', corpo: dados });
}

export function alterarChamado(id, dados) {
  return api(`/api/chamados/${id}`, { metodo: 'PUT', corpo: dados });
}

export function excluirChamado(id) {
  return api(`/api/chamados/${id}`, { metodo: 'DELETE' });
}

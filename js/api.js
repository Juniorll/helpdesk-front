// js/api.js: o único lugar do front-end que conversa com a API.
// Endereço da API no Render (sem barra no final).
export const API_URL = 'https://api-projeto-final-hqnj.onrender.com';

// ---- token do login (fica guardado no navegador) ----
export function salvarToken(token) {
  localStorage.setItem('token', token);
}
export function lerToken() {
  return localStorage.getItem('token');
}
export function sair() {
  localStorage.removeItem('token');
}
export function estaLogado() {
  return lerToken() !== null;
}

// ---- erro no formato da API: { erro, detalhes } ----
export class ErroDaApi extends Error {
  constructor(status, corpo) {
    super(corpo?.erro ?? 'Não foi possível falar com a API');
    this.status = status;
    this.detalhes = corpo?.detalhes ?? [];
  }
}

// ---- função genérica: monta a requisição, envia e trata a resposta ----
export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  const headers = {};
  if (corpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = lerToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const resposta = await fetch(API_URL + caminho, {
    method: metodo,
    headers,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });

  if (resposta.status === 204) return null;           // DELETE: sem corpo
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    if (resposta.status === 401) sair();               // token vencido ou inválido
    throw new ErroDaApi(resposta.status, dados);
  }
  return dados;
}

// ---- atalhos ----
export async function login(email, senha) {
  const resposta = await api('/api/auth/login', { metodo: 'POST', corpo: { email, senha } });
  salvarToken(resposta.token);
  return resposta.usuario;
}
export function cadastrarUsuario(nome, email, senha) {
  return api('/api/auth/cadastro', { metodo: 'POST', corpo: { nome, email, senha } });
}

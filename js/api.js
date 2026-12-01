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

// melhorias C e E: ler o que está dentro do token (id, nome, perfil)
// O conteúdo do token não é secreto: só a assinatura protege contra alteração.
export function usuarioDoToken() {
  const token = lerToken();
  if (!token) return null;
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));      // TextDecoder: acentos do nome chegam certos
}

// melhoria N: os três perfis e como aparecem na tela
export const NOME_PERFIL = { solicitante: 'solicitante', tecnico: 'técnico', admin: 'admin' };
export function ehEquipe(eu = usuarioDoToken()) {
  return ['tecnico', 'admin'].includes(eu?.perfil);
}

// melhoria R: com a versaoToken, o perfil vale pelo banco, na hora. O token pode estar
// desatualizado (a pessoa foi promovida depois do login), então as páginas perguntam à API.
// A primeira chamada busca o /me; as outras da mesma página reaproveitam a resposta.
let euDaApi = null;
export function usuarioAtual() {
  euDaApi ??= api('/api/auth/me');
  return euDaApi;
}

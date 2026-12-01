// js/saude.js · melhoria V: no rodapé, mostra se a API e o banco estão respondendo.
// Rota usada: GET /health (a API confere o banco e responde 503 se ele não responder)
import { API_URL } from './api.js';

const area = document.querySelector('#saude');

async function conferir() {
  const inicio = Date.now();
  try {
    const resposta = await fetch(`${API_URL}/health`);
    const ms = Date.now() - inicio;
    area.textContent = resposta.ok
      ? `API no ar · banco ok · respondeu em ${ms} ms`
      : 'API no ar, mas o banco não respondeu';
  } catch {
    area.textContent = 'API fora do ar. No Render grátis ela pode estar acordando: espere até 1 minuto.';
  }
}

conferir();

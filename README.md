# Help Desk · front-end 

Front-end do Help Desk do Prof. Junior (SENAI · Técnico em Desenvolvimento de Sistemas). HTML, CSS e JavaScript puro, sem framework, publicado na Vercel. Conversa com a API [`api-projeto-final`](https://github.com/Juniorll/api-projeto-final), publicada no Render.

## Versões

| Ramo | O que tem | No ar |
|---|---|---|
| `main` | versão pronta para produção: tudo da versão com melhorias, mais segurança, senha, histórico, busca, Minha conta (LGPD) e monitoramento (melhorias O a V) | https://helpdesk-front-producao.vercel.app |
| `versao-melhorias` | melhorias A a N: filtros, cores, comentários, três perfis e mais, cada uma marcada na tela | https://helpdesk-front-melhorias.vercel.app |
| `versao-basica` | as 4 páginas essenciais: Entrar, Lista, Detalhe e Formulário | https://helpdesk-front-chi.vercel.app |

As três conversam com a mesma API, que segue o mesmo esquema de ramos: `main`, `versao-melhorias` e `versao-basica`.

## Como os arquivos se ligam

```
página .html  →  js/pagina-*.js  →  js/chamados.js  →  js/api.js  →  API no Render
```

- Cada página carrega o seu script com `<script type="module" src="js/pagina-....js">`.
- `js/api.js` é o único arquivo que usa `fetch`: tem o endereço da API, envia o token e trata os erros.
- `js/chamados.js` tem as operações do recurso: listar, buscar, cadastrar, alterar e excluir.

## Rodar no computador

1. Abra a pasta no VS Code e use a extensão **Live Server** (botão Go Live). Não abra o HTML com dois cliques: com `type="module"`, o navegador bloqueia.
2. O endereço da API está na primeira linha de `js/api.js`.
3. A API do Render dorme depois de 15 minutos parada: abra `/health` no navegador e espere responder.

## Segurança

Nada secreto fica neste repositório: tudo o que está aqui qualquer pessoa vê no navegador (F12). Senha do banco e `JWT_SECRET` ficam só no back-end, no `.env` e nas variáveis do Render.

## Material

Explicação página por página e todas as melhorias: [Ir além](https://desenvolvimento-web-psi.vercel.app/melhorias.html).

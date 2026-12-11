# Site Black Lions Boxe e Kickboxing

Landing page estática (HTML, CSS e um JS pequeno). Sem backend, sem formulário, sem rastreadores.

## Estrutura

| Caminho                                 | Função                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------ |
| `index.html`                            | Página única: abertura, treino, horários e planos, depoimentos, endereço             |
| `politica-de-privacidade.html`          | Política de privacidade fiel ao que o site faz                                       |
| `404.html`                              | Página de erro genérica                                                              |
| `css/styles.css`                        | Estilos. Cores, fontes e espaçamentos em variáveis no `:root`                        |
| `js/mapa.js`                            | Carrega o mapa do Google só após o clique do visitante                               |
| `assets/`                               | Logo, favicon, ícone Apple e imagem de prévia (Open Graph), sem EXIF                 |
| `fonts/`                                | Anton e Archivo, auto-hospedadas, licença SIL OFL 1.1 (arquivos de licença inclusos) |
| `_headers`                              | Cabeçalhos de segurança e cache (Netlify e Cloudflare Pages)                         |
| `robots.txt`, `sitemap.xml`, `llms.txt` | SEO e descoberta                                                                     |

## Decisões

- O mapa não carrega sozinho. Assim o Google não recebe dados de quem não pediu o mapa, e não é preciso banner de cookies.
- O botão "Abrir rota no mapa" abre o Google Maps direto na rota, com um toque.
- Todos os botões de WhatsApp usam `wa.me` com mensagem pronta, diferente por turma.
- Os dados estruturados não incluem nota de avaliações: o Google não exibe avaliações publicadas pelo próprio negócio.
- Emojis foram retirados do texto dos depoimentos. O restante do texto está como no Google.

## Publicar

1. Trocar `[PREENCHER-DOMINIO]` em `index.html`, `politica-de-privacidade.html`, `robots.txt` e `sitemap.xml`.
2. Preencher os campos `[PREENCHER-...]` da política de privacidade.
3. Subir a pasta inteira no Netlify ou no Cloudflare Pages. O `_headers` é aplicado automaticamente.
   Em outra hospedagem, configure os mesmos cabeçalhos no servidor.
4. Ativar HTTPS e o redirecionamento de HTTP para HTTPS no painel da hospedagem.
5. Conferir em securityheaders.com e developer.mozilla.org/observatory.

## Manutenção

- Mudança de preço ou horário: editar `index.html` (abertura, quadro, planos e endereço) e `llms.txt`.
- Depoimentos: copiar só avaliações reais do Google, com primeiro nome e inicial do sobrenome, e de preferência com autorização do aluno.
- Formatação: `npx prettier --write .`

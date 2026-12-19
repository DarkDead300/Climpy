# Climpy

App de limpeza da casa, com mascote. Roda no navegador e funciona sem internet depois da primeira visita (PWA). Os dados ficam só no celular de quem usa.

Site: https://celadon-travesseiro-24b853.netlify.app

## Arquivos

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Página e estilos |
| `app.js` | Todo o código do app |
| `sw.js` | Service worker (abre sem internet) |
| `manifest.webmanifest` | Dados para instalar o app na tela inicial |
| `_headers` | Regras de segurança do Netlify (CSP, anti-clickjacking etc.) |
| `privacidade.html`, `termos.html` | Política de Privacidade e Termos de Uso |
| `404.html`, `robots.txt` | Página de erro e orientação para buscadores |
| `fonts/` | Fonte Nunito (licença OFL em `fonts/OFL-Nunito.txt`) |
| `icons/` | Ícones do app, favicon e imagem de prévia do WhatsApp (`og.png`) |

## Publicar

O Netlify publica sozinho a cada commit na branch `main`. Não há etapa de build.

## Ao mudar arquivos

- Se trocar `app.js`, `index.html` ou qualquer página, nada mais a fazer: o app busca a versão nova quando há internet.
- Se trocar fontes ou ícones, aumente o número em `VERSAO` no `sw.js`.
- A política de privacidade precisa ser revista antes de o app ganhar contas, sincronização, notificações, assinaturas ou anúncios.

## Antes de publicar na Play Store

- Trocar o contato da política de privacidade por um e-mail do projeto.
- Gerar o pacote Android (TWA ou Capacitor) e publicar o arquivo `.well-known/assetlinks.json`.
- Preencher o formulário de Segurança de dados e informar a URL da política de privacidade.

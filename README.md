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

## XP, níveis e conquistas

Tudo fica em `app.js`, no bloco "jogo", e é guardado no próprio celular junto com a casa (`xp`, `total`, `conq`, `xpDia`; também vão no código da casa).

- **XP:** cada tarefa vale 10 XP mais 1 por minuto (até 60). Dia completo: +20. Faxina guiada completa: +30. Desfazer uma tarefa devolve o XP dela.
- **Nível:** o XP para chegar ao nível L é `(L-1)*(80+20*L)`. Os títulos estão em `TITULOS`.
- **Conquistas:** lista em `conquistas()`. Cada uma tem bônus de XP, é liberada uma vez e não some se a tarefa for desfeita. A sequência é em dias, ou em semanas no modo faxina.
- **Casas antigas:** na primeira abertura depois da atualização, o XP inicial vem do histórico e as conquistas já merecidas são liberadas sem aviso.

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

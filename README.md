# PROJETO ZERO BR

Protótipo de Battle Royale 3D para navegador, feito para começar pelo celular.

## Arquivos
- `index.html`, `style.css`, `game.js`: cliente web estático.
- `server.js`, `package.json`: servidor multiplayer experimental Node.js + Socket.IO.

## Testar o jogo
A maneira mais simples é publicar `index.html`, `style.css` e `game.js` em GitHub Pages.
No GitHub: Settings → Pages → Deploy from a branch → main → /(root) → Save.
Aguarde a publicação e abra o endereço `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/`.

O jogo usa Three.js por CDN, então precisa de internet para carregar a biblioteca.

## Multiplayer
GitHub Pages NÃO executa `server.js`. Hospede a parte de servidor em um serviço Node.js que aceite WebSockets (por exemplo, Render ou Railway).
Configure o serviço para instalar dependências com `npm install` e iniciar com `npm start`.
Depois copie a URL HTTPS pública do servidor e cole no campo "Servidor online" dentro do jogo.
O Socket.IO negocia WebSocket automaticamente.

## Limitações honestas deste protótipo
- O cenário e os personagens usam formas 3D simples, ainda não são modelos artísticos finais.
- A conexão online inicial registra jogadores e transmite posições, mas ainda não renderiza os outros jogadores no cenário; isso será implementado na próxima etapa.
- Não há ainda zona segura, inventário, coleta de itens, armas, dano, matchmaking, persistência ou proteção contra trapaças.
- Assistência de mira é um auxílio de câmera demonstrativo para os alvos de treino, ativado segurando Shift no desktop; o botão móvel liga/desliga o recurso, e a integração completa do controle móvel será refinada.
- Não use um celular pessoal como servidor público de produção. Para testes locais pode funcionar, mas partidas públicas exigem hospedagem estável, segurança e validação.

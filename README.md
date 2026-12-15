# TERRA ZERO — protótipo Godot 4

Protótipo inicial de Battle Royale mobile em terceira pessoa, com cenário 3D simples,
controles de toque básicos, assistência de mira demonstrativa e conexão multiplayer ENet.

## Abrir
1. Instale o Godot 4 no computador (para editar/exportar é mais fácil).
2. No Godot, escolha Importar e selecione a pasta deste projeto.
3. Abra `project.godot` e pressione F6/F5 para executar.

## Teste multiplayer na mesma rede
1. Execute uma cópia e toque em **CRIAR SALA (HOST)**.
2. Descubra o IP local do aparelho/PC que hospeda (nas informações da rede Wi-Fi).
3. Na segunda cópia, digite esse IP e toque em **ENTRAR NA SALA**.
4. Ambos precisam estar na mesma rede e a porta UDP 2456 precisa estar liberada.

## Atenção
- Este é um protótipo inicial, não um Battle Royale pronto para lançamento.
- O multiplayer ainda precisa de validação, interpolação, sincronização robusta,
  autenticação, proteção contra trapaças, gerenciamento de partidas e testes de carga.
- Para partidas pela internet, não exponha diretamente um celular à internet.
  Use um servidor dedicado/VPS ou serviço de hospedagem com firewall e configuração segura.
- Um Android pode servir para testes locais, mas manter 20 jogadores estáveis em um
  celular não é uma meta realista para este protótipo.
- O projeto usa primitivas 3D; modelos, animações, mapa final, armas e áudio serão adicionados depois.

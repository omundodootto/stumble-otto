# Stumble Otto

Jogo 3D em HTML e JavaScript, sem etapa de montagem. Abra `jogo/index.html` por um servidor simples (`npx serve jogo`).

| Quero mudar... | Arquivo |
|---|---|
| Preços, times, emotes, mapas, bots, prêmios, física, nome | `jogo/js/dados.js` |
| Regras, pulo, dash, lasers, espuma, inteligência dos bots | `jogo/js/motor.js` |
| Pistas, arenas e o Criar Mapa | `jogo/js/fases.js` |
| Personagem, danças e poses | `jogo/js/boneco.js` |
| Música de vitória de cada time | `jogo/js/hinos.js` |
| Visual da partida e câmera | `jogo/js/cena.js` |
| Lobby, loja, passe, amigos, editores | `jogo/js/interface.js` |
| Controles, prêmios no fim da partida, som | `jogo/js/jogo.js` |
| Cores e tamanhos dos botões | `jogo/css/estilo.css` |

## Versão para vender
Em `jogo/js/dados.js`, troque `SO.VERSAO_PARA_VENDA = false` por `true`. Times, mapas e danças passam a usar os nomes originais do campo `venda`. As cores das camisas, o nome do jogo e as coreografias ainda precisam de revisão antes de publicar numa loja.

## Página na internet
`node publicar/montar.js <pasta> <https://endereco/>` monta o site com uma versão nova carimbada (e `previa.jpg`/`icone.png` para o WhatsApp e a tela de início). Suba o conteúdo da pasta para a hospedagem. `jogo/js/atualizar.js` confere `versao.json` a cada minuto e ao sair de uma partida, e recarrega só no lobby sem menu aberto.

## Testes
`node testes/sim.js` simula dezenas de partidas e mostra a duração média, as pistas e a física.

## Virar app (iPhone e Android)
A pasta já tem a configuração do Capacitor, que ainda não foi montada nem testada.
1. `npm install`
2. `npx cap add ios` e `npx cap add android`
3. `npx cap sync` e depois `npx cap open ios` (precisa de Mac com Xcode) ou `npx cap open android` (Android Studio)

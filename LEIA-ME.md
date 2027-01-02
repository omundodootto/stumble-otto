# Stumble Otto

Jogo 3D em HTML e JavaScript, sem etapa de montagem. Abra `jogo/index.html` por um servidor simples (`npx serve jogo`).

| Quero mudar... | Arquivo |
|---|---|
| Preços, times, emotes, mapas, bots, prêmios, física, nome | `jogo/js/dados.js` |
| Regras, pulo, dash, lasers, espuma, inteligência dos bots | `jogo/js/motor.js` |
| Pistas, arenas e o Criar Mapa | `jogo/js/fases.js` |
| Personagem, danças e poses | `jogo/js/boneco.js` |
| Habilidades: luva, bola, raio, mochila e banana em 3D, com o nome de quem usa | `jogo/js/habilidades.js` |
| Criar Habilidade: efeitos, limites, palavras que o texto entende e preço | `SO.CRIAR_HAB` e `SO.PRECO_HAB`, no `dados.js` |
| O que a habilidade criada ganha em cada nível | `SO.habNum`, no `dados.js` |
| Habilidades do Ranqueado e o rodízio por temporada | `SO.RANQ_FIXA` e `SO.RANQ_RODIZIO`, no `dados.js` |
| Evoluir habilidades e a Mochila Pesada: preços, recarga, força, segundos achatado | `SO.NIVEIS` e `SO.MOCHILA`, no `dados.js` |
| Música de vitória de cada time | `jogo/js/hinos.js` |
| Visual da partida e câmera | `jogo/js/cena.js` |
| Mapas com cenário 3D (`real: 1`: os 10 do Otto) | `jogo/js/cenario.js` e `cena-real.js`, cores em `SO.TEMAS_REAIS`; foto do menu com `testes/fotos.js` |
| Mapas do Otto (só no Clássico e no Personalizado) | `SO.MAPAS`, no `dados.js` (`otto`, `piso`, `mare`, `rachas`) |
| Lobby, loja, passe, amigos, editores | `jogo/js/interface.js` |
| Controles, prêmios no fim da partida, som | `jogo/js/jogo.js` |
| Carinha e cor de cada patente | `jogo/js/patente.js` (cores em `SO.PATENTES`, no `dados.js`) |
| Jogar online: sala, convites, lista de online e partida entre celulares | `jogo/js/rede.js` (servidores em `SO.REDE`, no `dados.js`) |
| Zerar Block Dash (sozinho): minutos, gemas e velocidade máxima de cada mapa | `SO.ZERAR`, no `dados.js` |
| Conversa por voz entre amigos da sala | `jogo/js/voz.js` |
| Stumble Pass: níveis, duração, Estrelas por nível, gemas, skins e comemorações | `SO.PASSE`, no `dados.js` |
| Classificação Global e temporada de 7 dias | `jogo/js/ranking.js` (dias e data em `SO.TEMPORADA`, no `dados.js`) |
| Doar gemas para outro jogador | `jogo/js/doar.js` (prazo em `SO.DOAR`, no `dados.js`) |
| Roleta do Otto: camisas, chances e gemas da repetida | `SO.ROLETA`, no `dados.js` (funcionamento em `jogo/js/roleta.js`) |
| Coleção "Novos times" (abre para quem tem todas as camisas da Loja) | `SO.COLECAO`, no `dados.js` |
| Camisa que todo jogador ganha ao começar | `SO.PRESENTE_INICIAL`, no `dados.js` |
| Time contra Time: times que já vêm escolhidos e jogadores por time | `SO.TIMES`, no `dados.js` |
| "Qual é seu time?": nomes que já encontram a resposta pronta | `SO.MEU_TIME`, no `dados.js` |
| Cores e tamanhos dos botões | `jogo/css/estilo.css` |

## Versão para vender
Em `jogo/js/dados.js`, troque `SO.VERSAO_PARA_VENDA = false` por `true`. Times, mapas e danças passam a usar os nomes originais do campo `venda`. As cores das camisas, o nome do jogo e as coreografias ainda precisam de revisão antes de publicar numa loja.

## Página na internet
`node publicar/montar.js <pasta> <https://endereco/>` monta o site com uma versão nova carimbada (e `previa.jpg`/`icone.png` para o WhatsApp e a tela de início). Suba o conteúdo da pasta para a hospedagem. `jogo/js/atualizar.js` confere `versao.json` a cada minuto e ao sair de uma partida, e recarrega só no lobby sem menu aberto.

## Testes
`node testes/sim.js` simula dezenas de partidas e mostra a duração média, as pistas e a física.

Online: numa pasta fora do projeto, `npm i aedes@0.51 ws`, monte o site com `publicar/montar.js <pasta> http://localhost:9000/`, rode `servidor.js <pasta>` e depois `partida.js` (três jogadores) ou `quedas.js` (servidor fora do ar, dono que cai), de `testes/online/`. Precisa do Playwright.

Mapas: `node testes/mapas.js`, sem tela, joga todos só com bots. Se mudar pistas, blocos ou obstáculos, aumente `r1` e `REGRAS` em `rede.js`, porque cada celular monta o mapa sozinho. `mapas.js` em `testes/online/`, com o mesmo servidor, confere o mapa igual em dois celulares.

Presente de boas-vindas: `presente.js`, com o mesmo servidor.

Time contra Time: `node testes/times.js` (todos os mapas, sem tela), `vitoria.js` (tela de vitória) e `times.js` em `testes/online/`, com o mesmo servidor.

Níveis das habilidades: `node testes/niveis.js`, sem tela.

Qual é seu time?: `meutime.js`, com o mesmo servidor. Os outros testes já começam com um time escolhido (`ajuda.js`).

Zerar Block Dash: `zerar.js`, com o mesmo servidor, e `node testes/zerar.js [mapa]`, sem tela, que procura um caminho até os 6 minutos com a física do jogo.

Roleta do Otto: `roleta.js`, com o mesmo servidor.

Habilidades, níveis e Mochila Pesada entre dois celulares: `habilidades.js`, com o mesmo servidor.

Coleção Novos times: `colecao.js`, com o mesmo servidor.

Stumble Pass: `passe.js`, com o mesmo servidor.

Conversa por voz: `voz.js`, com o mesmo servidor (usa um microfone de mentira do navegador).

Ranking: com o mesmo servidor de pé, `ranking.js` confere pontos entre dois jogadores, quem está fora, pontos falsos e a virada da temporada.

Doar gemas: com o mesmo servidor de pé, `doar.js` (ou `doar.js 1`, `2`, `3`, `4` e `5`, ao mesmo tempo) confere doação na hora, com a pessoa fora do jogo, recado repetido e devolução no prazo.

## Virar app (iPhone e Android)
A pasta já tem a configuração do Capacitor, que ainda não foi montada nem testada.
1. `npm install`
2. `npx cap add ios` e `npx cap add android`
3. `npx cap sync` e depois `npx cap open ios` (precisa de Mac com Xcode) ou `npx cap open android` (Android Studio)

## Como o online funciona
Time do coração: fica em `S.time` e vai para a sala em `tc`. No Time contra Time do Ranqueado, amigos do mesmo lado se revezam entre os times deles (`revezar` em `rede.js`, contagem em `S.vezT` no celular do dono). O time de cada jogador do computador sai do nome (`SO.timeBot`).

Time contra Time: a sala guarda `sala.tm` (duas camisas e jogadores por time) e cada pessoa tem um `lado`. Na partida, `cfg.times` e `jogador.time` ligam o modo; quem decide o vencedor é `vencedor()` em `motor.js`. A camisa é só da partida: nada é gravado em `S.skins`. Exige `r1` 8. No Ranqueado ele é mais uma opção do sorteio (`SO.sortearRanq`, `emTimes`), com `SO.TIMES.noRanqueado` por time e pontos em `SO.PO_TIMES`; teste em `testes/online/ranqtimes.js`.

Ranqueado com amigos: a sala tem o modo "Ranqueado" (`sala.rq`). O dono escolhe os bots e todos usam os mesmos; eles completam até `SO.RANQ_VAGAS` e jogam no nível da média das patentes, arredondada para cima. Cada celular soma os próprios PO uma vez por partida. Quem sai vivo não ganha e quem perde a conexão não pontua (ver `vale()` em `rede.js`). Habilidades liberadas: `SO.RANQ_EMOTES`. Arena: `SO.RANQ_ARENA` (com laser nas bordas; `semLaser` troca por queda) e mapa sorteado entre os de tipo `bloco`. Ao mudar a arena ou o prêmio, aumente `r1` e `REGRAS` em `rede.js`, para versões diferentes não caírem na mesma partida. Os Eventos funcionam do mesmo jeito (`sala.rq` = 2), com `SO.EVENTO_EMOTES` e sempre `SO.EVENTO_BOTS` bots, além dos amigos. Testes: `testes/online/ranqueado.js` e `evento.js`.

Conversa por voz: uma ligação WebRTC só de áudio entre cada dupla de amigos da sala, separada da ligação da partida, sem gravação. Só liga se os dois forem amigos no jogo (`amigosR`); quem entrou pelo link ou código sem ser amigo fica sem voz. Cada jogador tem um par de chaves em `S.voz`; a pública vai no pedido de amizade e fica em `amigosR[].vk` (amizades antigas guardam na primeira sala juntos). O recado para ligar vai cifrado com elas, então quem copiar o id de um amigo não entra. Nos sinais da sala vai `vz: [chave pública, microfone, entrada]`. Não há servidor de reserva para o áudio (TURN): em redes que bloqueiam a ligação direta, a voz não conecta.

O site não tem servidor próprio. Os celulares trocam mensagens por dois servidores públicos gratuitos (EMQX e HiveMQ), sem senha e sem garantia de funcionamento: se um cair, segue pelo outro. Tudo ali é público, então só vão nome do jogo, skin e posição. Os blocos e pistas saem iguais em todos pela mesma semente e relógio; cada celular manda no próprio jogador e o primeiro da lista manda nos bots. Ao mudar o formato das mensagens, troque o número em `SO.REDE.base`.

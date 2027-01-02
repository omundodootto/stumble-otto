/* =====================================================================
   DADOS DO JOGO  -  é aqui que se edita quase tudo sem mexer no resto.
   Preços, times, emotes, animações, mapas, bots, recompensas e física.
   ===================================================================== */
var SO = globalThis.SO || (globalThis.SO = {});

/* Mude para true para trocar nomes de marcas reais (times, mapas e danças)
   pelos nomes originais que estão em "venda" em cada linha. */
SO.VERSAO_PARA_VENDA = false;

SO.JOGADOR = { nome: 'Cadotto', gemas: 10, skin: 'mrotto', emote: null, anim: 'acenar' };
SO.PRESENTE_INICIAL = 'criciuma'; // camisa que todo jogador ganha ao começar, uma vez só (id da lista SO.SKINS); '' desliga

/* Roleta do Otto: um giro grátis por dia (vira à meia-noite de Brasília).
   camisas = [id da lista SO.SKINS, chance], na ordem da roleta. Pedido do Julio: quanto mais cara na Loja, mais difícil (hoje somam 100, então são porcentagens). Chance 2 sai o dobro de chance 1, e a fatia fica do tamanho da chance; 0 tira da roleta.
   repetida = gemas para quem já tem a camisa sorteada. */
SO.ROLETA = {
  camisas: [['atleticomg', 16], ['cuiaba', 18], ['atleticogo', 21], ['santos', 7], ['saopaulo', 7], ['gremio', 7], ['palmeiras', 12], ['flamengo', 12]],
  repetida: 10, voltas: 6, segundos: 5
};

SO.FISICA = {
  gravidade: 22,
  alturaPulo: 1,        // em blocos
  velocidade: 5,        // blocos por segundo
  dashVel: 10, dashTempo: 0.26,
  raio: 0.35, altura: 2 // personagem tem 2 blocos de altura
};

SO.ARENA = {
  comprimento: 16, largura: 8, larguraEvento: 20,
  espumaBlocos: 3, espumaArremesso: 5,
  tempo: 300,                   // 5:00
  velInicial: 2.4, velExtra: 3.9, // acelera até velInicial+velExtra aos 5:00
  espacoInicial: 8, espacoFinal: 5.6
};

/* Força dos bots, de 0 (bem ruim) a 1 (muito bom). Cada bot sorteia a sua perto desse valor.
   Ela muda o tempo de reação e quantas vezes ele erra o caminho, se distrai ou pula tarde. */
/* Habilidades do Ranqueado, iguais para todos: RANQ_FIXA fica sempre e a segunda troca sozinha a cada temporada, na ordem do rodízio (a 1ª é a da temporada 1; depois da última volta ao começo). */
SO.RANQ_FIXA = 'soco'; SO.RANQ_RODIZIO = ['rasteira', 'mochila', 'abraco', 'chute', 'raio', 'banana'];
SO.ranqEmotes = n => [SO.RANQ_FIXA, SO.RANQ_RODIZIO[(Math.max(1, n) - 1) % SO.RANQ_RODIZIO.length]];
Object.defineProperty(SO, 'RANQ_EMOTES', { get: () => SO.ranqEmotes(SO.temporada ? SO.temporada.numero() : 1) }); // as da temporada de agora
SO.RANQ_VAGAS = 4; // jogadores em uma partida do Ranqueado (com amigos, cabe a sala inteira e os bots só completam até 4)
/* Arena do Ranqueado: maior que a do Clássico (8 x 16), com lasers nas bordas. Com semLaser: true os lasers somem e quem passa da borda cai. A largura deve ser múltiplo de 4. */
SO.RANQ_ARENA = { largura: 12, comprimento: 20, semLaser: false };
SO.ranqMapas = () => SO.MAPAS.filter(m => m.tipo === 'bloco' && !m.otto); // Ranqueado e Zerar: só os três Block Dash. Os mapas do Otto ficam só no Clássico e no Personalizado (pedido do Julio)
SO.RANQ_ESTRELAS = [40, 25, 15, 5]; // Estrelas do Stumble Pass pelo lugar no Ranqueado (do 4º para baixo vale o último número)
SO.RANQ_ESTRELAS_TIMES = [40, 15]; // no Time contra Time do Ranqueado: cada um do time que ganha, cada um do time que perde
SO.EVENTO_EMOTES = ['soco', 'rasteira', 'chute', 'banana']; // habilidades liberadas para todos nos Eventos (até 4, uma por botão). Para trocar, use os ids de SO.EMOTES
/* Time contra Time (Clássico e salas com amigos): camisas que já vêm escolhidas, jogadores por time e o máximo por time.
   A camisa é emprestada só durante a partida, mesmo para quem não comprou. Com mais amigos de um lado, os times crescem. */
SO.TIMES = { padrao: ['gremio', 'flamengo'], porTime: 3, maximo: 5, noRanqueado: 2 }; // noRanqueado = jogadores por time quando o sorteio do Ranqueado dá Time contra Time
SO.EVENTO_BOTS = 10; // jogadores do computador em um Evento; os amigos da sala entram além deles
SO.BOTS = {
  normal: 0.58, facil: 0.48, evento: 0.52,
  ranqueado: [0.27, 0.44, 0.55, 0.63, 0.71, 0.8, 0.92], // uma por patente: Bronze é fácil, sobe um pouco a cada uma e Lenda Otto é bem difícil
  porTemporada: 0.015, tetoTemporada: 0.09, maximo: 0.92, // no Ranqueado: quanto os bots melhoram a cada temporada, o máximo que isso soma (chega na 7ª) e o limite geral, para sempre dar para ganhar
  variacao: 0.13,
  pausaGolpe: [4, 10], // segundos entre uma habilidade (soquinho, rasteira, raio...) e outra de cada bot
  folga: 5             // depois de levar um golpe de bot, você fica estes segundos sem levar outro
};

/* Jogar online: servidores públicos e gratuitos de mensagens (MQTT), sem cadastro. Ver js/rede.js.
   Se o formato das mensagens mudar, troque o número em "base": versões diferentes do jogo não se misturam. */
SO.REDE = { servidores: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], base: 'stumble-otto/v1/', maxJogadores: 8,
  achar: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }; // ajudam um celular a achar o outro para a ligação direta

/* Doar gemas: quantos dias a pessoa tem para abrir o jogo e receber (depois as gemas voltam), o máximo por doação
   e quanto tempo, em ms, esperar uma resposta atrasada antes de devolver. */
SO.DOAR = { dias: 7, maximo: 99999, calma: 30000 };
/* Códigos de presente, digitados em perfil > "Tenho um código". Aqui fica só o resumo SHA-256 de 'stumble-otto:' + CÓDIGO (letras maiúsculas),
   porque este arquivo é público. Cada aparelho usa cada código uma vez. Para criar outro, acrescente uma linha; nunca reaproveite. */
SO.CODIGOS = []; // vazio: nenhum código vale e o botão some. Modelo: { h: 'resumo', q: 500 }

/* Temporada do Ranqueado: a cada 7 dias, à meia-noite de Brasília, os Pontos Otto de todos voltam a zero. Não mude "inicio" com gente jogando.
   posicoes = tamanho da Classificação Global; as vagas são completadas com jogadores do computador.
   partidas = quantas partidas um bot joga sozinho por temporada: o que menos joga e quanto o mais dedicado joga a mais. Os horários e resultados são sorteados, iguais em todos os celulares.
   agenda = quando isso começou a valer, no meio da 1ª temporada; não mude.
   bonusBot = o máximo que cada um deles soma na temporada por pontos ganhos em partidas contra pessoas (além do que ganha jogando sozinho com o tempo). */
SO.TEMPORADA = { inicio: '2027-01-01T00:00:00-03:00', dias: 7, posicoes: 100, maxPO: 40000, bonusBot: 1500, partidas: [30, 150], agenda: '2027-01-02T16:00:00-03:00' };

SO.PRECOS = { comum: 10, rara: 15, incomum: 20, epica: 30, lendaria: 40, mitica: 50, especial: 60 };
SO.RARIDADES = {
  especial: { nome: 'Especial', cor: '#ff3d8b' }, mitica: { nome: 'Mítica', cor: '#e0312f' },
  lendaria: { nome: 'Lendária', cor: '#f5a400' }, epica: { nome: 'Épica', cor: '#9a4cf0' },
  incomum: { nome: 'Incomum', cor: '#2aa84a' }, rara: { nome: 'Rara', cor: '#2f7de1' },
  comum: { nome: 'Comum', cor: '#7b8794' }, inicial: { nome: 'Inicial', cor: '#ff7a1a' }, criada: { nome: 'Criada por você', cor: '#0aa5a5' }
};
SO.PRECO_CRIAR = 67;
/* STUMBLE PASS. Reinicia a cada "dias" dias, à meia-noite de Brasília, contando de "inicio" (não mude com gente jogando): Estrelas e níveis voltam a zero;
   skins, comemorações e gemas já ganhas ficam, e o que faltava coletar é entregue. Todo nível dá gemas: 10 do nível 1 ao 10, 20 do 11 ao 20... 100 do 91 ao 100. Ao mudar estrelasPorNivel, as Estrelas de quem já joga são convertidas sozinhas, e ninguém perde nível.
   premios = { nível: { skin: 'id', anim: 'id' } }, ids das listas abaixo. Quem já passou do nível pode coletar um prêmio posto depois. */
SO.PASSE = { estrelasPorNivel: 200, gemas: nivel => Math.ceil(nivel / 10) * 10, niveis: 100, inicio: '2027-01-02T00:00:00-03:00', dias: 45, premios: {
  1: { skin: 'avai' }, // pedido do Julio
  3: { skin: 'mirassol' }, 5: { anim: 'electro' }, 8: { skin: 'bahia' }, 10: { skin: 'chapecoense' }, 13: { anim: 'floss' },
  16: { skin: 'internacional' }, 20: { anim: 'orange' }, 25: { skin: 'liverpool' }, 30: { skin: 'corinthians' },
  35: { anim: 'takel' }, 40: { skin: 'argentina' }, 45: { skin: 'psg' }, 50: { skin: 'brasil', anim: 'seissete' },
  // daqui para cima, camisas da coleção Novos times, que o Ranqueado não dá
  55: { skin: 'figueirense' }, 60: { skin: 'coritiba' }, 65: { skin: 'goias' }, 70: { skin: 'benfica' }, 75: { skin: 'boca' }, 80: { skin: 'river' },
  85: { skin: 'inter' }, 90: { skin: 'arsenal' }, 95: { skin: 'chelsea' }, 100: { skin: 'portugal', anim: 'fortwo' }
} };
SO.PO = [100, 50, 20, 1];
/* "Qual é seu time?": ao entrar, cada pessoa escolhe entre todos os times. nomes = quem já encontra a resposta pronta, só para confirmar
   (nome do jogo em minúsculas e sem acento: id da camisa). É só um palpite: qualquer um pode ter o mesmo nome. */
SO.MEU_TIME = { nomes: { otto: 'gremio', cadotto: 'gremio', vi: 'flamengo' } };
SO.PO_TIMES = [100, 20]; // Time contra Time no Ranqueado: cada um do time que ganha, cada um do time que perde (pedido do Julio)
SO.ESTRELAS = [50, 42, 36, 30, 25, 20, 15, 10, 6, 3]; // Estrelas do 1º ao 10º lugar do Evento
/* nome, pontos para chegar, cor de cima e cor de baixo da carinha (js/patente.js) */
SO.PATENTES = [['Bronze', 0, '#ff8f2e', '#dd620c'], ['Prata', 500, '#d5dbe2', '#8f9aa7'], ['Ouro', 1200, '#ffdc2e', '#eaab00'], ['Platina', 2200, '#86d8ff', '#43aef2'],
  ['Diamante', 3500, '#2f7ff2', '#1549ba'], ['Mestre', 5000, '#a44ff6', '#6b20c2'], ['Lenda Otto', 7500, '#1b1b21', '#e01a22']];

/* PRÊMIOS DO RANQUEADO: uma trilha para cada temporada, na ordem. Depois da última, volta para a primeira.
   Cada linha é [pontos, prêmios]; com o nome da patente, vale ao chegar nela (pontos em SO.PATENTES, logo acima).
   estrelas e gemas: voltam a valer em cada temporada. skin, anim e emote: ids das listas abaixo, entregues uma vez só.
   Não mude a trilha da temporada que está valendo sem querer: quem já coletou não recebe de novo. */
SO.GEMAS_SOBE = { primeira: 300, mais: 100 }; // gemas: 'sobe' = 300 na 1ª temporada, 400 na 2ª, 500 na 3ª e assim por diante, sem parar
SO.PREMIOS = [
  [ // temporada 1 (até 7 de janeiro de 2027)
    [100, { estrelas: 20 }], [200, { anim: 'salute' }], [300, { skin: 'ceara' }],
    ['Prata', { estrelas: 35, skin: 'atleticogo', anim: 'dab' }],
    ['Ouro', { estrelas: 40, skin: 'vasco', anim: 'hype' }],
    ['Platina', { estrelas: 50, skin: 'ajax', anim: 'default' }],
    ['Diamante', { estrelas: 50, skin: 'cruzeiro' }],
    ['Mestre', { estrelas: 100, skin: 'mancity' }],
    ['Lenda Otto', { estrelas: 200, skin: 'realmadrid' }],
    [10000, { gemas: 'sobe', skin: 'barcelona' }]
  ],
  [ // temporada 2: nada que já esteja no Stumble Pass
    [100, { estrelas: 20 }], [200, { emote: 'raio' }], [300, { skin: 'fortaleza' }],
    ['Prata', { estrelas: 35, skin: 'juventude', emote: 'banana' }],
    ['Ouro', { estrelas: 40, skin: 'vitoria', emote: 'abraco' }],
    ['Platina', { estrelas: 50, skin: 'fluminense', emote: 'chute' }],
    ['Diamante', { estrelas: 50, skin: 'botafogo' }],
    ['Mestre', { estrelas: 100, skin: 'flamengo' }],
    ['Lenda Otto', { estrelas: 200, skin: 'bayern' }],
    [10000, { gemas: 'sobe', skin: 'gremio' }]
  ],
  [ // temporada 3
    [100, { estrelas: 20 }], [200, { anim: 'takel' }], [300, { skin: 'athletico' }],
    ['Prata', { estrelas: 35, skin: 'bragantino', emote: 'rasteira' }],
    ['Ouro', { estrelas: 40, skin: 'cuiaba', anim: 'fortwo' }],
    ['Platina', { estrelas: 50, skin: 'atleticomg', emote: 'soco' }],
    ['Diamante', { estrelas: 50, skin: 'palmeiras' }],
    ['Mestre', { estrelas: 100, skin: 'manunited' }],
    ['Lenda Otto', { estrelas: 200, skin: 'santos' }],
    [10000, { gemas: 'sobe', skin: 'saopaulo' }]
  ],
  [ // temporada 4
    [100, { estrelas: 20 }], [200, { anim: 'electro' }], [300, { skin: 'sport' }],
    ['Prata', { estrelas: 35, skin: 'chapecoense', anim: 'floss' }],
    ['Ouro', { estrelas: 40, skin: 'franca', anim: 'orange' }],
    ['Platina', { estrelas: 50, skin: 'juventus', anim: 'seissete' }],
    ['Diamante', { estrelas: 50, skin: 'atmadrid' }],
    ['Mestre', { estrelas: 100, skin: 'milan' }],
    ['Lenda Otto', { estrelas: 200, skin: 'argentina' }],
    [10000, { gemas: 'sobe', skin: 'brasil' }]
  ]
];

/* SKINS: d = desenho (liso, v = listras verticais, h = listras horizontais, faixa = faixa central,
   diagonal, peito = faixas no peito), c = cores da camisa, s = short, m = meia, g = gola e mangas */
const k = (id, nome, venda, r, d, c, s, m, g) => ({ id, nome, venda, r, d, c, s, m, g: g || c[0] });
const PT = '#15161a', BR = '#ffffff';
SO.SKINS = [
  { id: 'mrotto', nome: 'Mr. Otto', venda: 'Mr. Otto', r: 'inicial', d: 'degrade', c: ['#1478ff', '#ff7a1a'] },
  k('gremio', 'Grêmio', 'Tricolor do Frio', 'especial', 'v', ['#0d80bf', PT, BR], PT, BR),
  k('saopaulo', 'São Paulo', 'Três Faixas', 'especial', 'peito', [BR, '#e4002b', PT], BR, BR),
  k('santos', 'Santos', 'Baleia Branca', 'especial', 'liso', [BR], BR, BR, '#d9dde2'),
  k('realmadrid', 'Real Madrid', 'Realeza Branca', 'especial', 'liso', [BR], BR, BR, BR),
  k('barcelona', 'Barcelona', 'Azul e Grená', 'especial', 'v', ['#004d98', '#a50044'], '#004d98', '#004d98', '#a50044'),
  k('psg', 'PSG', 'Torre Azul', 'especial', 'faixa', ['#0b2250', '#da291c', BR], '#0b2250', '#0b2250'),
  k('bayern', 'Bayern de Munique', 'Gigante Vermelho', 'especial', 'liso', ['#dc052d'], '#dc052d', '#dc052d', BR),
  k('brasil', 'Brasil', 'Canário', 'especial', 'liso', ['#ffdc02'], '#1f4fb4', BR, '#19a05a'),
  k('corinthians', 'Corinthians', 'Timoneiro', 'mitica', 'liso', [BR], PT, BR, PT),
  k('flamengo', 'Flamengo', 'Rubro-Negro do Rio', 'mitica', 'h', ['#c8102e', PT], BR, '#c8102e'),
  k('palmeiras', 'Palmeiras', 'Verde Imponente', 'mitica', 'liso', ['#006437'], BR, '#006437', BR),
  k('atmadrid', 'Atlético de Madrid', 'Colchão Listrado', 'mitica', 'v', ['#cb3524', BR], '#1b3a8c', '#cb3524'),
  k('mancity', 'Manchester City', 'Céu Azul', 'mitica', 'liso', ['#6cabdd'], BR, '#6cabdd', BR),
  k('manunited', 'Manchester United', 'Diabo Escarlate', 'mitica', 'liso', ['#da1a20'], BR, PT, PT),
  k('liverpool', 'Liverpool', 'Porto Vermelho', 'mitica', 'liso', ['#c00a25'], '#c00a25', '#c00a25', '#f2e6c9'),
  k('juventus', 'Juventus', 'Zebra', 'mitica', 'v', [BR, PT], BR, BR, PT),
  k('milan', 'Milan', 'Diavolo', 'mitica', 'v', ['#d3121f', PT], BR, PT, PT),
  k('argentina', 'Argentina', 'Sol do Sul', 'mitica', 'v', ['#75bfe8', BR], PT, BR, BR),
  k('franca', 'França', 'Galo Azul', 'mitica', 'liso', ['#1d2f6f'], BR, '#d6202c', '#d6202c'),
  k('chapecoense', 'Chapecoense', 'Verde do Oeste', 'incomum', 'liso', ['#00913c'], '#00913c', '#00913c', BR),
  k('atleticomg', 'Atlético-MG', 'Galo Listrado', 'incomum', 'v', [PT, BR], PT, BR, PT),
  k('cruzeiro', 'Cruzeiro', 'Céu Estrelado', 'incomum', 'liso', ['#1746b3'], BR, '#1746b3', BR),
  k('fluminense', 'Fluminense', 'Tricolor Carioca', 'incomum', 'v', ['#7a1437', BR, '#00613c', BR], BR, BR, '#7a1437'),
  k('internacional', 'Internacional', 'Colorado', 'incomum', 'liso', ['#e01a22'], BR, '#e01a22', BR),
  k('botafogo', 'Botafogo', 'Estrela Solitária', 'incomum', 'v', [PT, BR], PT, '#8b8f96', BR),
  k('ajax', 'Ajax', 'Faixa Holandesa', 'incomum', 'faixa', [BR, '#d2122e', '#d2122e'], BR, BR, '#d2122e'),
  k('bahia', 'Bahia', 'Tricolor de Aço', 'rara', 'liso', [BR], '#0067b1', '#e2231a', '#0067b1'),
  k('vitoria', 'Vitória', 'Leão da Barra', 'rara', 'h', [PT, '#d5121e'], BR, PT, '#d5121e'),
  k('vasco', 'Vasco', 'Cruz de Navegador', 'rara', 'diagonal', [PT, BR], PT, PT, PT),
  k('bragantino', 'Bragantino', 'Touro Branco', 'rara', 'liso', [BR], BR, BR, '#d3143c'),
  k('cuiaba', 'Cuiabá', 'Dourado', 'rara', 'liso', ['#f8c91c'], '#08683a', '#f8c91c', '#08683a'),
  k('sport', 'Sport', 'Leão da Ilha', 'rara', 'h', ['#d01423', PT], PT, PT, '#f4c300'),
  k('mirassol', 'Mirassol', 'Sol do Interior', 'comum', 'liso', ['#ffe11a'], '#0b8c43', '#ffe11a', '#0b8c43'),
  k('athletico', 'Athletico-PR', 'Furacão', 'comum', 'v', ['#c8102e', PT], PT, PT, PT),
  k('fortaleza', 'Fortaleza', 'Leão do Pici', 'comum', 'h', ['#1546a0', '#dd1f26', BR], '#1546a0', '#1546a0'),
  k('juventude', 'Juventude', 'Verde da Serra', 'comum', 'v', ['#0b7a3c', BR], BR, '#0b7a3c'),
  k('criciuma', 'Criciúma', 'Tigre', 'comum', 'faixa', ['#ffd400', PT, BR], PT, '#ffd400', PT),
  k('atleticogo', 'Atlético-GO', 'Dragão', 'comum', 'h', ['#d7141a', PT], BR, '#d7141a', PT),
  k('ceara', 'Ceará', 'Vovô', 'comum', 'v', [PT, BR], BR, PT, PT)
];

/* COLEÇÃO SECRETA (aba "Novos times" da Loja): só abre para quem já tem todas as camisas de SO.SKINS; depois de aberta, fica aberta para sempre.
   Mesmos campos de SO.SKINS e mesmos preços por raridade. Trocar, pôr ou tirar um time é só mexer na linha dele; não mude nem repita o id
   (quem comprou perderia a camisa). Cores conferidas nos uniformes titulares de 2026.
   Desenhos a mais: banda = faixa deitada no peito, golav = faixas em V, xadrez, diagonal2 = faixa diagonal para o outro lado,
   meio = metade de cada cor, meiad = metade cortada na diagonal, cruz (cor 3 = borda), fade = uma cor virando a outra. */
SO.COLECAO = [
  ['Times do Brasil', [
    k('avai', 'Avaí', 'Leão Azul', 'rara', 'v', ['#0b46d8', BR], '#0b46d8', '#0b46d8'),
    k('barra', 'Barra', 'Pescador', 'comum', 'banda', ['#0a35e0', BR], '#0a35e0', '#0a35e0'),
    k('marciliodias', 'Marcílio Dias', 'Marinheiro', 'comum', 'v', ['#1238c4', '#e0141e'], '#1238c4', '#1238c4'),
    k('figueirense', 'Figueirense', 'Figueira', 'comum', 'v', [PT, BR], PT, PT),
    k('joinville', 'Joinville', 'Coelho do Norte', 'comum', 'faixa', [PT, '#e2131b', BR], BR, BR, '#e2131b'),
    k('brusque', 'Brusque', 'Quadricolor', 'comum', 'golav', ['#ffe000', '#0b8a35', '#e0141e'], '#ffe000', '#ffe000', '#ffe000'),
    k('coritiba', 'Coritiba', 'Alto da Glória', 'rara', 'peito', [BR, '#00563b', '#00563b'], PT, BR, '#00563b'),
    k('goias', 'Goiás', 'Esmeralda', 'rara', 'liso', ['#00563b'], BR, '#00563b'),
    k('santacruz', 'Santa Cruz', 'Cobra Coral', 'comum', 'h', [PT, BR, '#e01a1a', BR], PT, PT),
    k('nautico', 'Náutico', 'Timbu', 'comum', 'v', ['#e2131b', BR], BR, BR),
    k('paysandu', 'Paysandu', 'Papão', 'rara', 'v', ['#3a8df2', BR], BR, BR),
    k('remo', 'Remo', 'Leão Marinho', 'rara', 'liso', ['#141a40'], BR, BR),
    k('pontepreta', 'Ponte Preta', 'Macaca', 'rara', 'diagonal2', [BR, PT], BR, BR),
    k('guarani', 'Guarani', 'Bugre', 'rara', 'liso', ['#016d39'], BR, '#016d39'),
    k('americamg', 'América-MG', 'Coelho Mineiro', 'rara', 'v', ['#22a84a', PT], PT, PT, PT),
    k('ibis', 'Íbis', 'Pássaro Preto', 'especial', 'fade', [PT, '#e0141e'], '#e0141e', '#e0141e', PT),
    k('novorizontino', 'Novorizontino', 'Tigre do Vale', 'rara', 'v', ['#ffdd00', PT], PT, PT),
    k('operario', 'Operário', 'Fantasma', 'comum', 'v', [BR, PT], BR, BR, PT),
    k('vilanova', 'Vila Nova', 'Tigrão', 'rara', 'liso', ['#e8101a'], BR, '#e8101a', '#f2b04a'),
    k('crb', 'CRB', 'Galo da Praia', 'rara', 'banda', [BR, '#e8101a'], '#e8101a', BR),
    k('csa', 'CSA', 'Azulão', 'rara', 'v', [BR, '#0a14c0'], '#0a14c0', '#0a14c0', '#0a14c0'),
    k('abc', 'ABC', 'Elefante', 'comum', 'liso', [BR], BR, BR, PT),
    k('sampaio', 'Sampaio Corrêa', 'Bolívia Querida', 'rara', 'v', ['#e2131b', '#ffe000', '#0a7a30'], '#036022', '#036022'),
    k('londrina', 'Londrina', 'Tubarão do Norte', 'rara', 'v', ['#4aa6ff', BR], BR, '#4aa6ff'),
    k('parana', 'Paraná', 'Gralha Azul', 'rara', 'meio', ['#e0141e', '#1226d0'], BR, BR),
    k('portuguesa', 'Portuguesa', 'Lusa', 'rara', 'h', ['#e0141e', '#007b35'], '#007b35', '#e0141e'),
    k('voltaredonda', 'Volta Redonda', 'Aço', 'comum', 'v', ['#ffe600', PT, BR], PT, PT),
    k('caxias', 'Caxias', 'Falcão Grená', 'comum', 'liso', ['#800020'], BR, '#800020', '#5a0218'),
    k('brasildepelotas', 'Brasil de Pelotas', 'Xavante', 'comum', 'liso', ['#e8101a'], PT, BR, PT),
    k('amazonas', 'Amazonas', 'Onça-Pintada', 'comum', 'liso', ['#ffd400'], '#ffd400', '#ffd400', PT),
    k('hercilioluz', 'Hercílio Luz', 'Leão do Sul', 'comum', 'liso', ['#e8101a'], BR, BR, BR)
  ]],
  ['Times de fora', [
    k('chelsea', 'Chelsea', 'Leão de Londres', 'especial', 'liso', ['#1443c0'], '#14349b', BR),
    k('arsenal', 'Arsenal', 'Canhoneiro', 'especial', 'liso', ['#e8101a'], BR, '#e8101a', BR),
    k('tottenham', 'Tottenham', 'Galo de Londres', 'mitica', 'liso', [BR], BR, BR, '#131f53'),
    k('inter', 'Inter de Milão', 'Serpente Azul', 'mitica', 'v', ['#0a3cf0', PT], PT, PT, PT),
    k('napoli', 'Napoli', 'Vesúvio', 'mitica', 'liso', ['#4f97e8'], BR, '#4f97e8'),
    k('roma', 'Roma', 'Loba', 'incomum', 'liso', ['#980729'], '#681f30', '#980729', '#f0a01e'),
    k('dortmund', 'Borussia Dortmund', 'Muralha Amarela', 'mitica', 'liso', ['#ffe300'], PT, PT, PT),
    k('benfica', 'Benfica', 'Águia Vermelha', 'incomum', 'liso', ['#f01018'], BR, '#f01018'),
    k('porto', 'Porto', 'Dragão Azul', 'incomum', 'v', ['#0f35e0', BR], '#0f35e0', BR),
    k('sporting', 'Sporting', 'Leão Verde', 'incomum', 'h', ['#05472f', BR], PT, BR),
    k('sevilla', 'Sevilla', 'Andaluz', 'incomum', 'liso', [BR], BR, '#e20001', '#e20001'),
    k('celtic', 'Celtic', 'Trevo', 'incomum', 'h', ['#0a8a45', BR], BR, BR),
    k('boca', 'Boca Juniors', 'Porto Azul e Ouro', 'mitica', 'banda', ['#00127a', '#ffdd00'], '#00127a', '#00127a'),
    k('river', 'River Plate', 'Banda Vermelha', 'mitica', 'diagonal2', [BR, '#e8000d'], PT, BR, BR),
    k('penarol', 'Peñarol', 'Carvoeiro', 'incomum', 'v', [PT, '#ffe517'], PT, '#ffd700'),
    k('nacional', 'Nacional (Uruguai)', 'Bolso', 'incomum', 'liso', [BR], BR, BR, '#c8202c'),
    k('alnassr', 'Al-Nassr', 'Cavaleiro do Deserto', 'mitica', 'liso', ['#ffee00'], '#0c1450', '#ffee00', '#0c1450'),
    k('miami', 'Inter Miami', 'Garça Rosa', 'mitica', 'v', ['#ffb0c8', '#ffd3df'], '#ffb0c8', '#ffb0c8', PT),
    k('newcastle', 'Newcastle', 'Pega do Norte', 'especial', 'v', [PT, BR], PT, PT, BR),
    k('astonvilla', 'Aston Villa', 'Leão Grená', 'especial', 'liso', ['#69091c'], '#bbd5f2', '#bbd5f2', '#a9cbee'),
    k('westham', 'West Ham', 'Martelo', 'mitica', 'liso', ['#7e1823'], BR, BR, '#8ab8e6'),
    k('everton', 'Everton', 'Caramelo', 'mitica', 'liso', ['#0a32c0'], BR, '#0a32c0', '#ffc61a'),
    k('leicester', 'Leicester', 'Raposa Inglesa', 'mitica', 'liso', ['#0a2bea'], '#0a2bea', '#0a2bea', BR),
    k('leeds', 'Leeds', 'Pavão Branco', 'mitica', 'peito', [BR, '#1d3fc4', '#ffd000'], BR, BR),
    k('wolves', 'Wolverhampton', 'Lobo Dourado', 'incomum', 'liso', ['#f4a125'], PT, '#f4a125', PT),
    k('lazio', 'Lazio', 'Águia Celeste', 'especial', 'liso', ['#88bff7'], BR, BR, BR),
    k('atalanta', 'Atalanta', 'Deusa Veloz', 'mitica', 'v', [PT, '#0a5be0'], PT, PT),
    k('fiorentina', 'Fiorentina', 'Violeta', 'mitica', 'liso', ['#552a99'], '#552a99', '#552a99'),
    k('betis', 'Betis', 'Verde de Sevilha', 'mitica', 'v', ['#0f9a4c', BR], BR, '#0f9a4c'),
    k('valencia', 'Valencia', 'Morcego', 'mitica', 'liso', [BR], PT, PT),
    k('villarreal', 'Villarreal', 'Submarino Amarelo', 'mitica', 'liso', ['#ffee00'], '#ffee00', '#ffee00', '#1a2a6c'),
    k('bilbao', 'Athletic Bilbao', 'Leão Basco', 'mitica', 'v', ['#e0141e', BR], PT, PT),
    k('leverkusen', 'Bayer Leverkusen', 'Farmácia', 'especial', 'diagonal', [PT, '#e8101a'], PT, PT),
    k('leipzig', 'RB Leipzig', 'Touro Alemão', 'mitica', 'liso', [BR], '#e8101a', '#e8101a'),
    k('schalke', 'Schalke 04', 'Mineiro Azul', 'mitica', 'liso', ['#0a2ad8'], BR, '#0a2ad8'),
    k('frankfurt', 'Frankfurt', 'Águia de Ferro', 'incomum', 'v', [PT, '#8a0f18'], PT, PT, '#c8101c'),
    k('marseille', 'Olympique de Marselha', 'Porto do Sul', 'especial', 'liso', [BR], BR, BR, '#2aa5e0'),
    k('lyon', 'Lyon', 'Leão Francês', 'mitica', 'faixa', [BR, '#e0141e', '#1030c8'], '#1030c8', BR),
    k('monaco', 'Monaco', 'Principado', 'mitica', 'meiad', ['#e8101a', BR], '#e8101a', '#e8101a'),
    k('psv', 'PSV', 'Lâmpada', 'mitica', 'v', ['#e0141e', BR], BR, BR, PT),
    k('feyenoord', 'Feyenoord', 'Porto de Roterdã', 'incomum', 'meio', ['#e0141e', BR], PT, PT),
    k('olympiacos', 'Olympiacos', 'Louro Grego', 'incomum', 'v', ['#e0141e', BR], '#e0141e', '#e0141e'),
    k('galatasaray', 'Galatasaray', 'Leão de Istambul', 'especial', 'meio', ['#ff9a10', '#b01235'], '#b01235', '#b01235'),
    k('fenerbahce', 'Fenerbahçe', 'Canário Turco', 'mitica', 'v', ['#ffe600', '#0a1450'], '#0a1450', '#0a1450', '#0a1450'),
    k('racing', 'Racing', 'Academia', 'mitica', 'v', ['#6ab8f2', BR], BR, '#44a3fc', '#101a3c'),
    k('independiente', 'Independiente', 'Rei de Copas', 'mitica', 'liso', ['#e8101a'], '#1c2a6c', '#e8101a', BR),
    k('sanlorenzo', 'San Lorenzo', 'Corvo', 'incomum', 'v', ['#14286e', '#b5122b'], '#14286e', '#14286e'),
    k('rosario', 'Rosario Central', 'Canalha', 'incomum', 'v', ['#1238c4', '#ffd400'], '#1238c4', '#1238c4'),
    k('colocolo', 'Colo-Colo', 'Cacique', 'mitica', 'liso', [BR], PT, BR),
    k('udechile', 'Universidad de Chile', 'Coruja', 'incomum', 'peito', ['#0a1ac8', '#e0202c', '#e0202c'], '#0a1ac8', '#0a1ac8'),
    k('atlnacional', 'Atlético Nacional', 'Verdolaga', 'incomum', 'v', ['#1f9a45', BR], '#1f9a45', '#1f9a45'),
    k('olimpia', 'Olimpia', 'Decano', 'incomum', 'banda', [BR, PT], BR, BR),
    k('alianza', 'Alianza Lima', 'Íntimo', 'incomum', 'v', ['#101c4c', BR], '#101c4c', '#101c4c'),
    k('americamex', 'América do México', 'Águia Amarela', 'mitica', 'golav', ['#fff04a', '#14246c', '#d8202c'], BR, '#fff04a', '#14246c'),
    k('chivas', 'Chivas', 'Rebanho', 'incomum', 'v', ['#e0141e', BR], '#0a1040', '#0a1040', '#0a1040'),
    k('alhilal', 'Al-Hilal', 'Lua Azul', 'especial', 'h', ['#0a3cf0', '#0a2ab8'], '#0a3cf0', '#0a3cf0'),
    k('alahly', 'Al-Ahly', 'Diabo do Nilo', 'incomum', 'liso', ['#cc0000'], BR, '#cc0000', PT)
  ]],
  ['Países', [
    k('portugal', 'Portugal', 'Navegador', 'especial', 'liso', ['#d3121f'], '#c00f1b', '#2d7f6b', '#12804a'),
    k('caboverde', 'Cabo Verde', 'Tubarão Azul', 'especial', 'liso', ['#1030c8'], '#1030c8', '#1030c8', '#d8202c'),
    k('alemanha', 'Alemanha', 'Águia Negra', 'especial', 'golav', [BR, PT, '#dd1b1b', '#ffce00'], PT, BR),
    k('espanha', 'Espanha', 'Fúria', 'especial', 'liso', ['#d6001c'], '#0b1560', '#d6001c', '#ffc400'),
    k('italia', 'Itália', 'Azul do Mediterrâneo', 'mitica', 'liso', ['#0a63c4'], BR, '#0a63c4'),
    k('inglaterra', 'Inglaterra', 'Três Leões', 'mitica', 'liso', [BR], '#0d1440', BR),
    k('holanda', 'Holanda', 'Laranja', 'mitica', 'liso', ['#ff5a24'], PT, '#ff5a24'),
    k('belgica', 'Bélgica', 'Diabo de Bruxelas', 'incomum', 'liso', ['#e5101c'], PT, PT, '#f5c400'),
    k('croacia', 'Croácia', 'Tabuleiro', 'incomum', 'xadrez', ['#e2131b', BR], BR, BR),
    k('uruguai', 'Uruguai', 'Celeste', 'mitica', 'liso', ['#8fc4f0'], PT, PT),
    k('colombia', 'Colômbia', 'Cafeteiro', 'incomum', 'liso', ['#ffdd00'], '#0a5aa8', '#e2131b'),
    k('chile', 'Chile', 'Condor', 'incomum', 'liso', ['#e0141e'], '#1038c8', BR),
    k('mexico', 'México', 'Águia Asteca', 'incomum', 'liso', ['#0f7a50'], BR, '#de0000'),
    k('eua', 'Estados Unidos', 'Listras e Estrelas', 'incomum', 'h', ['#d8202c', BR], '#212d45', BR, '#212d45'),
    k('japao', 'Japão', 'Samurai Azul', 'incomum', 'liso', ['#0a1a6c'], BR, '#0a1a6c'),
    k('marrocos', 'Marrocos', 'Leão do Atlas', 'incomum', 'liso', ['#d8141e'], BR, '#d8141e', '#0a8a45'),
    k('senegal', 'Senegal', 'Leão da Teranga', 'incomum', 'liso', [BR], BR, BR, '#0a8a45'),
    k('australia', 'Austrália', 'Canguru', 'especial', 'liso', ['#ffb400'], '#07563e', BR, '#07563e'),
    k('noruega', 'Noruega', 'Viking', 'especial', 'cruz', ['#ba0c1e', '#1a2250', BR], '#ba0c1e', '#1a2250'),
    k('nigeria', 'Nigéria', 'Super Águia', 'especial', 'fade', ['#0a7a4a', '#9fe773'], '#009b68', '#009b68', '#00583c'),
    k('turquia', 'Turquia', 'Lua Crescente', 'especial', 'fade', ['#ee1520', '#a80c14'], '#e0141e', '#e0141e'),
    k('suica', 'Suíça', 'Relojoeiro', 'mitica', 'liso', ['#e8101a'], '#e8101a', '#e8101a', BR),
    k('dinamarca', 'Dinamarca', 'Dinamite', 'mitica', 'liso', ['#d0101c'], '#d0101c', '#d0101c'),
    k('suecia', 'Suécia', 'Coroa Amarela', 'mitica', 'liso', ['#ffe600'], '#0a1e7a', '#ffe600', '#1a4fd0'),
    k('egito', 'Egito', 'Faraó', 'mitica', 'liso', ['#d8141e'], BR, PT, PT),
    k('coreiadosul', 'Coreia do Sul', 'Tigre Asiático', 'mitica', 'liso', ['#d20010'], PT, '#d20010'),
    k('polonia', 'Polônia', 'Águia Branca', 'incomum', 'liso', [BR], '#e0141e', BR),
    k('ucrania', 'Ucrânia', 'Girassol', 'incomum', 'liso', ['#f9e733'], '#f9e733', '#f9e733', '#1a6fd0'),
    k('escocia', 'Escócia', 'Gaita', 'incomum', 'liso', ['#0a1440'], '#0a1440', '#0a1440'),
    k('gales', 'País de Gales', 'Dragão Vermelho', 'incomum', 'liso', ['#e8101a'], '#e8101a', '#e8101a', '#12924a'),
    k('paraguai', 'Paraguai', 'Guarani do Chaco', 'incomum', 'v', ['#e0141e', BR], '#1238c4', '#1238c4'),
    k('equador', 'Equador', 'Meio do Mundo', 'incomum', 'liso', ['#ffe000'], '#253167', '#e2131b', '#1d2c78'),
    k('peru', 'Peru', 'Inca', 'incomum', 'diagonal2', [BR, '#d8141e'], BR, '#e0141e'),
    k('camaroes', 'Camarões', 'Leão Indomável', 'incomum', 'liso', ['#0a7a38'], '#e0141e', '#ffe000'),
    k('gana', 'Gana', 'Estrela Negra', 'incomum', 'golav', [BR, '#d8202c', '#ffcf00', '#0a8a45'], BR, BR),
    k('costadomarfim', 'Costa do Marfim', 'Elefante Laranja', 'incomum', 'liso', ['#ff7a14'], '#ff7a14', '#ff7a14', '#0a8a45'),
    k('africadosul', 'África do Sul', 'Bafana', 'incomum', 'liso', ['#ffd800'], '#1a8a50', '#ffd800', '#0a7a45'),
    k('canada', 'Canadá', 'Folha de Bordo', 'incomum', 'meio', ['#e8101a', '#c00c16'], '#e8101a', '#e8101a'),
    k('jamaica', 'Jamaica', 'Reggae', 'incomum', 'peito', ['#ffd81a', '#0a8a45', PT], '#ffd81a', '#ffd81a', PT),
    k('irlanda', 'Irlanda', 'Trevo Verde', 'incomum', 'liso', ['#006a38'], '#006a38', '#006a38', '#ff8a1a'),
    k('servia', 'Sérvia', 'Águia Dupla', 'incomum', 'cruz', ['#1226d0', '#0c1a9c', '#0c1a9c'], '#1226d0', '#1226d0'),
    k('austria', 'Áustria', 'Alpino', 'incomum', 'liso', ['#e0141e'], PT, '#e0141e', PT),
    k('grecia', 'Grécia', 'Olimpo', 'incomum', 'liso', [BR], BR, BR, '#1238c4'),
    k('argelia', 'Argélia', 'Raposa do Deserto', 'incomum', 'v', [BR, '#e6dcb8'], BR, BR, '#0a9a6a'),
    k('tunisia', 'Tunísia', 'Águia de Cartago', 'incomum', 'liso', [BR], '#e0141e', BR, '#e0141e'),
    k('arabia', 'Arábia Saudita', 'Falcão Verde', 'incomum', 'liso', ['#0a6a45'], '#0a6a45', '#004b49', BR),
    k('tchequia', 'República Tcheca', 'Leão Tcheco', 'incomum', 'liso', ['#e8101a'], '#14246c', '#14246c'),
    k('hungria', 'Hungria', 'Magiar', 'incomum', 'liso', ['#c8102e'], BR, '#0a6a38'),
    k('venezuela', 'Venezuela', 'Vinho Tinto', 'rara', 'liso', ['#7a1230'], '#7a1230', '#7a1230', '#ffc400'),
    k('bolivia', 'Bolívia', 'Altiplano', 'rara', 'liso', ['#0a5a2c'], '#0a5a2c', BR),
    k('ira', 'Irã', 'Guepardo', 'rara', 'peito', [BR, '#0a9a45', '#e0141e'], BR, BR, '#e0141e'),
    k('catar', 'Catar', 'Pérola', 'rara', 'liso', ['#7c202b'], '#7c202b', '#7c202b', BR),
    k('costarica', 'Costa Rica', 'Tico', 'rara', 'liso', ['#e0141e'], '#0a1260', '#e0141e', BR),
    k('panama', 'Panamá', 'Canaleiro', 'rara', 'liso', ['#e8101a'], '#e8101a', '#e8101a', '#14246c'),
    k('romenia', 'Romênia', 'Tricolor do Leste', 'rara', 'liso', ['#ffee00'], '#ffee00', '#ffee00', '#d8202c'),
    k('islandia', 'Islândia', 'Vulcão de Gelo', 'rara', 'liso', ['#0a44f0'], '#0a44f0', '#0a44f0', '#14246c'),
    k('angola', 'Angola', 'Palanca Negra', 'comum', 'liso', ['#e0141e'], PT, '#e0141e', '#ffcc00'),
    k('rdcongo', 'RD Congo', 'Leopardo', 'comum', 'liso', ['#18a8f0'], '#18a8f0', '#18a8f0', '#e0202c'),
    k('novazelandia', 'Nova Zelândia', 'Kiwi', 'comum', 'liso', [BR], BR, PT, PT),
    k('haiti', 'Haiti', 'Granadeiro', 'comum', 'liso', ['#0a1ed0'], '#e0202c', '#0a1ed0', '#e0202c'),
    k('curacao', 'Curaçao', 'Onda Azul', 'comum', 'liso', ['#1a3cd8'], '#1a3cd8', '#1a3cd8', '#ffd400'),
    k('mocambique', 'Moçambique', 'Mamba', 'comum', 'liso', ['#e0141e'], PT, '#e0141e', '#0a8a45')
  ]]
];
SO.NOVAS = SO.COLECAO.flatMap(g => g[1]);
SO.CAMISAS = SO.SKINS.concat(SO.NOVAS); // todas; SO.SKINS sozinha é a que os bots usam e a que precisa ser completada

/* Evoluir habilidades: precos = gemas para ir ao nível 2, 3, 4 e 5. Cada nível recarrega 25% mais rápido (recarga) e deixa o efeito 25% mais forte (forca), contando do nível 1: o nível 5 faz tudo em dobro.
   respiro = segundos livres depois de uma Rasteira, Raio ou Abraço até poder ser preso por outro. Sem isso, o nível 5 prenderia alguém para sempre.
   espera = segundos entre um uso e outro no nível 1. */
SO.NIVEIS = { maximo: 5, precos: [20, 40, 60, 80], recarga: 0.25, forca: 0.25, espera: 3, respiro: 1 };
/* Mochila: achatado = segundos que a pessoa fica achatada; queda = tempo da mochila no ar; espera = recarga no nível 1; alcance em blocos (mais "porNivel" a cada nível);
   lento = velocidade de quem está achatado (1 = normal); folga = segundos depois de levar uma até poder levar outra. */
SO.MOCHILA = { achatado: 5, queda: 0.5, espera: 10, alcance: 6, porNivel: 1.5, lento: 0.5, folga: 8,
  ranqueado: { achatado: 3, espera: 14 } }; // no Ranqueado vale PO, então ela é mais leve
/* Criar Habilidade: o que cada uma pode fazer. Tudo tem limite de força, tempo e recarga, e nenhuma elimina direto.
   alc = alcance em blocos (0 = vale para quem usa); v = força do empurrão ou segundos; pal = palavras que a pessoa pode escrever.
   A ordem das listas vai gravada nas habilidades já criadas e no online: só acrescente no fim. */
SO.PRECO_HAB = 100;
SO.CRIAR_HAB = { maximo: 18,
  efeitos: [
    { nome: 'Empurrar', alc: 2, v: 8, txt: 'Empurra quem está na frente.', pal: 'empurr|jog|arremess|lanc|bat|soc|explo|longe de mim' },
    { nome: 'Derrubar', alc: 2.4, v: 1, txt: 'Derruba quem está na frente por um instante.', pal: 'derrub|cair|caia|tropec|rasteir|chao' },
    { nome: 'Congelar', alc: 3, v: 1.1, txt: 'Prende a pessoa no gelo por um instante.', pal: 'congel|gelo|gelad|frio|neve|paralis|trav|prend|par[ae]' },
    { nome: 'Deixar lento', alc: 4, v: 2.5, txt: 'A pessoa fica mais lenta.', pal: 'lent|devagar|cansa|tartaruga|pesad|grud|sono|dorm' },
    { nome: 'Puxar', alc: 5, v: 7, txt: 'Puxa a pessoa para perto de você.', pal: 'pux|ima\\b|atra|trazer|traz|corda|gancho' },
    { nome: 'Escudo', alc: 0, v: 1.5, txt: 'Ninguém acerta você por um instante.', pal: 'escudo|proteg|protec|defes|defend|imortal|invenc' },
    { nome: 'Turbo', alc: 0, v: 2, txt: 'Você corre mais rápido por um instante.', pal: 'turbo|corr|veloc|acelera|flash' },
    { nome: 'Escorregar', alc: 3, v: 1.3, txt: 'A pessoa escorrega como se o chão fosse sabão, sem conseguir dar dash.', pal: 'escorreg|desliz|sabao|oleo|lisa|liso|patin' }
  ],
  jeitos: [
    { nome: 'Mais forte', f: 1.25, alc: 0, cd: 6, pal: 'fort|poder|potent|gigant|grand' },
    { nome: 'Recarrega rápido', f: 0.8, alc: 0, cd: 3.5, pal: 'recarreg|toda hora|varias vezes|muitas vezes|sempre|seguid' },
    { nome: 'Mais longe', f: 1, alc: 1.5, cd: 5, pal: 'longe|distan|alcanc' }
  ],
  poses: [
    { nome: 'Soco', pal: 'soc|murro' }, { nome: 'Chute', pal: 'chut|pe\\b|pontape' }, { nome: 'Braços para cima', pal: 'bracos|levanta|magia|magic' }, { nome: 'Girar', pal: 'gir|roda|piao' }, { nome: 'Pulinho', pal: 'pul' }, { nome: 'Jogar com a mão', pal: 'mao\\b|jog|lanc' }
  ],
  objetos: [
    { nome: 'Bola de energia', pal: 'bola|energia|fogo|magia' }, { nome: 'Estrela', pal: 'estrel' }, { nome: 'Coração', pal: 'corac|amor' }, { nome: 'Cristal', pal: 'crista|gelo|diamante|gema|congel' }, { nome: 'Caixa', pal: 'caixa|bloco|cubo|present' }, { nome: 'Foguete', pal: 'foguet|missil|nave' }
  ],
  cores: [['#ff3b30', 'vermelh|fogo|sangue'], ['#ff8a1f', 'laranja'], ['#ffd21f', 'amarel|dourad|ouro|sol\\b'], ['#2fc452', 'verd'], ['#35c8ff', 'azul claro|gelo|congel|neve'], ['#1c6bff', 'azul'], ['#9a4cf0', 'rox|lilas'], ['#ff5fb0', 'rosa|amor'], ['#ffffff', 'branc'], ['#30343f', 'pret']]
};
/* O que uma habilidade criada faz no nível dela (h.nv). Evoluir custa o mesmo das outras (SO.NIVEIS.precos) e melhora só o efeito, 25% por nível; a recarga não muda, para ninguém ficar preso sem parar.
   alc = alcance, v = força ou segundos, vel = velocidade de quem ficou lento. Puxar também busca mais longe; Deixar lento deixa mais devagar pelo mesmo tempo. */
SO.habNum = h => { const k = SO.CRIAR_HAB.efeitos[h.e], j = SO.CRIAR_HAB.jeitos[h.j], f = 1 + SO.NIVEIS.forca * ((h.nv || 1) - 1); return { f, alc: k.alc && k.alc * (h.e === 4 ? f : 1) + j.alc, v: k.v * j.f * (h.e === 3 ? 1 : f), vel: 0.5 / f }; };
// preco: quando o item custa diferente da raridade dele
SO.EMOTES = [
  { id: 'soco', nome: 'Soquinho Imortal', r: 'especial', txt: 'Uma luva de boxe com o seu nome empurra quem está perto, e ninguém te derruba por 1 segundo.' },
  { id: 'rasteira', nome: 'Rasteira', r: 'especial', txt: 'Derruba o jogador mais próximo, com o seu nome na camiseta.' },
  { id: 'mochila', nome: 'Mochila Pesada', r: 'especial', preco: 100, txt: 'Cai na cabeça de quem você mirar e deixa a pessoa achatada por 5 segundos.' },
  { id: 'chute', nome: 'Chute', r: 'mitica', txt: 'Chuta uma bola com o seu nome, que manda o adversário longe.' },
  { id: 'abraco', nome: 'Abraço', r: 'lendaria', txt: 'Puxa o adversário para um abraço apertado. Ele fica preso e você sai protegido por 1 segundo.' },
  { id: 'banana', nome: 'Banana', r: 'epica', txt: 'Deixa uma casca de banana no chão. Quem pisa escorrega.' },
  { id: 'raio', nome: 'Raio', r: 'rara', txt: 'Cai com o seu nome e paralisa alguém até 5 blocos à frente.' }
];
SO.ANIMS = [
  { id: 'acenar', nome: 'Aceno do Otto', venda: 'Aceno do Otto', r: 'inicial' },
  { id: 'seissete', nome: '6-7', venda: 'Balança', r: 'especial' },
  { id: 'fortwo', nome: 'For Two', venda: 'Dois Dedinhos', r: 'especial' },
  { id: 'takel', nome: 'Take the L', venda: 'Pulinho Provocador', r: 'mitica' },
  { id: 'orange', nome: 'Orange Justice', venda: 'Gelatina', r: 'mitica' },
  { id: 'floss', nome: 'Floss', venda: 'Fio Dental', r: 'lendaria' },
  { id: 'electro', nome: 'Electro Shuffle', venda: 'Passo Elétrico', r: 'lendaria' },
  { id: 'default', nome: 'Default Dance', venda: 'Dança Padrão', r: 'epica' },
  { id: 'hype', nome: 'Hype', venda: 'Empolgação', r: 'epica' },
  { id: 'dab', nome: 'Dab', venda: 'Espirro', r: 'rara' },
  { id: 'salute', nome: 'Salute', venda: 'Continência', r: 'rara' }
];

SO.TEMAS = {
  praia:  { ceu: ['#2fa8ff', '#c9f1ff'], chao: ['#ffd873', '#f7bd4d'], blocos: ['#ff5a5f', '#ff9f1c', '#2ec4b6', '#3a86ff', '#c04cf0'], fundo: '#1fb5d8' },
  otto:   { ceu: ['#1478ff', '#ffb27a'], chao: ['#4db4ff', '#2f97f2'], blocos: ['#ff7a1a', '#ffb000', '#1478ff', '#ff4f7b', '#14c5a2'], fundo: '#ff8f3a' },
  gelo:   { ceu: ['#5aa9e6', '#f0faff'], chao: ['#e9f8ff', '#bfe6fa'], blocos: ['#5bc0eb', '#9bc4ff', '#ffffff', '#7a8cff'], fundo: '#3f88c5' },
  lava:   { ceu: ['#35121a', '#ff6b35'], chao: ['#6b4a4f', '#54383d'], blocos: ['#ff4d1c', '#ffae00', '#a23b2a', '#d1495b'], fundo: '#ff4a0a' },
  espaco: { ceu: ['#0a0a2a', '#4a2a8a'], chao: ['#8f7cf0', '#7360d8'], blocos: ['#00d4ff', '#ff3df0', '#ffe14d', '#64ff9a'], fundo: '#171243' },
  selva:  { ceu: ['#3ea66b', '#e2f7b8'], chao: ['#86c95a', '#6cb244'], blocos: ['#b5793c', '#e9a13b', '#3f9e5b', '#d95d39'], fundo: '#2c8f9e' },
  templo: { ceu: ['#d98b3a', '#ffe7ae'], chao: ['#dcb877', '#c9a05c'], blocos: ['#a3713b', '#e8c170', '#3f8f86', '#b3452f'], fundo: '#7b4a22' },
  doce:   { ceu: ['#ff8cc6', '#fff0d9'], chao: ['#ffc2dd', '#ff9fca'], blocos: ['#ff4f9a', '#7ad7f0', '#ffe066', '#a06cd5'], fundo: '#ff6fae' },
  mel:    { ceu: ['#ffb627', '#fff3c4'], chao: ['#ffcb2e', '#f4a300'], blocos: ['#f48c06', '#ffba08', '#e85d04'], fundo: '#c26a00' },
  estadio:{ ceu: ['#1e90ff', '#d6f4ff'], chao: ['#62d15c', '#4cbc4b'], blocos: ['#ffffff', '#ff7a1a', '#1478ff', '#ffd23f', '#ff4f7b'], fundo: '#2f9e44' },
  quarto: { ceu: ['#8a7bff', '#ffe3f1'], chao: ['#ffd59a', '#f7bd74'], blocos: ['#ff5a5f', '#ffb000', '#3a86ff', '#2ec46b', '#c04cf0'], fundo: '#8fb8f5' }
};

/* TEMAS_REAIS: cores dos mapas com cenário 3D (real: 1). ceu = [alto, horizonte] e meio = cor entre os dois; chao, blocos = cores; borda e estaca = beirada e colunas da pista;
   luz = [céu, chão, força, sol, força]; solCeu = [lado, altura, tamanho, cor do sol]; nuvens = cor. O desenho do cenário de cada um fica em js/cenario.js */
SO.TEMAS_REAIS = {
  praia:  { ceu: ['#1673d6', '#d6f3ff'], meio: '#5db8f5', chao: ['#ffe2a0', '#f6cf82'], blocos: ['#ff6a5f', '#ffab3d', '#35c9ba', '#4b93ff', '#c46cf0'], borda: ['#9a6a3a', '#f2d7a8'], estaca: ['#6e4a28', '#a8763f'], luz: ['#eaf7ff', '#c9a97a', 1.5, '#fff1cf', 2.3], solCeu: [.72, .5, 20, '255,246,214'], nuvens: '255,255,255' },
  otto:   { ceu: ['#1667e0', '#ffd9b0'], meio: '#79b6ff', chao: ['#5fb6ff', '#3f9df0'], blocos: ['#ff7a1a', '#ffb000', '#1478ff', '#ff4f7b', '#14c5a2'], borda: ['#ff7a1a', '#ffffff'], estaca: ['#56627e', '#dfe6f5'], luz: ['#f2f7ff', '#a79a8a', 1.55, '#ffeccb', 2.3], solCeu: [.7, .74, 22, '255,236,190'], nuvens: '255,248,240' },
  gelo:   { ceu: ['#2f77c9', '#eefaff'], meio: '#8cc6f2', chao: ['#f2fbff', '#d2edfb'], blocos: ['#5bc0eb', '#8fb6ff', '#e8f7ff', '#7a95ff'], borda: ['#4b9fd6', '#ffffff'], estaca: ['#7cbbe0', '#eaf7ff'], luz: ['#f4fbff', '#9fbcd8', 1.6, '#fff6e6', 1.9], solCeu: [.68, .55, 18, '255,255,240'], nuvens: '255,255,255' },
  lava:   { ceu: ['#1b0a12', '#d9481c'], meio: '#5c1b1e', chao: ['#8d7473', '#776061'], blocos: ['#a3564a', '#8f6a5c', '#7b4a52', '#a8705a'], borda: ['#ff6a1c', '#ffc04a'], estaca: ['#ff5a1c', '#4a3236'], luz: ['#ffd9c4', '#ff5a1c', 1.5, '#ffd2a0', 2], nevoa: [40, 135], nuvens: '60,22,26' },
  espaco: { ceu: ['#04041a', '#3a2a78'], meio: '#150f45', chao: ['#b7b9dc', '#9a9cc8'], blocos: ['#22c8f5', '#f05be6', '#ffd94d', '#6df09c'], borda: ['#00d4ff', '#ffffff'], estaca: ['#4b4f78', '#b9bce0'], luz: ['#dfe2ff', '#6a5bb0', 1.5, '#ffffff', 2.2], nevoa: [60, 170], estrelas: 1 },
  selva:  { ceu: ['#2b8ccf', '#e6f8c8'], meio: '#8ad0dc', chao: ['#a3d873', '#86c457'], blocos: ['#d98f4a', '#f0b04f', '#63bf78', '#e87a55'], borda: ['#6e4a28', '#9bd36a'], estaca: ['#4f3a22', '#8a6238'], luz: ['#f5ffe6', '#6f8a4a', 1.5, '#fff3c8', 2.3], solCeu: [.66, .5, 18, '255,252,214'], nuvens: '255,255,250' },
  templo: { ceu: ['#2f7fcf', '#ffe6b8'], meio: '#9cc8e6', chao: ['#f2d29a', '#e2bd80'], blocos: ['#cf9a5c', '#f0ce85', '#4fb0a4', '#cf6045'], borda: ['#1f8f9e', '#ffd24a'], estaca: ['#a87c46', '#e6c78e'], luz: ['#fff6e0', '#d8a866', 1.5, '#ffe9b8', 2.4], solCeu: [.7, .45, 24, '255,244,200'], nuvens: '255,250,238' },
  doce:   { ceu: ['#6fb7ff', '#ffe3f0'], meio: '#ffb3d9', chao: ['#ffd3e6', '#ffb5d6'], blocos: ['#ff6fae', '#7ad7f0', '#ffe066', '#b08cf0'], borda: ['#8a5230', '#ffffff'], estaca: ['#f0304a', '#ffffff'], luz: ['#fff5fb', '#e0a0c0', 1.6, '#fff4dd', 2], solCeu: [.72, .5, 18, '255,255,235'], nuvens: '255,240,250' },
  mel:    { ceu: ['#3f9be0', '#fff0bd'], meio: '#ffd98a', chao: ['#ffd24a', '#f7b526'], blocos: ['#f59a1a', '#ffc53a', '#ec7a1a'], borda: ['#8a4a08', '#ffcf4a'], estaca: ['#8a4a08', '#f0a52a'], luz: ['#fffbe8', '#c98a3a', 1.5, '#ffefc0', 2.2], solCeu: [.7, .55, 22, '255,248,210'], nuvens: '255,252,235' },
  estadio:{ ceu: ['#0b1c4d', '#8fb4e8'], meio: '#2f5fb0', chao: ['#7fd06a', '#67bd55'], blocos: ['#4b93ff', '#ff8a3a', '#ffd23f', '#ff5f73', '#3fd0a0'], borda: ['#1478ff', '#ffffff'], estaca: ['#3a4668', '#dfe6f5'], luz: ['#f0f5ff', '#7fae6a', 1.7, '#ffffff', 2.1], nevoa: [90, 190], nuvens: '170,195,235' },
  quarto: { ceu: ['#bfe0ff', '#dcebfa'], chao: ['#f0c48a', '#e0ae72'], blocos: ['#ff6a6f', '#ffb52e', '#4b93ff', '#45cf86', '#b97cf2'], borda: ['#ff7a1a', '#ffffff'], estaca: ['#4b93ff', '#ffffff'], luz: ['#fffaf0', '#c79a72', 1.7, '#fff0d4', 2], nevoa: [90, 220] }
};

/* MAPAS: tipo bloco | corrida | arena.  "p" = lista de pedaços da pista (ver js/fases.js)
   otto = mapa do Otto, com a fantasia do Mr. Otto gigante (bone, gorro, chapeu, capacete, festa, farao, astro, chef). real: 1 = com cenário 3D (o Julio quer esse visual só nos mapas do Otto). Só nos blocos: piso 'gelo' = escorrega; mare = força que empurra para os lados; rachas = mais blocos rachados. */
SO.MAPAS = [
  { id: 'block', nome: 'Block Dash Classic', venda: 'Otto Dash', tipo: 'bloco', tema: 'otto', txt: 'Sobreviva aos blocos.' },
  { id: 'blockl', nome: 'Block Dash Lendário', venda: 'Otto Dash Turbo', tipo: 'bloco', tema: 'lava', turbo: 1.35, txt: 'Blocos 35% mais rápidos.' },
  { id: 'blocke', nome: 'Block Dash Endless', venda: 'Otto Dash Sem Fim', tipo: 'bloco', tema: 'espaco', ondas: { dura: 15, sobe: 0.45 }, txt: 'Onda 1, onda 2, onda 3… cada uma mais rápida, até sobrar um.' }, // começa igual ao Classic; cada onda dura 15 s e a velocidade sobe 0.45 na seguinte, sem onda final
  { id: 'humble', nome: 'Humble Stumble', venda: 'Primeiro Tropeço', tipo: 'corrida', tema: 'praia', p: ['empurra', 'buracos', 'plano', 'empurra', 'martelo', 'plataforma'], txt: 'Blocos que empurram e buracos.' },
  { id: 'spin', nome: 'Spin Go Round', venda: 'Gira-Gira', tipo: 'corrida', tema: 'doce', p: ['giro', 'giro', 'buracos', 'giro', 'plataforma', 'giro'], txt: 'Barras giratórias.' },
  { id: 'over', nome: 'Over and Under', venda: 'Sobe e Desce', tipo: 'corrida', tema: 'otto', p: ['cimabaixo', 'buracos', 'cimabaixo', 'escada', 'cimabaixo'], txt: 'Passe por cima ou por baixo.' },
  { id: 'icy', nome: 'Icy Heights', venda: 'Pico Gelado', tipo: 'corrida', tema: 'gelo', p: ['gelo', 'escada', 'gelo', 'martelo', 'escada', 'gelo'], txt: 'Chão escorregadio.' },
  { id: 'pivot', nome: 'Pivot Push', venda: 'Marreta', tipo: 'corrida', tema: 'templo', p: ['martelo', 'giro', 'martelo', 'buracos', 'martelo'], txt: 'Martelos balançando.' },
  { id: 'space', nome: 'Space Race', venda: 'Corrida Lunar', tipo: 'corrida', tema: 'espaco', grav: 0.45, p: ['buracos', 'escada', 'plataforma', 'giro', 'buracos', 'plataforma'], txt: 'Gravidade baixa.' },
  { id: 'slide', nome: 'Super Slide', venda: 'Toboágua', tipo: 'corrida', tema: 'praia', p: ['escorrega', 'escorrega', 'martelo', 'escorrega', 'elastico'], txt: 'Água que acelera você.' },
  { id: 'lavar', nome: 'Lava Rush', venda: 'Fuga da Lava', tipo: 'corrida', tema: 'lava', p: ['buracos', 'rochas', 'escada', 'plataforma', 'rochas', 'buracos'], txt: 'Bolas de fogo e lava.' },
  { id: 'temple', nome: 'Lost Temple', venda: 'Templo Esquecido', tipo: 'corrida', tema: 'templo', p: ['portas', 'rochas', 'martelo', 'portas', 'lasers', 'buracos'], txt: 'Portas rachadas e pedras.' },
  { id: 'cannon', nome: 'Cannon Climb', venda: 'Subida dos Canhões', tipo: 'corrida', tema: 'otto', p: ['canhao', 'escada', 'canhao', 'escada', 'canhao'], txt: 'Canhões na subida.' },
  { id: 'tile', nome: 'Tile Fall', venda: 'Piso Falso', tipo: 'corrida', tema: 'espaco', p: ['azulejos', 'plano', 'azulejos', 'elastico', 'azulejos'], txt: 'Descubra o piso que não cai.' },
  { id: 'flip', nome: 'Floor Flip', venda: 'Vira-Chão', tipo: 'corrida', tema: 'doce', p: ['vira', 'plano', 'vira', 'buracos', 'vira'], txt: 'O piso some e volta.' },
  { id: 'paint', nome: 'Paint Splash', venda: 'Chuva de Tinta', tipo: 'corrida', tema: 'doce', p: ['tinta', 'giro', 'tinta', 'empurra', 'tinta'], txt: 'Tinta que prende o pé.' },
  { id: 'jungle', nome: 'Jungle Roll', venda: 'Troncos da Selva', tipo: 'corrida', tema: 'selva', p: ['rolos', 'buracos', 'rolos', 'martelo', 'rolos'], txt: 'Troncos rolando.' },
  { id: 'laser', nome: 'Laser Tracer', venda: 'Dança dos Lasers', tipo: 'arena', sub: 'laser', tema: 'espaco', txt: 'Pule os lasers que giram.' },
  { id: 'honey', nome: 'Honey Drop', venda: 'Favo Falso', tipo: 'arena', sub: 'mel', tema: 'mel', txt: 'O favo some depois da pisada.' },
  { id: 'bomb', nome: 'Bombardment', venda: 'Bombas ao Mar', tipo: 'arena', sub: 'bomba', tema: 'praia', txt: 'Fuja das bombas.' },
  { id: 'ottoestadio', nome: 'Arena do Otto', tipo: 'bloco', tema: 'estadio', otto: 'bone', real: 1, txt: 'Block Dash no estádio lotado.' },
  { id: 'ottovulcao', nome: 'Vulcão do Otto', tipo: 'bloco', tema: 'lava', otto: 'capacete', real: 1, rachas: 1, txt: 'Muito bloco rachado: use o dash!' },
  { id: 'ottogelo', nome: 'Geleira do Otto', tipo: 'bloco', tema: 'gelo', otto: 'gorro', real: 1, piso: 'gelo', txt: 'O chão escorrega enquanto os blocos vêm.' },
  { id: 'ottopraia', nome: 'Praia do Otto', tipo: 'bloco', tema: 'praia', otto: 'chapeu', real: 1, mare: 1.5, txt: 'A onda do mar empurra para os lados.' },
  { id: 'ottolandia', nome: 'Ottolândia', tipo: 'corrida', tema: 'otto', otto: 'festa', real: 1, p: ['catavento', 'giro', 'ponte', 'elastico', 'canhao', 'catavento', 'vento'], txt: 'O parque do Otto, com cata-vento e canhão.' },
  { id: 'ottoquarto', nome: 'Quarto do Otto', tipo: 'corrida', tema: 'quarto', otto: 'bone', real: 1, p: ['empurra', 'pedras', 'escada', 'portas', 'catavento', 'ponte', 'cimabaixo'], txt: 'Você é um brinquedo no quarto do Otto.' },
  { id: 'ottofarao', nome: 'Tumba do Faraó Otto', tipo: 'corrida', tema: 'templo', otto: 'farao', real: 1, p: ['rochas', 'ponte', 'portas', 'azulejos', 'martelo', 'lasers', 'pedras'], txt: 'Armadilhas no deserto das pirâmides.' },
  { id: 'ottodoce', nome: 'Confeitaria do Otto', tipo: 'corrida', tema: 'doce', otto: 'chef', real: 1, p: ['pedras', 'tinta', 'catavento', 'elastico', 'vira', 'giro', 'buracos'], txt: 'Calda grudenta e biscoito que some.' },
  { id: 'ottolua', nome: 'Otto na Lua', tipo: 'corrida', tema: 'espaco', otto: 'astro', real: 1, grav: 0.45, p: ['pedras', 'giro', 'escada', 'vento', 'plataforma', 'lasers', 'pedras'], txt: 'Pulos gigantes com pouca gravidade.' },
  { id: 'ottoilha', nome: 'Ilha do Otto', tipo: 'arena', sub: 'ilha', tema: 'praia', otto: 'chapeu', real: 1, txt: 'A ilha afunda da beirada para o meio.' }
];
/* ZERAR BLOCK DASH: modo para uma pessoa só, sem bots, habilidades nem prêmio de PO. Vale em todos os mapas de tipo bloco.
   contagem = segundo em que começa a contagem regressiva; fim = segundo em que a pessoa zera; gemas = prêmio cada vez que zera.
   velMax = a velocidade para de subir aqui (blocos por segundo), senão os 6 minutos ficam rápidos demais para dar tempo de reagir; velPadrao = para mapas fora da lista. */
SO.ZERAR = { contagem: 300, fim: 360, gemas: 100, velMax: { block: 5, blockl: 5.8, blocke: 6.3 }, velPadrao: 5.5 };
SO.MAPAS_EM_BREVE = [['Stumble Soccer', 'Futebolada'], ['Rocket Rumble', 'Briga de Foguetes'], ['Capture the Flag', 'Rouba Bandeira']];

SO.NOMES_BOTS = ('Pipoca,Tubarão07,LuaCheia,Zeca Turbo,Bia Ninja,Guga10,Paçoca,MestreYuri,Duda Flash,Capivara,Nando,RaioAzul,Tico,Belinha,Panqueca,ReiDoDash,Kauã BR,Mel,Trovão,Coxinha,' +
  'Sr Pulo,Jujuba,Leozin,Faísca,Mandioca,Nina,ZéBloco,Farofa,Ravi Pro,Cometa,Lili,Brigadeiro,Dog Louco,Theo X,Açaí,Maluquinho,Gabi GG,Foguete,Tapioca,Vini,Estrelinha,Rapadura,Otávio,Pingo,' +
  'Luna,Biscoito,Dino,Caju,MatheusZ,Pitanga,Gael,Churros,Nuvem,Bento,Goiaba,Sol,Ligeirinho,Milho,Ana Dash,Tatu').split(',');

SO.precoDe = x => x.preco || SO.PRECOS[x.r];
SO.nomeDe = x => (SO.VERSAO_PARA_VENDA && x.venda) || x.nome;

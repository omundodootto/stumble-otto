/* HINOS: a música que toca na animação de vitória, uma para cada time.
   Tudo é tocado por código, sem arquivo de áudio. O id é o mesmo da camisa em dados.js.

   Como ler uma música:
     tipo  'hino' = melodia verdadeira, em domínio público | 'tema' = melodia original feita para o jogo
     bpm   velocidade            tom  nota do dó (60 = dó central)      r  ritmo do acompanhamento
     c     acordes, um por compasso ("1/5" divide o compasso em dois; m = menor; 7 = com sétima)
     m     melodia em graus da escala: 1=dó 2=ré 3=mi 4=fá 5=sol 6=lá 7=si, "-" = pausa
           ' = oitava acima, , = oitava abaixo, # e b = sustenido e bemol, :n = duração (2 = um tempo, sem nada = 2)
     ini   tempo (em meios tempos) de notas antes do primeiro compasso                                            */
(function () {
  const SO = globalThis.SO || (globalThis.SO = {});
  /* Camisas que tocam música na vitória. As outras ficam só com o toquezinho (pedido do Julio).
     Para ligar outra, acrescente o id dela aqui, por exemplo ['gremio', 'franca']. */
  SO.HINOS_LIGADOS = ['gremio'];
  SO.temHino = id => SO.HINOS_LIGADOS.includes(id);
  const t = (bpm, tom, r, c, m, x) => Object.assign({ tipo: 'tema', bpm, tom, r, c, m }, x);
  const H = SO.HINOS = {
    mrotto: t(138, 60, 'rock', '1 4 5 1/5 1', "1:1 3:1 5 1' 5:1 3:1 | 4:1 6:1 1' 6 1':1 2':1 | 7 5:1 7:1 2':3 1':1 | 1' 5 7:1 1':1 2' | 1':8"),

    /* ---- melodias verdadeiras, em domínio público ---- */
    brasil: t(138, 62, 'hino', '5 1 57 1 37 6m 1/5 1/4 1/5 1', "5:1.5 5:.5 | 6:2 5:4 2:1.5 5:.5 | 4:2 3:2 - 5:1.5 5:.5 | 6:2 5:4 2:1.5 5:.5 | 3:4 - 3:1.5 3:.5 | 3:5 -:.5 3:.5 4#:1.5 5#:.5 | 6 7 1' 2':.6667 1':.6667 6:.6666 | 5:3 3:1 4 -:1 2:1 | 1':4 -:.6667 1':.6667 7:.6666 2':.6667 1':.6667 6:.6666 | 5:1.5 1':.5 7:1.5 6:.5 5:1.5 4:.5 3:1.5 2:.5 | 1:8",
      { tipo: 'hino', ini: 2, obra: 'Hino da Independência, refrão "Brava gente brasileira"', autor: 'D. Pedro I, 1822' }), // o Hino Nacional não pode ser tocado em pedaços (Lei 5.700/1971, art. 24)
    argentina: t(80, 65, 'hino', '5 1 5 1', "5:1.5 3:.5 | 2:3 3:.5 5:.5 4:1 3:1 4:1 2:1 | 3:3 4:1 5 5:1.5 3:.5 | 2:3 3:.5 5:.5 4:1 3:.5 4:.5 2:1 2:1 | 1:8",
      { tipo: 'hino', ini: 2, obra: 'Himno Nacional Argentino, coro "Sean eternos los laureles"', autor: 'Blas Parera, 1813' }),
    franca: t(138, 65, 'hino', '1 5 1 5 1 1 4 5 1/5 1', "5:.5 | 5:5.5 5:.5 3:1.5 1:.5 | 2:6 -:1.5 5:.5 | 5:5.5 5:.5 3:1.5 1:.5 | 2:5 -:1 5, | 1:4 - 2 | 3:4 - - | 4:4 5 6 | 2:5 -:1 6 | 5:5.5 3:.5 4:1.5 2:.5 | 1:8",
      { tipo: 'hino', ini: .5, obra: 'La Marseillaise, refrão "Aux armes, citoyens"', autor: 'Rouget de Lisle, 1792' }),
    gremio: t(106, 65, 'marcha', '17 17/4 57/1 1/4 57/1 1', "1:5 1:1 3:1 7b,:1 | 7b, 6,:4 4:1.5 2:.5 | 2 1:3 7,:1 1:1 2:1 | 3:3 1:1 - 4:1.5 2:.5 | 2 1:4 6,:1 7,:1 | 1:8",
      { tipo: 'hino', obra: 'Hino Rio-Grandense, refrão "Sirvam nossas façanhas", que a torcida canta no estádio', autor: 'Joaquim José Mendanha, século XIX' }), // o hino do clube (Lupicínio Rodrigues, m. 1974) é protegido até o fim de 2044
    fluminense: t(196, 58, 'marcha', "1 1 4 1 1 4/1 1/5 1", "3:1 4:1 | 5 5:3 5:1 6:1 7:1 | 1' 3':4 3':1 2':1 | 1' 6:4 1' | 5:5 -:1 1':1 2':1 | 3' 3' 3':1 1':1 2':1 1':1 | 6:4 5 1' | 3' 1':4 2' | 1':8",
      { tipo: 'hino', ini: 2, obra: "primeiro hino do clube (1915), com a melodia de It's a Long Way to Tipperary", autor: 'Jack Judge e Harry Williams, 1912' }),
    botafogo: t(136, 61, 'hino', '1 5 57 1 67 2m 1/57 1', "4#:1.5 5:.5 | 6:4 6:1.5 5:.5 4#:1.5 5:.5 | 6:4 6:1 -:1 5:1.5 4#:.5 | 4:4 4:1.5 -:.5 2:1.5 6:.5 | 4#:4 5 4#:1.5 5:.5 | 7b 6:3.5 -:.5 5#:1.5 6:.5 | 2':4 2':1.5 1':.5 7:1.5 6:.5 | 5:4 5 2' | 1':8",
      { tipo: 'hino', ini: 2, obra: 'Glorioso, hino oficial antigo do Botafogo, refrão', autor: 'Eduardo Souto, cerca de 1921' }),
    manunited: t(116, 58, 'marcha', '1 1 4 1 1 1/6m 2m/5 1', "5:3 4:1 3:1.5 5:.5 1':1.5 2':.5 | 3':4 1':4 | 6:3 7:1 1':1.5 7:.5 1':1.5 6:.5 | 5:4 3:4 | 5:3 4:1 3:1.5 5:.5 1':1.5 2':.5 | 3':4 1' 1':1 1':1 | 2' 2' 1' 7 | 1':8",
      { tipo: 'hino', obra: 'Glory Glory Man United (melodia de Battle Hymn of the Republic)', autor: 'William Steffe, 1856' }),
    liverpool: t(232, 60, 'swing', '1 1 1 1 1 1 5 5 1 1 4 4 1 1/5 1', "1 3 4 | 5:8 | - 1 3 4 | 5:8 | - 1 3 4 | 5:4 3:4 | 1:4 3:4 | 2:8 | - 3 3 2 | 1:6 1 | 3:4 5 5 | 4:8 | - 4 3 4 | 5:4 3:4 | 1:4 2:4 | 1:8",
      { tipo: 'hino', ini: 6, obra: 'When the Reds Go Marching In (melodia de When the Saints Go Marching In)', autor: 'tradicional' }),

    /* ---- temas originais ---- */
    saopaulo: t(122, 60, 'marcha', '1 6m 4 5 1', "3:3 3:1 5 3 | 1':4 7:1 6:1 5 | 6:3 4:1 6 1' | 7:3 6:1 5 7 | 1':8"),
    santos: t(132, 65, 'marchinha', '1 2m 5 1/5 1', "5 3:1 5:1 6 5 | 4:1 2:1 4 6:3 4:1 | 5:1 4:1 2 7, 2 | 3:1 4:1 5 2:1 3:1 2 | 1:8"),
    realmadrid: t(118, 62, 'pasodoble', '6m 5 4 3 6m', "6:3 7:1 1':1 7:1 6 | 5:3 6:1 7:1 6:1 5 | 4:1 5:1 6:3 1':1 6 | 7:3 1':1 7:1 6:1 5# | 6:8"),
    barcelona: t(124, 65, 'pasodoble', '1 4 2m 5 1', "1:1 1:1 5 3:1 4:1 5 | 6 4 1':3 6:1 | 4:1 5:1 6 2 4 | 5 7:1 6:1 5 2 | 1:8"),
    psg: t(176, 65, 'valsa', '1 6m 2m 5 1 4 5 1', "5 3' 2' | 1':4 6 | 4 1' 7 | 6 5:4 | 3 5 1' | 6:4 4 | 5 6 7 | 1':6"),
    bayern: t(126, 65, 'polca', '1 5 5 1 1', "5,:1 5,:1 1 3 1 | 2 4 2:4 | 2:1 3:1 4 7, 2 | 3:1 4:1 5 3 5 | 1:8"),
    corinthians: t(134, 60, 'samba', '1 4 5 6m/5 1', "1:1 2:1 3:3 5:1 3 | 4:1 6:3 4:1 1:1 4 | 2:3 4:1 7:3 5:1 | 6:1 5:1 3 4:1 2:3 | 1:8"),
    flamengo: t(136, 62, 'samba', '6m 2m 5 1/3 6m', "3:1 6:3 1':1 7:1 6 | 4:1 6:1 2':3 1':1 6 | 7:3 5:1 7:1 2':1 5 | 3:1 5:1 1' 7 5#  | 6:8"),
    palmeiras: t(120, 62, 'marcha', '1 5 4 5 1', "1:3 5:1 5 6:1 5:1 | 7:4 5 2 | 4:3 6:1 1' 6 | 2':3 1':1 7 6:1 7:1 | 1':8"),
    atmadrid: t(126, 64, 'pasodoble', '6m 3 2m 3 6m', "6, 1:1 3:1 6:3 5:1 | 5# 7:1 6:1 5#:4 | 4:1 4:1 6 2 4 | 3:1 4:1 3:1 2:1 7, 5#, | 6,:8"),
    mancity: t(112, 62, 'rock', '1 3m 4 5 1', "3 5:4 3 | 7:3 5:1 3:4 | 6:3 5:1 4 1 | 2:3 3:1 5:4 | 3:8"),
    juventus: t(124, 57, 'rock', '6m 4 1 5 6m', "3 6:3 7:1 1' | 1':3 6:1 4:4 | 5 3':3 2':1 1' | 2':3 7:1 5:4 | 6:8"),
    milan: t(130, 59, 'rock', '6m 5 4 3 6m', "1':1 7:1 6 3 6 | 7:1 1':1 2':4 7 | 1':1 7:1 6 4 6 | 5#:3 6:1 7:4 | 6:8"),
    chapecoense: t(128, 62, 'vaneira', '1 4 1 5 1', "3:1 4:1 5 1' 5 | 6:3 1':1 6 4 | 5:1 3:1 1 3 5 | 4:1 3:1 2 5, 7, | 1:8"),
    atleticomg: t(132, 60, 'marchinha', '1 1 4 5 1', "1:1 1:1 1 5:3 3:1 | 1':3 7:1 1' 5 | 6:1 6:1 6 1' 4 | 5:3 4:1 2 7, | 1:8"),
    cruzeiro: t(118, 64, 'marcha', '1 3m 4 5 1', "5:4 3:1 4:1 5 | 7:4 5 3 | 1':3 6:1 4 6 | 5 2':3 1':1 7 | 1':8"),
    internacional: t(130, 60, 'vaneira', '1 2m 5 1 1', "1:3 3:1 5 5 | 6:3 5:1 4 2 | 7,:1 2:1 4 5 7 | 5:1 6:1 5 3 1 | 1':8"),
    ajax: t(124, 62, 'polca', '1 4 5 1/5 1', "5 1' 5:1 4:1 3 | 4 6:3 5:1 4 | 2 5 7:1 6:1 5 | 3 1' 2':1 1':1 7 | 1':8"),
    bahia: t(112, 62, 'ijexa', '1 5 6m 4/5 1', "3:1 5:3 5:1 6:1 5 | 2:1 5:3 7:1 6:1 5 | 1':3 6:1 3:1 5:1 6 | 4:1 6:1 1' 7:1 6:1 5 | 1':8"),
    vitoria: t(116, 60, 'ijexa', '6m 4 1 5 6m', "6:1 6:1 3 5:1 6:3 | 1':3 6:1 4 6 | 5:1 5:1 3 1:1 3:3 | 2:1 5:1 7:3 5:1 7 | 6:8"),
    vasco: t(126, 60, 'marchinha', '1 6m 2m/5 1/5 1', "1':3 5:1 3:1 5:1 1' | 6:1 1':1 3' 1' 6 | 4 6:1 4:1 2 5 | 1:1 3:1 5 4:1 2:1 7, | 1:8"),
    bragantino: t(134, 62, 'rock', '1 5 4 1/5 1', "5:1 5:1 3 1' 5 | 7 5:1 7:1 2':4 | 1':1 6:1 4 6 1' | 5:3 3:1 2 7 | 1':8"),
    cuiaba: t(130, 62, 'vaneira', '1 5 1 4/5 1', "5:1 6:1 5 3 1 | 2:1 4:1 7:3 5:1 2 | 3:1 5:1 1':3 7:1 5 | 6 4 5:1 4:1 2 | 1:8"),
    sport: t(152, 60, 'frevo', '1 6m 2m 5 1 1', "-:1 5:1 1':1 5:1 3:1 5:1 1':1 3':1 | -:1 1':1 6:1 1':1 3':1 1':1 6 | -:1 6:1 4:1 6:1 2':1 1':1 6:1 4:1 | 5:1 7:1 2':1 7:1 5:1 4:1 2 | 1:1 3:1 5:1 1':1 5:1 3':1 1' | 1':8"),
    mirassol: t(124, 64, 'moda', '1 4 5 1 1', "3:1 3:1 5 5:1 4:1 3 | 4:3 6:1 6 4 | 2:1 2:1 7, 4 5 | 5:1 4:1 3 1 5, | 1:8"),
    athletico: t(140, 59, 'rock', '6m 1 5 3 6m', "6,:1 1:1 3 6 3 | 5:1 3:1 1 5 1' | 2':3 1':1 7 5 | 3:1 5#:1 7 5#:1 7:1 3' | 6:8"),
    fortaleza: t(122, 60, 'baiao', '1 1 7b 1 1', "1:1 3:1 5:3 6:1 5 | 7b:3 6:1 5:1 3:1 5 | 4:1 2:1 7b, 2:1 4:3 | 3:1 5:1 7b:1 6:1 5 3 | 1:8"),
    juventude: t(126, 65, 'polca', '1 2m 5 1 1', "3 5:1 3:1 1 5, | 2 4:1 2:1 6, 4 | 7, 2:1 4:1 5 4 | 3:1 2:1 1 5:4 | 1:8"),
    criciuma: t(132, 62, 'marchinha', '1 4 2m 5 1', "1:1 3:1 5:3 3:1 1 | 4:1 6:1 1':3 6:1 4 | 2:1 4:1 6:3 4:1 2 | 7:1 6:1 5 4 2 | 1:8"),
    atleticogo: t(128, 57, 'moda', '6m 2m 3 6m 6m', "3:1 3:1 6 1' 6 | 2':3 1':1 6 4 | 3:1 5#:1 7 5# 3 | 6:1 7:1 1' 3' 7 | 6:8"),
    ceara: t(126, 62, 'baiao', '1 7b 4 1 1', "5:1 5:1 3 5:1 7b:3 | 4:3 2:1 7b,:1 2:1 4 | 6:1 6:1 4 1':1 6:3 | 5:1 3:1 1 3:1 2:1 3 | 1:8"),
  };

  /* ---------- leitura da partitura ---------- */
  const ESC = [0, 2, 4, 5, 7, 9, 11];
  const grau = s => { const q = /^([1-7])([#b]?)([']*)(,*)$/.exec(s); if (!q) throw Error('nota inválida: ' + s); return ESC[q[1] - 1] + (q[2] === '#' ? 1 : q[2] === 'b' ? -1 : 0) + 12 * (q[3].length - q[4].length); };
  const acorde = s => { const q = /^([1-7])(b?)(m?)(7?)$/.exec(s); if (!q) throw Error('acorde inválido: ' + s); const f = ESC[q[1] - 1] - (q[2] ? 1 : 0), a = [0, q[3] ? 3 : 4, 7]; if (q[4]) a.push(10); return { f, n: a.map(x => f + x) }; };
  const lido = {};
  SO.lerHino = id => {
    if (lido[id]) return lido[id]; const h = H[id], comp = h.r === 'valsa' ? 6 : 8, ini = h.ini || 0, mel = []; let p = 0;
    for (const x of h.m.split(/[\s|]+/).filter(Boolean)) { const [a, d] = x.split(':'), n = d ? +d : 2; if (a !== '-') mel.push([p, h.tom + grau(a), n]); p += n; }
    const ac = h.c.split(' ').map(x => x.split('/').map(acorde)); return lido[id] = { h, comp, ini, mel, ac, fim: p, seg: 30 / h.bpm };
  };

  /* ---------- ritmos: posições em meios tempos dentro do compasso ----------
     b = baixo [pos, 0 fundamental | 1 quinta], h = acorde, B = bumbo, C = caixa, P = prato/chocalho */
  const R = {
    marcha: { b: [[0, 0], [4, 1]], h: [2, 6], B: [0, 4], C: [2, 5, 6, 7], P: [] },
    marchinha: { b: [[0, 0], [2, 1], [4, 0], [6, 1]], h: [1, 3, 5, 7], B: [0, 4], C: [2, 3, 6, 7], P: [0, 2, 4, 6] },
    samba: { b: [[0, 0], [3, 0], [4, 1], [7, 1]], h: [0, 1.5, 3, 5, 6.5], B: [4, 7.5], C: [1, 3.5, 5, 7], P: [0, 1, 2, 3, 4, 5, 6, 7] },
    frevo: { b: [[0, 0], [2, 1], [4, 0], [6, 1]], h: [1, 3, 5, 7], B: [2, 6], C: [0, 1, 1.5, 2, 3, 4, 5, 5.5, 6, 7], P: [0, 4] },
    ijexa: { b: [[0, 0], [3, 1], [4, 0], [6, 1]], h: [1, 2, 5, 6.5], B: [0, 3, 4], C: [2, 6, 7], P: [0, 1, 2.5, 4, 5, 6.5] },
    baiao: { b: [[0, 0], [3, 1], [4, 0], [7, 1]], h: [2, 6], B: [0, 3, 4, 7], C: [2, 6], P: [0, 1, 2, 3, 4, 5, 6, 7] },
    vaneira: { b: [[0, 0], [3, 1], [4, 1], [6, 0]], h: [1, 2, 5, 6], B: [0, 4], C: [3, 6], P: [1, 3, 5, 7] },
    moda: { b: [[0, 0], [4, 1]], h: [1.5, 3, 4, 6, 7], B: [0, 4], C: [3, 6], P: [2, 6] },
    pasodoble: { b: [[0, 0], [2, 1], [4, 0], [6, 1]], h: [1, 2, 3, 5, 6, 7], B: [0, 4], C: [0, 1, 1.5, 2, 4, 6], P: [3, 7] },
    polca: { b: [[0, 0], [2, 1], [4, 0], [6, 1]], h: [1, 3, 5, 7], B: [0, 2, 4, 6], C: [1, 3, 5, 7], P: [] },
    valsa: { b: [[0, 0]], h: [2, 4], B: [0], C: [], P: [2, 4] },
    rock: { b: [[0, 0], [1, 0], [3, 0], [4, 0], [5, 0], [7, 1]], h: [0, 4], B: [0, 3, 4], C: [2, 6], P: [0, 1, 2, 3, 4, 5, 6, 7] },
    swing: { b: [[0, 0], [2, 1], [4, 0], [6, 1]], h: [2, 6], B: [0, 4], C: [2, 6], P: [0, 2, 3.3, 4, 6, 7.3] },
    hino: { b: [[0, 0], [2, 1], [4, 0], [6, 1]], h: [0, 4], B: [0, 4], C: [2, 6, 7], P: [0] }
  };
  const SANFONA = { vaneira: 1, baiao: 1, moda: 1, valsa: 1 };

  /* ---------- toca ---------- */
  const hz = n => 440 * Math.pow(2, (n - 69) / 12), chiado = new WeakMap(); let atual = null;
  function ruido(ac) { let b = chiado.get(ac); if (!b) { b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; chiado.set(ac, b); } return b; }
  function voz(ac, para, ondas, n, t0, d, v, corte, at = .02) { // um instrumento de sopro, sanfona ou baixo
    const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(corte * .5, t0); f.frequency.linearRampToValueAtTime(corte, t0 + .05); f.frequency.linearRampToValueAtTime(corte * .6, t0 + d); f.connect(g).connect(para);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + at); g.gain.linearRampToValueAtTime(v * .7, t0 + Math.max(at + .01, d * .75)); g.gain.linearRampToValueAtTime(.0001, t0 + d);
    for (const [tp, oit, det] of ondas) { const o = ac.createOscillator(); o.type = tp; o.frequency.value = hz(n + oit); o.detune.value = det; o.connect(f); o.start(t0); o.stop(t0 + d + .02); }
  }
  function bate(ac, para, t0, tp, v) {
    const g = ac.createGain(); g.connect(para); const d = tp === 'B' ? .2 : tp === 'C' ? .11 : .05; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + d);
    if (tp === 'B') { const o = ac.createOscillator(); o.frequency.setValueAtTime(130, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + .12); o.connect(g); o.start(t0); o.stop(t0 + d); return; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = ruido(ac); f.type = tp === 'C' ? 'bandpass' : 'highpass'; f.frequency.value = tp === 'C' ? 1900 : 7000; f.Q.value = .6; s.connect(f).connect(g); s.start(t0, Math.random()); s.stop(t0 + d);
  }
  function torcida(ac, para, t0, d) { // barulho da arquibancada
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido(ac); s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; s.connect(f).connect(g).connect(para);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.05, t0 + .5); g.gain.linearRampToValueAtTime(.018, t0 + 2); g.gain.setValueAtTime(.018, t0 + d - 1.6); g.gain.linearRampToValueAtTime(.05, t0 + d - .8); g.gain.linearRampToValueAtTime(.0001, t0 + d + .6); s.start(t0); s.stop(t0 + d + .7);
  }
  SO.pararHino = () => { if (!atual) return; const { ac, g } = atual; atual = null; const a = ac.currentTime; g.gain.cancelScheduledValues(a); g.gain.setValueAtTime(g.gain.value, a); g.gain.linearRampToValueAtTime(0, a + .25); setTimeout(() => g.disconnect(), 400); };
  /* ac = contexto de áudio, id = camisa. Camisa criada pelo jogador usa o tema do Mr. Otto. Devolve a duração em segundos. */
  SO.tocarHino = (ac, id) => {
    SO.pararHino(); if (!Object.hasOwn(H, id)) id = 'mrotto';
    const { h, comp, ini, mel, ac: cs, fim, seg } = SO.lerHino(id), r = R[h.r], t0 = ac.currentTime + .06, T = p => t0 + p * seg, g = ac.createGain(), k = ac.createDynamicsCompressor(); g.gain.value = .55; g.connect(k).connect(ac.destination); atual = { ac, g };
    const sanf = SANFONA[h.r], lead = sanf ? [['square', 0, -5], ['sawtooth', 0, 6], ['square', 12, 3]] : [['sawtooth', 0, -7], ['sawtooth', 0, 7], ['triangle', 0, 0]], ult = mel[mel.length - 1];
    for (const n of mel) { const d = n[2] * seg * (n === ult ? 1 : .93); voz(ac, g, lead, n[1], T(n[0]), d, sanf ? .085 : .11, sanf ? 2600 : 3200); voz(ac, g, [['triangle', 0, 0]], n[1] - 12, T(n[0]), d, .09, 1800); }
    cs.forEach((a, i) => {
      const c0 = ini + i * comp, no = p => a[Math.min(a.length - 1, Math.floor(p / comp * a.length))], final = i === cs.length - 1;
      if (final) { const x = a[0]; voz(ac, g, [['triangle', 0, 0], ['sawtooth', 0, 4]], h.tom + x.f - 24, T(c0), 6 * seg, .2, 700); for (const n of x.n) voz(ac, g, [['sawtooth', 0, 5]], h.tom + n - (n > 7 ? 12 : 0), T(c0), 6 * seg, .035, 2000); bate(ac, g, T(c0), 'B', .5); bate(ac, g, T(c0), 'C', .25); return; }
      for (const [p, q] of r.b) { const f = no(p).f + (q ? 7 : 0); voz(ac, g, [['triangle', 0, 0], ['sawtooth', 0, 4]], h.tom + (f > 9 ? f - 12 : f) - 24, T(c0 + p), 1.5 * seg, .2, 700, .01); }
      for (const p of r.h) for (const n of no(p).n) voz(ac, g, sanf ? [['square', 0, 4]] : [['sawtooth', 0, 5]], h.tom + n - (n > 7 ? 12 : 0), T(c0 + p), (h.r === 'hino' ? 3.6 : .8) * seg, .028, 2200, .01);
      for (const p of r.B) bate(ac, g, T(c0 + p), 'B', .45); for (const p of r.C) bate(ac, g, T(c0 + p), 'C', p % 2 ? .09 : .17); for (const p of r.P) bate(ac, g, T(c0 + p), 'P', .05);
    });
    torcida(ac, g, t0, fim * seg); return fim * seg;
  };
})();

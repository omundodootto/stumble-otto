/* JOGO: laço principal, controles, partida, recompensas e som. */
(function () {
  const T = THREE, $ = q => document.querySelector(q), S = SO.S, tela = $('#tela');
  const R = new T.WebGLRenderer({ canvas: tela, antialias: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setScissorTest(true); R.toneMapping = T.NoToneMapping;
  const fila = []; let L = innerWidth, A = innerHeight; SO.estado = 'lobby'; SO.agora = 0;
  /* celular que não está dando conta: baixa a nitidez e, por último, tira as sombras, para o jogo continuar fluido */
  let peso = 0, qs = 0, qn = 0; const aliviar = dt => { if (dt > .09 || document.hidden) return; qs += dt; if (++qn < 90) return; const m = qs / qn; qs = qn = 0; if (m > 1 / 42 && peso < 3) { peso++; tam(); } if (peso === 3) P.cena.sol.castShadow = false; };
  const tam = () => { L = innerWidth; A = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, P && P.cena.cheio ? 1.5 : 2, [2, 1.5, 1.2, 1.2][peso])); R.setSize(L, A, false); if (P) arrumarMeias(); };

  /* ---------- som ---------- */
  let ac; const nota = (f, d, tp = 'square', v = .06, f2, at = 0) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = tp; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
  const SONS = { tique: () => nota(950, .03, 'triangle', .06), toque: () => nota(520, .06, 'triangle', .08), pulo: () => nota(330, .14, 'triangle', .12, 660), dash: () => nota(700, .2, 'sawtooth', .05, 180), mola: () => nota(200, .3, 'sine', .16, 900), elim: () => nota(420, .5, 'sawtooth', .07, 60), batida: () => nota(140, .18, 'square', .08, 60), quebra: () => nota(240, .16, 'square', .07, 70), conta: () => nota(440, .12, 'square', .06), ja: () => nota(880, .35, 'square', .07), achatou: () => nota(190, .35, 'square', .1, 45), abraco: () => [392, 523, 659].forEach((f, i) => nota(f, .3, 'sine', .12, 0, i * .07)), moeda: () => [880, 1320].forEach((f, i) => nota(f, .15, 'triangle', .1, 0, i * .09)), vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, .22, 'square', .06, 0, i * .13)), raio: () => nota(1400, .25, 'sawtooth', .06, 90) };
  SO.som = n => { if (!S().som || !SONS[n]) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SONS[n](); } catch (e) { } };

  // hino do time do vencedor (hinos.js). O iPhone só libera som depois de um toque: o áudio já foi aberto no toque em Jogar.
  SO.hino = id => { if (!S().som || !ac || !SO.temHino(id)) return; try { if (ac.state !== 'running') ac.resume(); SO.tocarHino(ac, id); } catch (e) { } };
  addEventListener('pointerup', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); }); // volta do bloqueio de tela ou de uma ligação

  /* ---------- lobby 3D ---------- */
  const lob = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 200), cores = ['#ff7a1a', '#ffb000', '#1478ff', '#ff4f7b', '#14c5a2']; lob.background = SO.ceu('#0f6dff', '#ffb27a');
  const sl = SO.luzes(lob); sl.castShadow = true; sl.shadow.mapSize.set(1024, 1024); Object.assign(sl.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  const pod = new T.Mesh(new T.CylinderGeometry(1.5, 1.7, .5, 40), new T.MeshStandardMaterial({ color: '#ffffff', roughness: .5 })); pod.position.y = -.25; pod.receiveShadow = true; const aro = new T.Mesh(new T.CylinderGeometry(1.9, 2.1, .35, 40), new T.MeshStandardMaterial({ color: '#ff7a1a', roughness: .5 })); aro.position.y = -.6; lob.add(pod, aro);
  const flut = []; for (let i = 0; i < 16; i++) { const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: cores[i % 5], roughness: .5 })); const l = i % 2 ? 1 : -1; b.position.set(l * (2.4 + (i * 1.7) % 6), -2 + (i * 2.3) % 7.5, -3 - (i * 1.9) % 7); b.rotation.set(i, i * 2, 0); b.scale.setScalar(.6 + (i % 3) * .35); b.y0 = b.position.y; flut.push(b); lob.add(b); }
  const heroi = new SO.Boneco(SO.skinDe(S().eq.skin)); heroi.demo = true; lob.add(heroi);
  SO.vestirLobby = () => heroi.vestir(SO.skinDe(S().eq.skin));
  let giro = 0; tela.addEventListener('pointermove', e => { if (SO.estado === 'lobby' && e.buttons) giro += e.movementX * .012; });
  /* vitória */
  const vit = new T.Scene(); vit.background = SO.ceu('#1478ff', '#ff7a1a'); SO.luzes(vit); let bv = [], bv0 = 0, bvCol = 1, bvLin = 1;

  /* ---------- partida ---------- */
  let P = null;
  const fixo = c => c.modo === 'ranqueado' || c.modo === 'evento'; // modos com habilidades liberadas iguais para todos, um botão para cada, e prêmio que só vale com conexão
  // cada Block Dash tem a mesma chance, e o Time contra Time é mais uma opção do sorteio (em um dos Block Dash)
  SO.sortearRanq = () => { const l = SO.ranqMapas(), um = () => l[Math.random() * l.length | 0]; return Math.random() * (l.length + 1) < 1 ? Object.assign({}, um(), { emTimes: true }) : um(); };
  SO.sortearEvento = () => { const l = SO.eventoMapas(); let m; do m = l[Math.random() * l.length | 0]; while (l.length > 1 && m === SO.ultEvento); return SO.ultEvento = m; }; // nunca o mesmo duas vezes seguidas
  SO.botsSorteio = () => { const b = S().bloq; return [...new Set(SO.NOMES_BOTS)].filter(x => !b.includes(x) && x !== SO.meuNome()).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => [x[1], SO.poBot(x[1])]); };
  /* bots do Ranqueado: nomes com patente perto do nível pedido, [nome, pontos] */
  SO.botsPerto = (nv, l = SO.NOMES_BOTS) => { const b = S().bloq; return [...new Set(l)].filter(x => !b.includes(x) && x !== SO.meuNome()).map(x => { const po = SO.poBot(x); return [Math.abs(SO.nivelPatente(po) - nv) + Math.random() * 1.6, x, po]; }).sort((a, b) => a[0] - b[0]).map(x => [x[1], x[2]]); };
  /* time do coração de cada jogador do computador: sai do nome, então é sempre o mesmo */
  const torcidas = SO.SKINS.filter(x => x.r !== 'inicial');
  SO.timeBot = n => torcidas[SO.semente('time ' + n)() * torcidas.length | 0].id;
  SO.adversario = (ids, meu) => { const l = ids.filter(x => x && x !== meu); return l.length ? l[Math.random() * l.length | 0] : SO.adversario(torcidas.map(x => x.id), meu); }; // um desses, diferente do meu
  /* Zerar Block Dash: recorde de cada mapa em S.zerar = { id: { t: segundos, v: vezes que zerou } } */
  SO.recordeZerar = id => (S().zerar || {})[id] || { t: 0, v: 0 };
  SO.relogio = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function anotarZerar(t, zerou) { const s = S(), id = P.cfg.mapa.id, r = SO.recordeZerar(id), novo = t > r.t; s.zerar = Object.assign({}, s.zerar, { [id]: { t: Math.max(t, r.t), v: r.v + (zerou ? 1 : 0) } }); if (zerou) s.gemas += SO.ZERAR.gemas; SO.gravar(); return novo; }
  SO.iniciar = cfg => {
    SO.fecharPainel(); SO.testando = null; const habs = fixo(cfg) || !cfg.emotes.length ? null : Object.fromEntries(SO.minhasHabs().map(h => [h.id, SO.habOk(h)]).filter(x => x[1]));
    if (habs) cfg = Object.assign({}, cfg, { emotes: [...new Set(Object.keys(habs).concat(cfg.emotes))] }); // onde tudo é liberado, as habilidades que a pessoa criou entram na lista dela
    const s = S(), mapa = cfg.mapa, n = cfg.n || (mapa.tipo === 'bloco' ? 8 : 10), J = [], hum = [], on = cfg.online;
    if (on) cfg.gente.forEach((g, i) => { const p = new SO.Jogador({ nome: g.nome, bot: false, skin: g.skinD.id, anim: g.animD.id, skinD: g.skinD, animD: g.animD, po: g.po, cor: i === cfg.eu ? '#ffe14d' : '#5dff9a', remoto: i !== cfg.eu, nv: i === cfg.eu ? SO.meusNiveis() : null }); J.push(p); if (i === cfg.eu) hum.push(p); });
    else { const eu = new SO.Jogador({ nome: SO.meuNome(), po: s.po, bot: false, skin: cfg.skin, anim: cfg.anim, cor: '#ffe14d', nv: SO.meusNiveis() }); J.push(eu); hum.push(eu); }
    if (cfg.dois) { const d = new SO.Jogador({ nome: 'Jogador 2', bot: false, skin: cfg.skin2, anim: cfg.anim, cor: '#5dff9a', nv: SO.meusNiveis() }); J.push(d); hum.push(d); }
    const emb = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const sm = on ? SO.semente(cfg.semente + 'bots') : Math.random, am = on ? [] : emb(s.amigos), nomes = on ? SO.NOMES_BOTS.map(x => [sm(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : am.slice(0, 3).concat(emb(SO.NOMES_BOTS.filter(x => !s.bloq.includes(x) && !am.slice(0, 3).includes(x)))).filter(x => !s.bloq.includes(x) && x !== SO.meuNome());
    const rank = cfg.modo === 'ranqueado', nv = on ? cfg.nivel : SO.nivelPatente(s.po), vagas = cfg.vagas ? cfg.vagas : rank ? SO.botsPerto(nv, nomes) : nomes.map(x => [x, SO.poBot(x)]); // no Ranqueado os bots são de patentes perto da sua
    for (let i = 0; J.length < n; i++) J.push(new SO.Jogador({ nome: vagas[i % vagas.length][0], po: vagas[i % vagas.length][1], skin: SO.SKINS[sm() * SO.SKINS.length | 0].id, anim: SO.ANIMS[sm() * SO.ANIMS.length | 0].id }));
    J.forEach(p => { if (p.bot) { const b = SO.nivelPatente(p.po); p.forca = rank ? SO.forcaRanq(Math.max(b, nv), s.temp || SO.temporada.numero()) : (cfg.modo === 'evento' ? SO.BOTS.evento : cfg.facil ? SO.BOTS.facil : SO.BOTS.normal) + (b - 1.5) * .04; } }); // joga no nível da patente que aparece
    if (cfg.times) { // camisa do time emprestada para a partida; os bots completam o lado que tiver menos gente
      J.forEach((p, i) => { if (!p.bot) p.time = on ? cfg.gente[i].time : 0; }); const meu = J[on ? cfg.eu : 0].time;
      J.forEach(p => { if (p.time == null) p.time = J.filter(q => q.time === 1).length < J.filter(q => q.time === 0).length ? 1 : 0; });
      if (!cfg.times[1]) cfg.times[1] = SO.adversario(J.filter(p => p.time === 1).map(p => SO.timeBot(p.nome)), cfg.times[0]); // Ranqueado sozinho: o time de um dos adversários
      J.forEach(p => { p.skin = cfg.times[p.time]; p.skinD = SO.skinDe(p.skin); if (!hum.includes(p)) p.cor = p.time === meu ? '#5dff9a' : '#ff9a9a'; });
    }
    hum.forEach(p => p.habs = habs);
    J.forEach(p => { p.skinD = p.skinD || SO.skinDe(p.skin); p.animD = p.animD || SO.animDe(p.anim); });
    const mundo = SO.criarMundo(Object.assign({}, mapa, { times: cfg.times, facil: cfg.facil, parelho: cfg.modo === 'ranqueado', ...(cfg.modo === 'ranqueado' ? SO.RANQ_ARENA : {}), semente: cfg.semente, vel: (mapa.vel || 1) * (cfg.vel || 1), tempo: cfg.tempo, ...(cfg.modo === 'zerar' ? { zerar: { fim: SO.ZERAR.fim, velMax: SO.ZERAR.velMax[mapa.id] || SO.ZERAR.velPadrao } } : {}), ...(cfg.modo === 'evento' ? { largura: SO.ARENA.larguraEvento } : {}), emotes: fixo(cfg) ? cfg.emotes : SO.EMOTES.map(e => e.id) }), J);
    const cena = new SO.Cena(mundo, mapa.tema), fx = []; // brilho acima do próprio jogador fica na seta
    P = { cfg, mundo, cena, hum, conta: 3.2, ac: 0, acabou: false, premio: '', fx, cams: hum.map(() => ({ cam: new T.PerspectiveCamera(52, 1, .1, 200), yaw: 0, pitch: .5 })), ctl: hum.map(() => ({ jx: 0, jz: 0, pulo: false, em: cfg.emotes[0] === undefined ? null : (cfg.emotes.includes(s.eq.emote) ? s.eq.emote : cfg.emotes[0]) })), ult: 0 };
    if (on) on.ligar(mundo); if (cfg.times && fixo(cfg)) SO.aviso(on && s.time && s.time !== cfg.times[hum[0].time] ? `Time contra Time! Desta vez vocês são ${timeNome(hum[0].time)}` : `Time contra Time! Você é ${timeNome(hum[0].time)}`, 'bom');
    SO.estado = 'jogo'; SO.P = P; SO.mostrarConvite(); $('#lobby').hidden = true; $('#partida').hidden = false; montarHud(); tam();
  };
  function montarHud() {
    const c = P.cfg; $('#partida').innerHTML = `<div class="hud"><button class="bt branco" data-a="sairPartida">Sair</button><div class="relogio"><span id="rel">5:00</span><small id="viv"></small></div>${c.online ? SO.voz.hud() : '<span style="width:62px"></span>'}</div>` +
      P.hum.map((p, i) => `<div class="meia ${P.hum.length > 1 ? 'dois' : ''} ${fixo(c) && c.emotes.length > 2 ? 'quatro' : ''}" data-j="${i}"><div class="cam"></div><div class="joy"><div class="base"><i></i></div></div><button class="bt laranja pular">Pular</button>${fixo(c) ? c.emotes.slice(0, 4).map((e, k) => `<button class="bt emo em${k + 1}" data-u="${e}" aria-label="${SO.esc(SO.emoteDe(e).nome)}">${SO.mini('e:' + e)}<i>${SO.emoteDe(e).nome.split(' ')[0]}</i></button>`).join('') : P.ctl[i].em ? `<button class="bt emo" aria-label="Usar emote">${SO.mini('e:' + P.ctl[i].em)}</button>` : ''}${!fixo(c) && c.emotes.length > 1 ? `<button class="bt maisemo">Emotes</button><div class="lista" hidden>${c.emotes.map(e => `<button data-e="${e}" aria-label="${SO.esc(SO.emoteDe(e).nome)}">${SO.mini('e:' + e)}</button>`).join('')}</div>` : ''}</div>`).join('') + (P.hum.length > 1 ? '<div class="risco"></div>' : '') + '<div class="conte" id="conte"></div>';
    document.querySelectorAll('.meia').forEach((m, i) => controles(m, i));
  }
  function arrumarMeias() {
    const d = P.hum.length > 1, lado = L > A; P.vistas = d ? (lado ? [[0, 0, L / 2, A], [L / 2, 0, L / 2, A]] : [[0, 0, L, A / 2], [0, A / 2, L, A / 2]]) : [[0, 0, L, A]];
    document.querySelectorAll('.meia').forEach((m, i) => { const [x, y, w, h] = P.vistas[i]; Object.assign(m.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); });
    const r = $('.risco'); if (r) Object.assign(r.style, lado ? { left: L / 2 - 2 + 'px', top: 0, width: '4px', height: '100%' } : { top: A / 2 - 2 + 'px', left: 0, height: '4px', width: '100%' });
  }
  function controles(m, i) {
    const c = P.ctl[i], o = P.cams[i], j = m.querySelector('.joy'), b = m.querySelector('.base'), k = b.firstChild; let id = null, ox = 0, oy = 0;
    const solta = e => { if (e.pointerId !== id) return; id = null; c.jx = c.jz = 0; k.style.transform = ''; b.style.left = b.style.top = b.style.bottom = ''; };
    j.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; j.setPointerCapture(id); const r = j.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; b.style.left = ox - r.left - 58 + 'px'; b.style.top = oy - r.top - 58 + 'px'; b.style.bottom = 'auto'; });
    j.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const d = Math.hypot(x, y), q = 46; if (d > q) { x *= q / d; y *= q / d; } k.style.transform = `translate(${x}px,${y}px)`; c.jx = d > 7 ? x / q : 0; c.jz = d > 7 ? y / q : 0; });
    j.addEventListener('pointerup', solta); j.addEventListener('pointercancel', solta);
    const cm = m.querySelector('.cam'); let cid = null, lx, ly; cm.addEventListener('pointerdown', e => { e.preventDefault(); cid = e.pointerId; cm.setPointerCapture(cid); lx = e.clientX; ly = e.clientY; }); cm.addEventListener('pointermove', e => { if (e.pointerId !== cid) return; o.yaw -= (e.clientX - lx) * .008; o.pitch = SO.lim(o.pitch + (e.clientY - ly) * .006, .12, 1.25); lx = e.clientX; ly = e.clientY; }); const f = e => { if (e.pointerId === cid) cid = null; }; cm.addEventListener('pointerup', f); cm.addEventListener('pointercancel', f);
    m.querySelector('.pular').addEventListener('pointerdown', e => { e.preventDefault(); c.pulo = true; });
    const em = m.querySelector('.emo'), ls = m.querySelector('.lista'); m.querySelectorAll('.emo').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); usar(i, b.dataset.u); }));
    const mm = m.querySelector('.maisemo'); if (mm) { mm.addEventListener('pointerdown', e => { e.preventDefault(); ls.hidden = !ls.hidden; }); let y0 = 0; ls.addEventListener('pointerdown', e => { e.preventDefault(); y0 = e.clientY; }); ls.addEventListener('pointerup', e => { const q = e.target.closest('[data-e]'); if (!q || Math.abs(e.clientY - y0) > 10) return; /* arrastar só rola a lista */ c.em = q.dataset.e; em.innerHTML = SO.mini('e:' + c.em); ls.hidden = true; usar(i); }); }
  }
  const usar = (i, id = P.ctl[i].em) => { if (!id || P.conta > 0) return; const p = P.hum[i], m = P.mundo; if (!m.emote(p, id) && id === 'mochila' && p.vivo && !(p.cd > 0 || p.cdm > 0 || p.stun > 0 || p.achatado > 0)) SO.aviso('Vire para alguém mais perto para soltar a mochila'); };
  const tec = {}; const PULO = ['Space', 'Enter'], EM = ['KeyE', 'ShiftRight'];
  addEventListener('keydown', e => { if (!P || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (/Arrow|Space|Enter/.test(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = 1; const dois = P.hum.length > 1; PULO.forEach((k, i) => { if (e.code === k && (dois || i === 0)) P.ctl[dois ? i : 0].pulo = true; }); if (fixo(P.cfg)) { const k = ['KeyE', 'KeyQ', 'KeyR', 'KeyF'].indexOf(e.code); if (P.cfg.emotes[k]) usar(0, P.cfg.emotes[k]); } else EM.forEach((k, i) => { if (e.code === k) usar(dois ? i : 0); }); if (e.code === 'ShiftLeft' && !dois) usar(0); });
  addEventListener('keyup', e => { tec[e.code] = 0; }); addEventListener('blur', () => { for (const k in tec) tec[k] = 0; });
  document.addEventListener('contextmenu', e => { if (e.target.closest('#partida,#tela')) e.preventDefault(); }); document.addEventListener('gesturestart', e => e.preventDefault());

  function entradas() {
    const dois = P.hum.length > 1; P.hum.forEach((p, i) => {
      const c = P.ctl[i]; let x = c.jx, z = c.jz; if (i === 0) { x += (tec.KeyD || 0) - (tec.KeyA || 0); z += (tec.KeyS || 0) - (tec.KeyW || 0); } if (i === 1 || !dois) { x += (tec.ArrowRight || 0) - (tec.ArrowLeft || 0); z += (tec.ArrowDown || 0) - (tec.ArrowUp || 0); }
      const a = P.cams[i].yaw; p.ent.x = x * Math.cos(a) + z * Math.sin(a); p.ent.z = -x * Math.sin(a) + z * Math.cos(a); p.ent.pulo = c.pulo; c.pulo = false;
    });
  }
  const fmt = t => { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  /* Ranqueado: os jogadores do computador também levam os pontos do lugar em que ficaram. Quem ainda estava de pé quando a partida acabou para você tem o lugar sorteado pela força */
  function pontosBots(venceu) {
    const m = P.mundo, J = m.jog, eu = P.hum[0];
    if (P.cfg.times) return m.ganhou == null ? [] : J.filter(p => p.bot).map(p => [p.nome, SO.PO_TIMES[p.time === m.ganhou ? 0 : 1]]);
    const pe = J.filter(p => p.vivo).map(p => [p === eu && venceu ? 99 : (p.forca || .6) + Math.random() * .6, p]).sort((a, b) => b[0] - a[0]).map(x => x[1]), lugar = p => p.vivo ? pe.indexOf(p) + 1 : 1 + J.filter(q => q.vivo || q.tm > p.tm).length;
    const l = J.filter(p => p.bot).map(p => [p.nome, SO.PO[Math.min(3, lugar(p) - 1)], lugar(p)]), c = l.find(x => x[2] === 1); if (c && !P.cfg.online) P.botVenceu = c; return l;
  }
  function premiar(pos, venceu) { // recompensas
    const s = S(), m = P.cfg.modo, on = P.cfg.online; let t = ''; if (P.pago) return P.premio; P.pago = true; SO.passe.conferir(); // uma vez por partida; se o passe virou durante ela, as Estrelas já são do novo
    if (on && fixo(P.cfg) && !on.vale()) return P.premio = 'Sua conexão caiu, então esta partida não valeu prêmio.';
    if (m === 'ranqueado') { SO.temporada.conferir(); const tt = P.cfg.times, v = tt ? SO.PO_TIMES[venceu ? 0 : 1] : SO.PO[Math.min(3, pos - 1)], a = SO.patente(s.po)[0]; s.po += v; s.part = (s.part || 0) + 1; if (!on || on.dono() === on.i) SO.ranking.botsGanham(pontosBots(venceu)); /* com amigos, só um celular conta, para não somar em dobro */ t = `+${v} PO`; const e = tt ? SO.RANQ_ESTRELAS_TIMES[venceu ? 0 : 1] : SO.RANQ_ESTRELAS[Math.min(SO.RANQ_ESTRELAS.length, pos) - 1]; s.estrelas += e; t += ` e +${e} Estrelas`; const b = SO.patente(s.po)[0]; if (a !== b) t += `. Você subiu para ${b}!`; }
    else if (m === 'evento') { const v = SO.ESTRELAS[pos - 1] || 0; s.estrelas += v; if (pos === 1) s.coroas++; t = v ? `+${v} Estrelas${pos === 1 ? ' e +1 Coroa Campeão' : ''}` : 'O Top 10 ganha Estrelas'; }
    else if (venceu) { s.trofeus++;  t = '+1 Troféu Normal'; }
    SO.gravar(); if (m === 'ranqueado') SO.ranking.mandar(); P.premio = t; return t;
  }
  function terminarZerar(p) {
    P.acabou = true; const zerou = p.vivo, t = zerou ? SO.ZERAR.fim : p.tm, antes = SO.recordeZerar(P.cfg.mapa.id).t, novo = anotarZerar(t, zerou);
    if (zerou) { P.premio = `Você zerou o ${SO.nomeDe(P.cfg.mapa)}! +${SO.gemasTxt(SO.ZERAR.gemas)}`; SO.som('vitoria'); P.espera = 1.1; P.venc = p; return; }
    painelFim(novo ? 'Novo recorde!' : 'Você caiu!', `Você aguentou <b>${SO.relogio(t)}</b>. ${novo ? (antes ? `Seu recorde era ${SO.relogio(antes)}.` : 'Esse é o seu primeiro recorde neste mapa.') : `Seu recorde é ${SO.relogio(antes)}.`} Faltou ${SO.relogio(Math.ceil(SO.ZERAR.fim - t))} para zerar.`);
  }
  function terminar(p) { // p = humano que decidiu o resultado
    if (P.cfg.modo === 'zerar') return terminarZerar(p);
    P.acabou = true; const nula = P.cfg.online && fixo(P.cfg) && !P.cfg.online.vale(), venceu = p.pos === 1 && !nula; premiar(p.pos, venceu);
    if (venceu) { SO.som('vitoria'); P.espera = 1.1; P.venc = p; return; }
    painelFim(`${nula ? 'Partida sem prêmio' : P.hum.length > 1 ? 'Os bots venceram' : `Você ficou em ${p.pos}º`}`, `${!nula && P.cfg.online && P.cfg.online.campeao() ? `${SO.esc(P.cfg.online.campeao())} venceu! ` : ''}${P.botVenceu ? `${SO.esc(P.botVenceu[0])} venceu e ganhou +${P.botVenceu[1]} PO. ` : ''}${P.mundo.cfg.ondas ? `Você chegou até a onda ${1 + Math.floor((p.tm || P.mundo.t) / P.mundo.cfg.ondas.dura)}. ` : ''}${P.premio || (P.mundo.corrida ? 'Chegue em 1º para ganhar o troféu.' : 'Fique por último para ganhar o troféu.')}`);
  }
  function painelFim(tit, txt) {
    const d = document.createElement('div'); d.className = 'fim'; d.innerHTML = `<h2>${tit}</h2><p>${txt}</p><div>${P.cfg.online ? '<button class="bt laranja" data-a="sairPartida">Voltar para a sala</button>' : '<button class="bt branco" data-a="sairPartida">Sair</button><button class="bt laranja" data-a="denovo">Jogar de novo</button>'}</div>`; $('#partida').append(d); document.querySelectorAll('.meia').forEach(m => m.hidden = true); P.premio = '';
  }
  const timeNome = t => SO.nomeDe(SO.skinDe(P.cfg.times[t]));
  function fimTimes() { // Time contra Time: o resultado é do time, mesmo para quem já tinha caído
    const m = P.mundo, eu = P.hum[0].time; if (!m.fim) return;
    if (P.cfg.online) { P.tFim = P.tFim || SO.agora; if (SO.agora - P.tFim < 1.5) return; } // espera as últimas notícias dos outros celulares
    const g = m.ganhou = m.vencedor(), nula = P.cfg.online && fixo(P.cfg) && !P.cfg.online.vale(), venceu = g === eu && !nula; P.acabou = true; premiar(0, venceu);
    if (venceu) { SO.som('vitoria'); P.espera = 1.1; P.venc = P.hum[0]; return; }
    painelFim(nula ? 'Partida sem prêmio' : g < 0 ? 'Empate!' : `${SO.esc(timeNome(g))} venceu`, (g < 0 ? 'Os dois times saíram juntos.' : m.corrida ? `O primeiro a chegar foi do ${SO.esc(timeNome(g))}.` : `O último de pé foi do ${SO.esc(timeNome(g))}.`) + (P.premio ? ' ' + P.premio : ''));
  }
  function verResultado() {
    if (P.acabou) return; const m = P.mundo, h = P.hum; if (P.cfg.times) return fimTimes();
    if (P.cfg.online) { // espera 1,2 s a notícia dos outros celulares chegar antes de dizer quem ganhou
      if (!h[0].tm && !m.fim) return; P.tFim = P.tFim || SO.agora; const esp = SO.agora - P.tFim; if (esp < 1.2 || (esp < 4 && !P.cfg.online.noticias())) return;
      h[0].pos = P.cfg.online.lugar(); return terminar(h[0]);
    }
    const g = h.find(p => p.pos === 1); if (g) return terminar(g);
    if (h.every(p => p.pos)) terminar(h.slice().sort((a, b) => a.pos - b.pos)[0]);
  }
  function largar() { if (P) { if (P.cfg.online) P.cfg.online.fechar(); P.cena.destruir(); P = SO.P = null; } $('#partida').hidden = true; $('#partida').innerHTML = ''; }
  function sairAntes() {
    if (P && !P.acabou && P.cfg.modo === 'zerar') { const t = P.mundo.t; P.acabou = true; if (t > 0) SO.aviso(anotarZerar(t) ? `Novo recorde: ${SO.relogio(t)}!` : `Você parou em ${SO.relogio(t)}`, 'bom'); return; }
    // no Ranqueado e nos Eventos com amigos: quem já tinha caído leva o prêmio do seu lugar; quem sai vivo não ganha nada
    if (!P || P.acabou || !fixo(P.cfg) || !(P.cfg.online || P.cfg.times)) return; const h = P.hum[0]; P.acabou = true; // nos times, quem cai e sai sem esperar o resultado leva os pontos de quem perde
    if (h.tm && !h.fora && P.mundo.t > 0) SO.aviso(premiar(P.cfg.times ? 2 : P.cfg.online.lugar(), false), 'bom'); else SO.aviso(`Você saiu antes do fim e não ganhou ${P.cfg.modo === 'evento' ? 'Estrelas' : 'PO'}`);
  }
  Object.assign(SO.ACOES, {
    sairPartida() { sairAntes(); largar(); SO.estado = 'lobby'; $('#lobby').hidden = false; SO.vestirLobby(); SO.lobby(); tam(); SO.mostrarConvite(); if (SO.rede.sala) SO.ACOES.sala(); },
    denovo() { const c = P.cfg; largar(); if (c.modo === 'ranqueado') return SO.ACOES.jogarRanq(); if (c.modo === 'evento') return SO.ACOES.jogarEvento(); // sorteia outro mapa
       SO.iniciar(c); },
    sairVitoria() { SO.pararHino(); const t = P && P.premio; $('#vitoria').hidden = true; SO.ACOES.sairPartida(); if (t) SO.aviso(t, 'bom'); }
  });
  function festejar() { SO.estado = 'vitoria'; if (P.cfg.online) P.cfg.online.fechar(); const p = P.venc, T2 = P.cfg.times; bv.forEach(b => vit.remove(b));
    const l = T2 ? [p].concat(P.mundo.jog.filter(q => q !== p && q.time === p.time)) : [p]; // nos times, a equipe toda comemora junta, no meio e com o mesmo destaque; quem é gente fica mais perto do centro
    const col = bvCol = Math.min(l.length, L / A < .8 ? 3 : 5), linhas = bvLin = Math.ceil(l.length / col);
    bv = l.map((q, i) => { const b = new SO.Boneco(q.skinD), r = Math.floor(i / col), n = Math.min(col, l.length - r * col), x = Array.from({ length: n }, (_, k) => k - (n - 1) / 2).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b)[i % col]; b.an = q.animD; b.position.set(x * 1.45, r * 1.5, -r * 1.6); vit.add(b); return b; });
    const h1 = $('#vitoria h1'); h1.textContent = P.cfg.modo === 'zerar' ? 'ZEROU!' : T2 ? `${timeNome(p.time)} venceu!` : 'GANHADOR'; h1.className = T2 ? 'time' : ''; $('#partida').hidden = true; $('#vitoria').hidden = false; bv0 = SO.agora; SO.hino(p.skin); }

  /* ---------- laço ---------- */
  function desenhar(c, k, x = 0, y = 0, w = L, h = A) { k.aspect = w / h; k.updateProjectionMatrix(); R.setViewport(x, A - y - h, w, h); R.setScissor(x, A - y - h, w, h); R.render(c, k); }
  function jogo(dt) {
    const m = P.mundo, on = P.cfg.online;
    if (on) {
      const r = on.relogio(), falta = r - m.t; if (P.conta > 0) P.conta = Math.max(0, -r) + dt;
      if (SO.rede.part === on) { if (falta > 7 && m.t > 0 && !P.acabou && !m.fim) { P.acabou = true; SO.ACOES.sairPartida(); return SO.aviso('Você ficou muito tempo fora e saiu da partida', 'ruim'); } on.quadro(); }
    }
    if (P.conta > 0) { const a = Math.ceil(P.conta - .2); P.conta -= dt; const b = Math.ceil(P.conta - .2), e = $('#conte'); if (e && e.dataset.n !== '' + b) { e.dataset.n = b; e.textContent = b > 0 ? b : 'Já!'; SO.som(b > 0 ? 'conta' : 'ja'); } if (P.conta <= 0) { if (e) e.remove(); P.ctl.forEach(c => c.pulo = false); } }
    else {
      P.ac = on ? SO.lim(on.relogio() - m.t, 0, .5) : Math.min(.1, P.ac + dt); entradas(); let pv = P.hum.map(p => p.ent.pulo);
      while (P.ac >= 1 / 60) { P.ac -= 1 / 60; m.passo(1 / 60); P.hum.forEach(p => p.ent.pulo = false); pv = null; }
      if (pv) P.hum.forEach((p, i) => { if (pv[i]) P.ctl[i].pulo = true; }); // quadro sem passo: guarda o toque
      for (const e of m.ev) { if (on && SO.rede.part === on) on.evento(e); P.cena.evento(e); const meu = P.hum.includes(e.p); if (meu || e.t === 'quebra') SO.som(e.t === 'emote' ? (e.id === 'raio' ? 'raio' : e.id === 'abraco' && e.q ? 'abraco' : 'dash') : e.t); } m.ev.length = 0;
      verResultado(); if (!P.acabou && m.fim && !on && !P.cfg.times) { const p = P.hum.find(p => p.pos) || P.hum[0]; terminar(p); }
      if (P.espera > 0 && (P.espera -= dt) <= 0) { P.cena.atualizar(0); return festejar(); }
    }
    P.cena.atualizar(dt); { const p = P.hum[0], em = fixo(P.cfg) ? P.cfg.emotes.find(e => e === 'raio' || e === 'mochila') : P.ctl[0].em; P.cena.mirar(P.hum.length < 2 && P.conta <= 0 && (em === 'raio' || em === 'mochila' || (p.habs && p.habs[em])) && p.vivo && !p.chegou && !(p.cd > 0 || p.stun > 0 || p.achatado > 0 || (em === 'mochila' && p.cdm > 0)) ? m.mirado(p, em) : null); }
    const rl = $('#rel'), v = $('#viv'), Z = m.cfg.zerar, tz = P.hum[0].tm || m.t, tt = Z ? (tz < SO.ZERAR.contagem ? SO.relogio(tz) : fmt(Z.fim - tz)) : m.cfg.ondas ? `Onda ${m.onda}` : fmt(m.tempo - m.t);
    if (m.cfg.ondas && P.conta <= 0 && P.onda !== m.onda && !P.acabou) { P.onda = m.onda; if (!Z || m.t < SO.ZERAR.contagem) letreiro(`Onda ${m.onda}`); if (P.onda > 1) SO.som('ja'); }
    if (Z) contagemZerar(m);
    if (rl.textContent !== tt) rl.textContent = tt; if (P.cfg.times && !P.hum[0].vivo && !P.assiste && !m.fim) { P.assiste = true; document.querySelectorAll('.meia').forEach(e => e.classList.add('assiste')); SO.aviso(`Você caiu! Agora torça pelo ${timeNome(P.hum[0].time)}`); }
    const eu = P.hum[0].time, vv = Z ? (r => (m.cfg.ondas ? `Onda ${m.onda} · ` : '') + (r ? `Recorde ${SO.relogio(r)}` : 'Sem recorde'))(SO.recordeZerar(P.cfg.mapa.id).t) : P.cfg.times ? [eu, 1 - eu].map((t, i) => m.corrida ? timeNome(t) : i ? `${m.dePe(t)} ${timeNome(t)}` : `${timeNome(t)} ${m.dePe(t)}`).join(' x ') : m.corrida ? `${m.nCheg} de ${m.jog.length} chegaram` : `${m.vivos} de ${m.jog.length} vivos`; if (v.textContent !== vv) v.textContent = vv;
    P.hum.forEach((p, i) => { const m = document.querySelectorAll('.meia')[i]; if (m) m.querySelectorAll('.emo').forEach(e => e.classList.toggle('espera', p.cd > 0 || p.achatado > 0 || (p.cdm > 0 && (e.dataset.u || P.ctl[i].em) === 'mochila'))); });
    P.vistas.forEach(([x, y, w, h], i) => { let p = P.hum[i]; const o = P.cams[i]; if (!p.vivo || (p.chegou && P.acabou)) { const ok = q => q.vivo && !q.chegou && !(q.volta > 0); p = m.jog.find(q => ok(q) && m.parceiros(p, q)) || m.jog.find(ok) || p; } /* assiste quem sobrou, gente primeiro */ o.cam.aspect = w / h; P.cena.camera(o.cam, p, o, dt); desenhar(P.cena.cena, o.cam, x, y, w, h); });
  }
  const letreiro = t => { const e = document.createElement('div'); e.className = 'conte onda'; e.textContent = t; $('#partida').append(e); setTimeout(() => e.remove(), 1600); };
  function contagemZerar(m) { // "Falta 1 minuto!" e os últimos 10 segundos em números grandes
    const Z = SO.ZERAR, f = Math.ceil(Z.fim - m.t); if (P.acabou || m.t < Z.contagem || f < 1 || f === P.falta) return;
    if (P.falta == null) { letreiro(f === 60 ? 'Falta 1 minuto!' : `Faltam ${f} segundos!`); SO.som('ja'); $('.relogio').classList.add('final'); }
    else if (f <= 10) { document.querySelectorAll('.conte.onda').forEach(e => e.remove()); letreiro(f); SO.som('conta'); }
    P.falta = f;
  }
  let ant = 0;
  function quadro(ms) {
    requestAnimationFrame(quadro); const dt = Math.min(.1, (ms - ant) / 1000 || 0); ant = ms; const t = SO.agora = ms / 1000;
    if (SO.estado === 'jogo' && P) { jogo(dt); if (P) aliviar(dt); }
    else if (SO.estado === 'vitoria') { const k = t - bv0, rt = L / A < .8; for (const b of bv) { const a = b.an; a.passos ? b.poseCriada(a.passos, k) : b.pose(a.id, k); } const alto = (bvLin - 1) * .75; cam.position.set(0, 1.35 + alto, Math.max((rt ? 8.2 : 6.4) + alto * 3, bv.length > 1 ? ((bvCol - 1) * 1.45 + 2.1) / .65 / (L / A) : 0)); cam.lookAt(0, 1.1 + alto, 0); desenhar(vit, cam); }
    else {
      const q = SO.testando, rt = L / A < .8, a = SO.animDe(q && !q.emote ? q.id : S().eq.anim); if (q) { heroi.nome = SO.meuNome(); if (q.emote) heroi.pose(q.id, Math.min(t % SO.cicloDe(q.id), SO.cicloDe(q.id) - .2)); else a.passos ? heroi.poseCriada(a.passos, t) : heroi.pose(a.id, t); } else heroi.pose('parado', t);
      heroi.rotation.y = giro; for (const b of flut) { b.position.y = b.y0 + Math.sin(t * .8 + b.id) * .25; b.rotation.y += dt * .25; }
      cam.position.set(0, 1.55, rt ? 14.5 : 7.4); cam.lookAt(0, rt ? .1 : .62, 0); desenhar(lob, cam);
    }
    SO.quadroUI(t);
  }
  addEventListener('resize', tam); addEventListener('orientationchange', () => setTimeout(tam, 250)); SO.lobby(); tam();
  const vai = () => { $('#carregando').remove(); requestAnimationFrame(quadro); if (window.SO_VERSAO && !S().nome) SO.ACOES.nome(); else if (window.SO_VERSAO && !S().time) SO.ACOES.meuTime(); SO.rede.ligar(); SO.boasVindas(); SO.entrarPeloLink(); }; let foi = 0; const uma = () => { if (!foi++) vai(); }; (document.fonts ? document.fonts.load('20px "Lilita One"') : Promise.resolve()).then(uma, uma); setTimeout(uma, 1500);
})();

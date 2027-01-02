/* BONECO 3D: corpo, pintura das skins e animações (danças, emotes, corrida). */
(function () {
  const T = THREE, V2 = (x, y) => new T.Vector2(x, y);
  const PELE = '#f2c197';
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
  // geometrias compartilhadas
  const perfil = [[0, .34], [.2, .345], [.34, .4], [.42, .52], [.46, .72], [.465, 1], [.46, 1.3], [.455, 1.5], [.42, 1.7], [.33, 1.86], [.2, 1.96], [0, 2]];
  const gCorpo = new T.LatheGeometry(new T.SplineCurve(perfil.map(p => V2(...p))).getPoints(26), 24, PI); // frente = centro da textura
  // v pela altura, para a pintura ficar no lugar certo
  { const p = gCorpo.attributes.position, u = gCorpo.attributes.uv; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - .34) / 1.66); }
  const esf = (r, sx = 1, sy = 1, sz = 1, x = 0, y = 0, z = 0, a = 14, b = 10) => new T.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
  const caps = (r, l, y) => new T.CapsuleGeometry(r, l, 4, 10).translate(0, y, 0);
  function junta(lista) { // junta geometrias pintando cada uma de uma cor
    const P = [], N = [], C = [], I = []; let o = 0;
    for (const [g, cor] of lista) { const c = new T.Color(cor), p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); C.push(c.r, c.g, c.b); } for (const k of g.index.array) I.push(k + o); o += p.count; }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); r.setAttribute('color', new T.Float32BufferAttribute(C, 3)); r.setIndex(I); return r;
  }
  const gRosto = junta([
    [esf(.125, .85, 1.15, .5, .15, 1.58, .4), '#ffffff'], [esf(.125, .85, 1.15, .5, -.15, 1.58, .4), '#ffffff'],
    [esf(.07, .9, 1.15, .5, .135, 1.57, .455), '#14161c'], [esf(.07, .9, 1.15, .5, -.135, 1.57, .455), '#14161c'],
    [esf(.022, 1, 1, .6, .165, 1.61, .487, 8, 6), '#ffffff'], [esf(.022, 1, 1, .6, -.105, 1.61, .487, 8, 6), '#ffffff'],
    [new T.TorusGeometry(.085, .02, 6, 12, PI).rotateZ(PI).translate(0, 1.4, .46), '#6b2018']]);
  const gCabelo = junta([[new T.SphereGeometry(.47, 20, 8, 0, PI * 2, 0, PI * .36).scale(1, .86, 1).rotateX(-.28).translate(0, 1.62, -.02), '#35241c'], [esf(.13, 1.5, .7, 1, .06, 1.97, .17), '#35241c'], [esf(.12, 1.2, .7, 1, -.13, 1.96, .14), '#35241c']]);
  const gBraco = caps(.115, .2, -.13), gAnte = caps(.105, .16, -.11), gMao = esf(.135, 1, 1, 1, 0, -.27, 0), gPerna = caps(.14, .14, -.12), gPe = esf(.16, 1, .68, 1.45, 0, -.3, .07), gDedo = caps(.042, .17, -.45);

  const cacheTex = {}, MAT = o => new T.MeshStandardMaterial(Object.assign({ roughness: .55, metalness: 0 }, o));
  const matRosto = MAT({ vertexColors: true, roughness: .3 }), matPele = MAT({ color: PELE });
  const cacheMat = {}; const cor = c => cacheMat[c] || (cacheMat[c] = MAT({ color: c }));

  function pintar(s, nome) {
    const c = document.createElement('canvas'), W = c.width = 512, A = c.height = 256, g = c.getContext('2d'), C = s.c;
    const ret = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    if (s.d === 'degrade') { const q = g.createLinearGradient(0, 20, 0, A - 20); q.addColorStop(0, C[0]); q.addColorStop(.42, C[0]); q.addColorStop(.6, C[1]); q.addColorStop(1, C[1]); ret(0, 0, W, A, q); if (nome) nomear(g, s, nome, W, 150); return c; }
    const y0 = 122, y1 = 206, h = y1 - y0; // camisa
    ret(0, 0, W, A, PELE); ret(0, y0, W, h, C[0]);
    if (s.d === 'v') { const n = C.length === 2 ? 16 : C.length === 3 ? 18 : 20, l = W / n; for (let i = 0; i < n; i++) ret(i * l - l / 2, y0, l + 1, h, C[i % C.length]); ret(W - l / 2, y0, l, h, C[0]); }
    if (s.d === 'h') { const n = C.length === 2 ? 5 : 6, l = h / n; for (let i = 0; i < n; i++) ret(0, y0 + i * l, W, l + 1, C[i % C.length]); }
    if (s.d === 'faixa') for (const m of [W / 2, 0, W]) { ret(m - 36, y0, 72, h, C[2] || C[1]); ret(m - 26, y0, 52, h, C[1]); }
    if (s.d === 'diagonal') { g.save(); g.beginPath(); g.rect(0, y0, W, h); g.clip(); g.strokeStyle = C[1]; g.lineWidth = 24; for (const [a, b] of [[W / 2 - 74, W / 2 + 74], [W + 74, W - 74], [74, -74]]) { g.beginPath(); g.moveTo(a, y0 - 8); g.lineTo(b, y1 + 8); g.stroke(); } g.restore(); }
    if (s.d === 'diagonal2') { g.save(); g.beginPath(); g.rect(0, y0, W, h); g.clip(); g.strokeStyle = C[1]; g.lineWidth = 24; for (const [a, b] of [[W / 2 + 74, W / 2 - 74], [W - 74, W + 74], [-74, 74]]) { g.beginPath(); g.moveTo(a, y0 - 8); g.lineTo(b, y1 + 8); g.stroke(); } g.restore(); }
    if (s.d === 'meio') { ret(0, y0, W, h, C[1]); ret(0, y0, W / 2, h, C[0]); }
    if (s.d === 'meiad') { g.fillStyle = C[1]; for (const m of [W / 2, 0, W]) { g.beginPath(); g.moveTo(m - 100, y0); g.lineTo(m + 74, y1); g.lineTo(m - 100, y1); g.fill(); } }
    if (s.d === 'cruz') for (const [e, k] of [[7, C[2] || C[1]], [0, C[1]]]) { for (const m of [W / 2, 0, W]) ret(m - 42 - e, y0, 28 + e * 2, h, k); ret(0, y0 + 30 - e / 2, W, 20 + e, k); }
    if (s.d === 'fade') { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(.25, C[0]); q.addColorStop(1, C[1]); ret(0, y0, W, h, q); }
    if (s.d === 'banda') ret(0, y0 + 26, W, 26, C[1]);
    if (s.d === 'xadrez') { const n = 24, l = W / n, q = h / 5; for (let i = 0; i <= n; i++) for (let j = 0; j < 5; j++) ret(i * l - l / 2, y0 + j * q, l + 1, q + 1, C[(i + j) % 2]); }
    if (s.d === 'golav') { g.save(); g.beginPath(); g.rect(0, y0, W, h); g.clip(); g.lineWidth = 12; C.slice(1).forEach((k, i) => { g.strokeStyle = k; for (const m of [W / 2, 0, W]) { const y = y0 + 32 + i * 11; g.beginPath(); g.moveTo(m - 128, y - 44); g.lineTo(m, y); g.lineTo(m + 128, y - 44); g.stroke(); } }); g.restore(); }
    if (s.d === 'peito') { ret(0, y0 + 24, W, 11, C[1]); ret(0, y0 + 35, W, 7, C[0]); ret(0, y0 + 42, W, 11, C[2] || C[1]); }
    ret(0, y0 - 5, W, 9, s.g); ret(0, y1, W, A - y1, s.s); ret(0, y1, W, 2, 'rgba(0,0,0,.18)');
    if (nome) { nomear(g, s, nome, W, y0 + h * .5); } else if (s.d !== 'degrade' && !s.semNumero) { // número nas costas (emenda da textura)
      const claro = new T.Color(C[0]), lum = claro.r * .4 + claro.g * .5 + claro.b * .1; g.font = '900 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = lum > .5 ? '#fff' : '#15161a'; g.fillStyle = lum > .5 ? '#15161a' : '#fff';
      for (const x of [0, W]) { g.strokeText('10', x, y0 + h * .58); g.fillText('10', x, y0 + h * .58); }
    }
    return c;
  }
  function nomear(g, s, nome, W, y) { // nome grande no peito e nas costas, no lugar do número
    const k = new T.Color(s.c[0]), claro = k.r * .4 + k.g * .5 + k.b * .1 > .4; let f = 60; const fonte = () => g.font = `400 ${f}px "Lilita One", Arial`; fonte(); while (f > 24 && g.measureText(nome).width > 200) { f -= 2; fonte(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = claro ? '#fff' : '#15161a'; g.fillStyle = claro ? '#15161a' : '#fff'; const l = Math.min(210, g.measureText(nome).width) + 26; for (const x of [0, W / 2, W]) { g.fillStyle = g.strokeStyle; g.beginPath(); g.roundRect(x - l / 2, y - 31, l, 62, 16); g.fill(); g.fillStyle = claro ? '#15161a' : '#fff'; g.strokeText(nome, x, y, 210); g.fillText(nome, x, y, 210); }
  }
  const comNome = new Map(); // camisas com nome: guarda só as últimas
  function texturaNome(s, nome) { const k = chave(s) + nome; let m = comNome.get(k); if (!m) { const t = new T.CanvasTexture(pintar(s, nome)); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; m = MAT({ map: t }); } comNome.delete(k); comNome.set(k, m); if (comNome.size > 16) { const [a, b] = comNome.entries().next().value; comNome.delete(a); b.map.dispose(); b.dispose(); } return m; }
  const chave = s => JSON.stringify([s.d, s.c, s.s, s.g, s.m]);
  function textura(s) { const k = chave(s); if (!cacheTex[k]) { const t = new T.CanvasTexture(pintar(s)); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; cacheTex[k] = MAT({ map: t }); } return cacheTex[k]; }

  /* as fotos dos menus usam cada camisa uma vez só: devolve a memória depois da foto, menos se a camisa já estava em uso */
  SO.fotoSemGuardar = (s, f) => { const k = chave(s), tinha = cacheTex[k]; f(); const m = cacheTex[k]; if (!tinha && m) { delete cacheTex[k]; m.map.dispose(); m.dispose(); } };

  class Boneco extends T.Group {
    constructor(skin) {
      super();
      const r = this.r = new T.Group(); this.add(r); this.partes = [];
      const m = (g, pai, x = 0, y = 0, z = 0) => { const a = new T.Mesh(g, matPele); a.castShadow = true; a.position.set(x, y, z); pai.add(a); return a; };
      this.corpo = m(gCorpo, r); this.rosto = m(gRosto, r); this.rosto.material = matRosto; this.rosto.castShadow = false; this.cabelo = m(gCabelo, r); this.cabelo.material = matRosto;
      const braco = l => { const o = new T.Group(); o.position.set(l * .46, 1.2, 0); r.add(o); const b = m(gBraco, o), a = new T.Group(); a.position.y = -.27; o.add(a); const q = m(gAnte, a), k = m(gMao, a), d = m(gDedo, a); d.visible = false; return { o, a, b, q, k, d }; };
      const perna = l => { const o = new T.Group(); o.position.set(l * .2, .46, 0); r.add(o); return { o, p: m(gPerna, o), f: m(gPe, o) }; };
      this.E = braco(1); this.D = braco(-1); this.PE = perna(1); this.PD = perna(-1);
      this.vestir(skin);
    }
    vestir(s) {
      if (!s) return; this.skin = s; this.corpo.material = textura(s); const o = s.d === 'degrade'; this.cabelo.visible = !o;
      for (const b of [this.E, this.D]) { b.b.material = cor(o ? s.c[0] : s.g); b.q.material = o ? cor(s.c[1]) : matPele; b.k.material = o ? cor(s.c[1]) : matPele; b.d.material = b.k.material; }
      for (const b of [this.PE, this.PD]) { b.p.material = cor(o ? s.c[1] : s.m); b.f.material = cor(o ? s.c[0] : '#23252d'); }
    }
    vestirNome(n) { n = n || null; if (this.comNome === n && this.skinN === this.skin) return; this.comNome = n; this.skinN = this.skin; this.corpo.material = n ? texturaNome(this.skin, n) : textura(this.skin); }
    achatar(k) { const r = this.r; r.scale.set(1 + .45 * k, 1 - .64 * k, 1 + .45 * k); }
    zerar() { const r = this.r; r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); r.scale.set(1, 1, 1); for (const b of [this.E, this.D]) { b.o.rotation.set(0, 0, 0); b.a.rotation.set(0, 0, 0); b.d.visible = false; } this.PE.o.rotation.set(0, 0, 0); this.PD.o.rotation.set(0, 0, 0); this.E.o.rotation.z = .35; this.D.o.rotation.z = -.35; }
    /* braços: f = para a frente, l = para o lado, c = cotovelo (frente), cl = cotovelo (para dentro) */
    bE(f, l, c = 0, cl = 0) { this.E.o.rotation.set(-f, 0, l); this.E.a.rotation.set(-c, 0, -cl); }
    bD(f, l, c = 0, cl = 0) { this.D.o.rotation.set(-f, 0, -l); this.D.a.rotation.set(-c, 0, cl); }
    pernas(a, b, la = 0, lb = 0) { this.PE.o.rotation.set(-a, 0, la); this.PD.o.rotation.set(-b, 0, -lb); }
    pose(n, t, v = 1) { this.zerar(); (POSES[n] || (this.extra && this.extra[n]) || POSES.parado)(this, t, v); if (SO.aderecos) SO.aderecos(this, n, t); }
    poseCriada(a, t) { this.zerar(); if (SO.aderecos) SO.aderecos(this, '', t); criada(this, a, t); }
  }
  const pulso = (t, v) => abs(sin(t * v)), suave = x => x * x * (3 - 2 * x), onda = (t, v) => { const q = sin(t * v); return Math.sign(q) * Math.pow(abs(q), .45); };
  const POSES = {
    parado(b, t) { b.r.scale.y = 1 + sin(t * 2.4) * .012; b.bE(0, .35 + sin(t * 2.4) * .05); b.bD(0, .35 + sin(t * 2.4) * .05); },
    correr(b, t, v) { const a = sin(t * 15) * v; b.bE(-a * .9, .25, .9 * v); b.bD(a * .9, .25, .9 * v); b.pernas(a, -a); b.r.rotation.x = .14 * v; b.r.position.y = abs(cos(t * 15)) * .07 * v; },
    ar(b, t) { b.bE(.3, 2.1 + sin(t * 20) * .15); b.bD(.3, 2.1 - sin(t * 20) * .15); b.pernas(.6, -.4); },
    dash(b) { b.r.rotation.x = 1.25; b.r.position.y = .55; b.r.position.z = -.5; b.bE(2.9, .3); b.bD(2.9, .3); b.pernas(-.25, -.1); },
    caido(b, t) { b.r.rotation.x = -1.4; b.r.position.y = .42; b.r.position.z = .5; b.bE(0, 1.6 + sin(t * 14) * .2); b.bD(0, 1.6 - sin(t * 14) * .2); b.pernas(.5 + sin(t * 14) * .3, .5 - sin(t * 14) * .3); },
    escorregar(b, t) { const a = sin(t * 13), c = cos(t * 9); b.r.rotation.set(-.3 + c * .22, 0, a * .24); b.r.position.y = .04; b.bE(1.2 * a, 1.5 + c * .4); b.bD(-1.2 * a, 1.5 - c * .4); b.pernas(.95 * a, -.95 * a, .2, .2); },
    tonto(b, t) { b.r.rotation.z = sin(t * 14) * .2; b.bE(.4, 1.1, .5); b.bD(.4, 1.1, .5); },
    preso(b, t) { b.r.scale.set(.93, 1.03, .93); b.r.rotation.z = sin(t * 9) * .08; b.bE(0, .05); b.bD(0, .05); },
    soco(b, t) { const q = t < .12 ? t / .12 : t < .7 ? 1 : Math.max(0, 1 - (t - .7) / .15); b.r.rotation.y = -.12 * q; b.bD(2 * q, .25, 0); b.bE(.7, .5, 1.6); b.r.position.z = .2 * q; },
    chute(b, t) { const q = t < .2 ? -.8 * t / .2 : 1.6 * (1 - (t - .2) / .4); b.pernas(-.15, q); b.r.rotation.x = -.18 * q; b.bE(.4, 1.3); b.bD(-.3, 1.3); },
    rasteira(b, t) { const q = Math.min(1, t / .12) * Math.min(1, Math.max(0, .85 - t) / .12); b.r.rotation.set(-.25 * q, (.55 - t * 1.3) * q, .8 * q); b.r.position.set(.5 * q, .12 * q, .35 * q); b.pernas(-.5 * q, 1.45 * q, 0, .5 * q); b.bE(-.3, 1.2); b.bD(.3, 1.5); },
    mochila(b, t) { const q = Math.min(1, t / .15); b.bD(2.7 * q - 1.3 * suave(Math.min(1, Math.max(0, t - .25) * 5)), .15); b.bE(.2, .9); if (b.demo) { b.bE(0, 1.3); b.bD(0, 1.3); } },
    abraco(b, t) { // abre os braços, aperta balançando e solta
      const a = suave(Math.min(1, t / .14)), q = a * suave(Math.min(1, Math.max(0, (1 - t) / .14))), f = Math.min(1, Math.max(0, (t - .1) / .12)) * q, x = sin(t * 13) * f;
      b.bE(1.45 * q, 1.3 * q * (1 - f) + .3, .25 * f, 1.05 * f); b.bD(1.45 * q, 1.3 * q * (1 - f) + .3, .25 * f, 1.05 * f); b.r.rotation.set(.16 * q, 0, x * .13); b.r.position.y = abs(x) * .07; b.r.scale.set(1 + .05 * abs(x), 1 - .04 * abs(x), 1 + .05 * abs(x)); b.pernas(.25 * f, -.15 * f); },
    criada(b, t) { // habilidade criada: a animação escolhida (SO.CRIAR_HAB.poses)
      const k = b.hab ? b.hab.a : 0, q = Math.min(1, t / .12) * Math.min(1, Math.max(0, .7 - t) / .15);
      if (k === 0) { b.r.rotation.y = .4 * q; b.bD(1.6 * q, .15); b.bE(.7, .5, 1.6); b.r.position.z = .2 * q; }
      if (k === 1) { b.pernas(-.15, 1.5 * q); b.r.rotation.x = -.18 * q; b.bE(.4, 1.3); b.bD(-.3, 1.3); }
      if (k === 2) { b.bE(2.9 * q, .3); b.bD(2.9 * q, .3); b.r.scale.y = 1 + .05 * q; }
      if (k === 3) { b.r.rotation.y = suave(Math.min(1, t / .6)) * PI * 2; b.bE(.2, 1.5 * q + .2); b.bD(.2, 1.5 * q + .2); }
      if (k === 4) { b.r.position.y = sin(Math.min(1, t / .55) * PI) * .55; b.bE(.4, 2 * q + .3); b.bD(.4, 2 * q + .3); b.pernas(.5 * q, -.4 * q); }
      if (k === 5) { const w = Math.min(1, t / .25); b.bD(w < .6 ? -1 * w / .6 : -1 + 3 * (w - .6) / .4, .25, .3); b.bE(.3, .7); b.r.rotation.y = .3 * q; } },
    banana(b, t) { const q = sin(Math.min(1, t / .5) * PI); b.bD(-.9 * q, .3, .3); b.r.rotation.y = -.4 * q; },
    raio(b, t) { b.bD(2.8 - 1.2 * Math.min(1, t * 5), .1); b.bE(.2, .9); },
    acenar(b, t) { b.r.position.y = pulso(t, 3.2) * .1; b.bE(0, .4); b.bD(0, 2.6, 0, sin(t * 9) * .45); },
    // 6-7: as duas mãos abertas pesando, uma sobe e a outra desce
    seissete(b, t) { const q = onda(t, 5.4); b.bE(.55 + q * .55, .42, 1.15, -.1); b.bD(.55 - q * .55, .42, 1.15, -.1); b.r.rotation.z = -q * .07; b.r.position.y = pulso(t, 5.4) * .04; b.pernas(0, 0, .12, .12); },
    // For Two: um dedo em cada mão, um sobe enquanto o outro desce
    fortwo(b, t) { const q = onda(t, 5), e = (1 + q) / 2, d = (1 - q) / 2; b.E.d.visible = b.D.d.visible = true; b.bE(.45 + e * 1.75, .5, .1 + e * .7, .1); b.bD(.45 + d * 1.75, .5, .1 + d * .7, .1); b.r.position.y = pulso(t, 5) * .07; b.r.rotation.z = q * .06; b.pernas(q > 0 ? .25 : 0, q > 0 ? 0 : .25); },
    takel(b, t) { const q = sin(t * 10); b.bD(1.9, .25, 1.0, .55); b.D.d.visible = true; b.bE(-.2, .5); b.pernas(q > 0 ? q * .9 : 0, q < 0 ? -q * .9 : 0, q > 0 ? .5 * q : 0, q < 0 ? -.5 * q : 0); b.r.position.y = abs(q) * .18; b.r.rotation.z = q * .1; },
    orange(b, t) { const q = sin(t * 9), w = sin(t * 4.5); b.bE(.8 + q * .5, .5 + w * .6, 1.1, q * .5); b.bD(.8 - q * .5, .5 - w * .6, 1.1, -q * .5); b.r.position.x = w * .16; b.r.position.y = -.03 + abs(q) * .05; b.r.rotation.y = w * .35; b.pernas(q * .25, -q * .25, .25, .25); },
    floss(b, t) { const q = onda(t, 7), fr = sin(t * 3.5) > 0 ? .55 : -.55; b.bE(fr, q * .75 + .15); b.bD(fr, -q * .75 + .15); b.r.rotation.z = q * .1; b.r.position.x = -q * .1; b.pernas(0, 0, .12 - q * .12, .12 + q * .12); },
    electro(b, t) { const q = sin(t * 8), g = Math.floor(t / 1.6) % 4; b.r.rotation.y = g * PI / 2 + suave(Math.min(1, (t % 1.6) * 4)) * 0; b.pernas(q * .9, -q * .9); b.r.position.y = abs(cos(t * 8)) * .12; b.r.position.x = sin(t * 4) * .22; b.bE(.9 - q * .9, .4, .8); b.bD(.9 + q * .9, .4, .8); },
    default(b, t) { const c = t % 3.2, q = sin(t * 7.8); if (c < 1.6) { b.bE(1.3 + q * .5, .5, 1 - q * .4, .3); b.bD(1.3 - q * .5, .5, 1 + q * .4, .3); b.r.rotation.y = q * .3; } else { b.bE(.2, 1.9 + q * .5, .2); b.bD(.2, 1.9 + q * .5, .2); b.r.position.y = abs(q) * .2; } b.pernas(q * .35, -q * .35, .1, .1); },
    hype(b, t) { const q = pulso(t, 7); b.bE(.3, 2.3 + q * .5, 0, .3); b.bD(1.2 + q * 1.2, .2, .8); b.r.rotation.x = .12 * q; b.r.position.y = q * .16; b.pernas(q * .6, 0); b.r.rotation.y = sin(t * 1.75) * .5; },
    dab(b, t) { const q = suave(Math.min(1, Math.max(0, sin(t * 2.6) * 2 + .3))); b.bE(.2 * q, .35 + 1.75 * q); b.bD(1.9 * q, .35 - .1 * q, .9 * q, .9 * q); b.r.rotation.z = .2 * q; b.r.rotation.x = .2 * q; b.r.position.y = .05 * (1 - q); },
    salute(b, t) { const q = suave(Math.min(1, Math.max(0, sin(t * 2) * 2.2 + .6))); b.bD(1.75 * q, .35 + .45 * q, 1.35 * q, .5 * q); b.bE(0, .12); b.r.scale.y = 1 + .02 * q; }
  };
  SO.POSES = POSES;
  /* animação criada pelo jogador: cada parte tem um movimento, mais velocidade, pulo e giro */
  SO.MOVS = { bracos: ['Acenar', 'Balançar', 'Socar o ar', 'Helicóptero', 'Abertos', 'Nadar'], pernas: ['Paradas', 'Correr', 'Chutar', 'Abrir e fechar', 'Agachar'], corpo: ['Reto', 'Rebolar', 'Girar', 'Inclinar', 'Cambalhota'] };
  function criada(b, a, t) {
    t *= .5 + a.vel * .25; const q = sin(t * 8), c = cos(t * 8);
    [() => { b.bE(0, 2.5, 0, q * .5); b.bD(0, 2.5, 0, -q * .5); }, () => { b.bE(q, .4); b.bD(-q, .4); }, () => { b.bE(1.6 + q, .2, 1 - q); b.bD(1.6 - q, .2, 1 + q); }, () => { b.bE(t * 9, .5); b.bD(t * 9, .5); }, () => { b.bE(0, 1.5 + q * .3); b.bD(0, 1.5 - q * .3); }, () => { b.bE(t * 7, .25); b.bD(t * 7 + PI, .25); }][a.bracos]();
    [() => { }, () => b.pernas(q, -q), () => b.pernas(Math.max(0, q) * 1.5, Math.max(0, -q) * 1.5), () => b.pernas(0, 0, abs(q) * .6, abs(q) * .6), () => { b.r.scale.y = 1 - abs(q) * .18; }][a.pernas]();
    [() => { }, () => { b.r.rotation.z = q * .16; b.r.position.x = -q * .1; }, () => { b.r.rotation.y = t * 5; }, () => { b.r.rotation.x = q * .25; }, () => { const k = (t * 1.2) % 1; const w = k * 2 * PI; b.r.rotation.x = w; b.r.position.y = 1 - cos(w) + .3 * sin(k * PI); b.r.position.z = -sin(w); }][a.corpo]();
    if (a.pulo) b.r.position.y += abs(c) * .15 * a.pulo;
  }
  SO.Boneco = Boneco;
})();

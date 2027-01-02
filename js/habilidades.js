/* HABILIDADES: objetos 3D que aparecem quando alguém usa uma habilidade (luva, bola, raio, mochila) e os níveis.
   Preços e força de cada nível ficam em SO.NIVEIS, no dados.js. */
(function () {
  const T = THREE, PI = Math.PI, lim = SO.lim, cache = new Map();
  const MAT = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .42 }, o)), M = {}; const mat = c => M[c] || (M[c] = MAT(c));
  /* nome escrito, guardado para não desenhar duas vezes; os mais antigos são jogados fora */
  function texto(nome, cor, borda) {
    const k = nome + cor + borda; let t = cache.get(k); if (t) { cache.delete(k); cache.set(k, t); return t; }
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); let f = 74; const fonte = () => g.font = `400 ${f}px "Lilita One", Arial`; fonte(); while (f > 34 && g.measureText(nome).width > 236) { f -= 2; fonte(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(8, f * .2); g.strokeStyle = borda; g.strokeText(nome, 128, 50, 240); g.fillStyle = cor; g.fillText(nome, 128, 50, 240);
    t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; cache.set(k, t); if (cache.size > 40) { const [a, b] = cache.entries().next().value; cache.delete(a); b.dispose(); } return t;
  }
  const rotulo = (nome, cor, borda) => new T.MeshBasicMaterial({ map: texto(nome, cor, borda), transparent: true, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const malha = (g, m, x = 0, y = 0, z = 0) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); a.castShadow = true; return a; };

  /* luva: o soco vai para +z e o nome fica em cima, para quem olha de trás */
  const RX = .45, RY = .4, RZ = .5, gPunho = new T.SphereGeometry(1, 22, 16).scale(RX, RY, RZ), gDedao = new T.SphereGeometry(.17, 14, 10).scale(1, .9, 1.7), gCano = new T.CylinderGeometry(.27, .33, .34, 20).rotateX(PI / 2), gFita = new T.CylinderGeometry(.335, .345, .1, 20).rotateX(PI / 2);
  const gNome = (() => { const n = 16, h = 5, P = [], U = [], I = [], ab = 2.5; for (let j = 0; j <= h; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / h, a = (.5 - u) * ab, z = (v - .5) * .5, s = Math.sqrt(1 - (z / RZ) ** 2) * 1.03; P.push(RX * s * Math.sin(a), RY * s * Math.cos(a), z); U.push(u, v); if (i < n && j < h) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  function luva(nome) { const g = new T.Group(); g.add(malha(gPunho, mat('#e3202c')), malha(gDedao, mat('#c8121f'), .4, -.08, .02), malha(gCano, mat('#e3202c'), 0, 0, -.5), malha(gFita, mat('#ffffff'), 0, 0, -.63)); if (nome) g.add(new T.Mesh(gNome, rotulo(nome, '#ffffff', '#7d0711'))); return g; }

  /* bola de futebol com o nome de quem chutou na frente e atrás */
  const gBola = new T.SphereGeometry(.4, 24, 16), bolas = new Map();
  function matBola(nome) {
    let m = bolas.get(nome); if (m) { bolas.delete(nome); bolas.set(nome, m); return m; }
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 256);
    const pent = (x, y) => { const e = 1 / Math.max(.3, Math.sin(y / 256 * PI)), at = a => [x + Math.cos(a) * e, y + Math.sin(a)]; g.strokeStyle = '#8d93a1'; g.lineWidth = 4; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI - PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 44 * e, y + Math.sin(a) * 44); g.stroke(); } g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI - PI / 2; g.lineTo(x + Math.cos(a) * 24 * e, y + Math.sin(a) * 24); } g.closePath(); g.fillStyle = '#15161c'; g.fill(); };
    for (const x of [0, 256, 512]) pent(x, 128); for (const x of [64, 192, 320, 448]) for (const y of [58, 198]) pent(x, y); g.fillStyle = '#15161c'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14);
    if (nome) for (const x of [128, 384]) { let f = 66; const fonte = () => g.font = `400 ${f}px "Lilita One", Arial`; fonte(); while (f > 30 && g.measureText(nome).width > 176) { f -= 2; fonte(); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#fff'; g.strokeText(nome, x, 130, 180); g.fillStyle = '#1246c8'; g.fillText(nome, x, 130, 180); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; m = new T.MeshStandardMaterial({ map: t, roughness: .4 }); bolas.set(nome, m); if (bolas.size > 16) { const [a, b] = bolas.entries().next().value; bolas.delete(a); b.map.dispose(); b.dispose(); } return m;
  }
  const bola = nome => malha(gBola, matBola(nome || ''));

  const caixa = (w, h, d, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -d / 2); };
  const gMoc = caixa(1, 1.05, .5, .34), gBolso = caixa(.78, .42, .14, .12), gAlca = new T.TorusGeometry(.14, .045, 8, 14, PI), gTira = new T.TorusGeometry(.34, .06, 8, 16, PI).rotateZ(-PI / 2), gZip = new T.BoxGeometry(.84, .035, .03), gEtq = new T.PlaneGeometry(.92, .345);
  function mochila(nome) { // origem na base; nome na frente e atrás
    const g = new T.Group(), b = new T.Group(); b.position.y = .58; g.add(b); b.add(malha(gMoc, mat('#1c6bff')), malha(gBolso, mat('#ff8a1f'), 0, -.22, .36), malha(gAlca, mat('#123a8f'), 0, .57, 0), malha(gZip, mat('#ffe14d'), 0, .12, .31));
    for (const x of [-.3, .3]) b.add(malha(gTira, mat('#123a8f'), x, -.02, -.28));
    if (nome) { const m = rotulo(nome, '#ffffff', '#0b1c4d'), f = new T.Mesh(gEtq, m), a = new T.Mesh(gEtq, m); f.position.set(0, -.22, .5); a.position.set(0, .1, -.42); a.rotation.y = PI; b.add(f, a); } return g;
  }

  /* banana inteira (na mão) e casca aberta no chão. Cores nos vértices: pontas marrons, um pouco de verde e pintinhas */
  const cMis = (a, b, k) => new T.Color(a).lerp(new T.Color(b), lim(k, 0, 1)), pinta = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return q - Math.floor(q); };
  function geo(P, C, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const mFruta = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide });
  const gBanana = (() => {
    const n = 40, h = 20, P = [], C = [], I = []; for (let i = 0; i <= n; i++) {
      const u = i / n, a = (u - .5) * 2.1, cabo = u > .88, r = cabo ? .045 : .155 * Math.pow(Math.sin(PI * (.06 + .88 * lim(u / .9, 0, 1))), .5), cx = .62 * Math.sin(a), cy = .62 * (1 - Math.cos(a));
      for (let j = 0; j <= h; j++) { const b = j / h * 2 * PI, k = r * (1 + .07 * Math.cos(b * 5)), x = Math.cos(b) * k, y = Math.sin(b) * k; P.push(cx - y * Math.sin(a), cy + y * Math.cos(a), x);
        let c = cMis('#ffd21f', '#f0b400', .5 - .5 * Math.cos(b * 5)); if (u > .78) c.lerp(new T.Color('#9db52c'), (u - .78) * 4); if (u < .05 || u > .97) c = new T.Color('#4a3018'); else if (pinta(i, j % h) > .93) c.lerp(new T.Color('#7a4a14'), .6); C.push(c.r, c.g, c.b); if (i < n && j < h) { const q = i * (h + 1) + j; I.push(q, q + 1, q + h + 1, q + 1, q + h + 2, q + h + 1); } } }
    return geo(P, C, I); })();
  const gCasca = (() => {
    const P = [], C = [], I = [], n = 12, h = 6, por = (c) => C.push(c.r, c.g, c.b), cam = new T.SplineCurve([[.03, .4], [.13, .33], [.25, .14], [.4, .04], [.56, .05], [.66, .12]].map(p => new T.Vector2(...p)));
    for (let f = 0; f < 4; f++) { const ang = f * PI / 2 + [0, .25, -.2, .15][f], comp = [1, .85, 1.08, .92][f]; for (const lado of [0, 1]) { const ini = P.length / 3; for (let i = 0; i <= n; i++) { const u = i / n, p = cam.getPoint(u), l = (.05 + .15 * Math.sin(PI * Math.min(1, u * .8 + .12))) * (u > .9 ? 1 - (u - .9) * 6 : 1); for (let j = 0; j <= h; j++) { const s = (j / h - .5) * 2, r = p.x * comp, y = p.y - s * s * .05 * (1 - u) + s * s * .05 * u - lado * .022 + .02, w = s * l; P.push(Math.cos(ang) * r - Math.sin(ang) * w, Math.max(lado ? .004 : .01, y), Math.sin(ang) * r + Math.cos(ang) * w);
      let c = lado ? new T.Color('#fff0bd') : cMis('#ffd21f', '#e9ab00', Math.abs(s) * .8); if (!lado && pinta(i + f * 31, j) > .9) c.lerp(new T.Color('#6b4012'), .7); if (!lado && u > .92) c = new T.Color('#5a3a1a'); if (!lado && Math.abs(s) === 1) c = new T.Color('#fff0bd'); por(c); if (i < n && j < h) { const q = ini + i * (h + 1) + j; I.push(q, q + 1, q + h + 1, q + 1, q + h + 2, q + h + 1); } } } } }
    const t = P.length / 3, k = 8; for (let i = 0; i <= 4; i++) for (let j = 0; j <= k; j++) { const b = j / k * 2 * PI, r = [.07, .055, .045, .05, .001][i], y = [.36, .42, .5, .56, .565][i]; P.push(Math.cos(b) * r + (y - .36) * .25, y, Math.sin(b) * r); por(i > 2 ? new T.Color('#4a3018') : cMis('#e9bc1e', '#9db52c', i / 2)); if (i < 4 && j < k) { const q = t + i * (k + 1) + j; I.push(q, q + 1, q + k + 1, q + 1, q + k + 2, q + k + 1); } }
    return geo(P, C, I); })();
  const banana = () => malha(gBanana, mFruta), casca = () => malha(gCasca, mFruta);

  /* raio em zigue-zague com o nome de quem lançou */
  const gRaio = (() => { const s = new T.Shape([[.1, 3.4], [.62, 3.4], [.34, 2.35], [.66, 2.35], [.2, 1.25], [.46, 1.25], [-.12, 0], [.06, .95], [-.24, .95], [.06, 2.0], [-.26, 2.0]].map(p => new T.Vector2(...p))); return new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false }).translate(0, 0, -.07); })();
  const letreiro = (nome, cor, borda, l = 2.2) => { const s = new T.Sprite(new T.SpriteMaterial({ map: texto(nome, cor, borda), depthWrite: false, depthTest: false })); s.scale.set(l, l * .375, 1); s.renderOrder = 5; return s; };
  function raio(nome) { const g = new T.Group(), a = new T.Mesh(gRaio, new T.MeshBasicMaterial({ color: '#ffe83d' })), h = new T.Mesh(gRaio, new T.MeshBasicMaterial({ color: '#fff9c4', transparent: true, opacity: .45, depthWrite: false })); h.scale.set(1.5, 1, 1.8); h.position.x = -.05; g.add(h, a); g.corpo = [a, h]; if (nome) { const l = g.nome = letreiro(nome, '#fff36b', '#1a1a4a'); l.position.y = 2.6; g.add(l); } return g; }
  Object.assign(SO, { objLuva: luva, objBola: bola, objMochila: mochila, objRaio: raio, objBanana: banana, objCasca: casca });

  /* ---------- habilidade criada: objeto na cor escolhida ---------- */
  const forma = (pts, d) => new T.ExtrudeGeometry(pts, { depth: d, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 10 }).center();
  const sCor = new T.Shape(); sCor.moveTo(0, -.34); sCor.bezierCurveTo(-.2, -.18, -.42, 0, -.4, .18); sCor.bezierCurveTo(-.38, .4, -.1, .42, 0, .2); sCor.bezierCurveTo(.1, .42, .38, .4, .4, .18); sCor.bezierCurveTo(.42, 0, .2, -.18, 0, -.34);
  const gCoracao = forma(sCor, .16), gEstrela = forma(new T.Shape(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI + PI / 2, r = i % 2 ? .18 : .42; return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); })), .14);
  const GOBJ = [new T.SphereGeometry(.34, 18, 12), gEstrela, gCoracao, new T.OctahedronGeometry(.4).scale(.75, 1.1, .75), caixa(.52, .52, .46, .06), new T.LatheGeometry([[0, .5], [.1, .36], [.17, .12], [.17, -.25], [.1, -.34], [0, -.34]].map(p => new T.Vector2(...p)).reverse(), 16)], gAsa = new T.BoxGeometry(.5, .2, .05);
  const coracao = (e = 1) => { const m = malha(gCoracao, mat('#ff4f8b')); m.scale.setScalar(e); return m; };
  function criada(h, rot) { // rot: com o nome da habilidade em cima
    const g = new T.Group(), c = h.c, m = h.o === 0 || h.o === 3 ? MAT(c, { emissive: c, emissiveIntensity: .45, roughness: .2 }) : MAT(c), o = g.corpo = new T.Group(); g.add(o); o.add(malha(GOBJ[h.o], m)); g.mats = [m];
    if (h.o === 0 || h.o === 3) { const a = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .28, depthWrite: false }), x = new T.Mesh(GOBJ[h.o], a); x.scale.setScalar(1.45); o.add(x); g.mats.push(a); }
    if (h.o === 4) o.add(malha(new T.BoxGeometry(.64, .1, .58), mat('#ffffff'))); if (h.o === 5) { o.add(malha(gAsa, mat('#ffffff'), 0, -.24, 0)); const a = malha(gAsa, mat('#ffffff'), 0, -.24, 0); a.rotation.y = PI / 2; o.add(a); }
    if (rot) { const l = g.nome = letreiro(h.n, '#ffffff', '#1a1a4a', 2); l.position.y = .8; g.add(l); g.mats.push(l.material); } return g;
  }
  const C = SO.CRIAR_HAB, ind = (x, l) => Number.isInteger(x) && x >= 0 && x < l.length, nvOk = x => Number.isInteger(x) ? lim(x, 1, SO.NIVEIS.maximo) : 1;
  /* confere uma receita, minha ou que chegou pela rede: só números das listas, cor e um nome curto */
  SO.habOk = h => h && typeof h === 'object' && ind(h.e, C.efeitos) && ind(h.j, C.jeitos) && ind(h.o, C.objetos) && ind(h.a, C.poses) && C.cores.some(x => x[0] === h.c) ? { n: SO.rede.nomeOk(h.n, 'Habilidade'), e: h.e, j: h.j, o: h.o, a: h.a, c: h.c, nv: nvOk(h.nv) } : null;
  SO.minhasHabs = () => (SO.S().habs || []);
  SO.emoteDe = id => SO.EMOTES.find(e => e.id === id) || SO.minhasHabs().find(h => h.id === id) || SO.EMOTES[0];
  SO.habTxt = h => { const k = C.efeitos[h.e], j = C.jeitos[h.j], { f, alc, v, vel } = SO.habNum(h), s = x => x.toFixed(1).replace('.', ',').replace(',0', ''), pc = Math.round((f - 1) * 100);
    return `${h.e === 3 ? `A pessoa fica ${Math.round((1 - vel) * 100)}% mais lenta.` : k.txt}${pc && (h.e === 0 || h.e === 4) ? ` ${pc}% mais forte.` : ''} ${alc ? `Alcança ${s(alc)} blocos` : `Dura ${s(v)} s`}${[1, 2, 3, 7].includes(h.e) ? ` e dura ${s(v)} s` : ''}. Recarrega em ${s(j.cd)} s.`; };
  /* texto livre: casa as palavras com as opções que existem. Devolve o que achou e o que não achou */
  SO.lerHab = t => {
    t = String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); const r = { achou: [] }, pos = pal => { const m = new RegExp('\\b(?:' + pal + ')').exec(t); return m ? m.index : -1; }, um = (k, l, pal) => { let m = 1e9, x = -1; l.forEach((o, i) => { const p = pos(pal(o)); if (p >= 0 && p < m) { m = p; x = i; } }); if (x >= 0) { r[k] = x; r.achou.push(k); } };
    um('e', C.efeitos, o => o.pal); um('j', C.jeitos, o => o.pal); um('o', C.objetos, o => o.pal); um('a', C.poses, o => o.pal); um('c', C.cores, o => o[1]); if (r.c != null) r.c = C.cores[r.c][0];
    r.roubado = /\b(mat[ae]|mata[rm]|morr|mort|elimin|destro|aniquil|invisiv|voar|voa\b)/.test(t); return r;
  };
  Object.assign(SO, { objCriada: criada, objCoracao: coracao, letreiro });

  const abracoNome = nome => { const g = new T.Group(); g.add(coracao()); if (nome) { const l = new T.Mesh(new T.PlaneGeometry(.72, .27), rotulo(nome, '#ffffff', '#a30f45')); l.position.set(0, .07, .15); g.add(l); } return g; };
  /* mostra no boneco o que a pose pede. b.nome = nome de quem joga; b.demo = prévia da Loja, sem partida em volta */
  SO.aderecos = (b, n, t) => {
    const o = b.objs || (b.objs = {}), quer = n === 'soco' || n === 'banana' ? n : b.demo && ['chute', 'raio', 'mochila', 'abraco', 'criada'].includes(n) ? n : null, de = n === 'criada' && b.hab ? JSON.stringify(b.hab) : b.nome;
    for (const k in o) if (o[k].visible && k !== quer) o[k].visible = false;
    b.vestirNome(n === 'rasteira' ? b.nome : null); if (!quer) return;
    if (o[quer] && o[quer].de !== de) { if (o[quer].mats) o[quer].mats.forEach(m => m.dispose()); o[quer].removeFromParent(); delete o[quer]; }
    if (!o[quer]) { const x = o[quer] = { soco: luva, banana, chute: bola, raio, mochila, abraco: abracoNome, criada: () => criada(b.hab, true) }[quer](b.nome); x.de = de; (quer === 'soco' || quer === 'banana' ? b.D.a : b).add(x); if (quer === 'banana') { x.position.set(0, -.38, .1); x.rotation.set(0, PI / 2, .3); } if (quer === 'soco') x.rotation.x = PI / 2; }
    const x = o[quer]; x.visible = true;
    if (quer === 'soco') { const q = lim(t / .12, 0, 1) * lim((.85 - t) / .15, 0, 1); x.scale.setScalar(.45 + .2 * q); x.position.y = -.42; } // do tamanho da mão: só cobre o punho, não o boneco
    if (quer === 'chute') { const k = Math.max(0, t - .2); x.position.set(-.1 + k * 1.2, .4 + Math.sin(Math.min(1, k / .6) * PI) * .9, .75 + k * 4); x.rotation.set(-.15, -b.rotation.y + Math.sin(t * 9) * .2, 0); }
    if (quer === 'raio') { x.position.set(1, lim(1 - t / .12, 0, 1) * 4, .5); x.scale.setScalar(.62); }
    if (quer === 'abraco') { const k = lim((t - .1) / .15, 0, 1); x.position.set(0, .98, .78); x.scale.setScalar(.01 + k * (1.5 + Math.sin(t * 13) * .08)); }
    if (quer === 'criada') { const eu = !C.efeitos[b.hab.e].alc, k = Math.max(0, t - .12); eu ? x.position.set(0, 2.45, 0) : x.position.set(-.35 + k * .5, 1.15 + Math.sin(Math.min(1, k / .6) * PI) * .3, .8 + k * 1.6); x.corpo.rotation.set(0, t * 4, 0); if (b.hab.o === 5 && !eu) x.corpo.rotation.set(1.2, 0, 0); }
    if (quer === 'mochila') { const c = lim(t / .45, 0, 1); x.position.y = 4 - 3.24 * c * c; b.achatar(t > .45 ? 1 : 0); }
  };

  /* ---------- níveis: só para habilidade comprada; quem usa emprestada fica no nível 1 ---------- */
  const N = SO.NIVEIS, minha = id => SO.minhasHabs().find(h => h.id === id); // as criadas guardam o nível nelas mesmas (nv)
  SO.nivelDe = id => { const s = SO.S(), h = minha(id); return h ? nvOk(h.nv) : s.emotes.includes(id) ? lim((s.niveis || {})[id] || 1, 1, N.maximo) : 1; };
  SO.meusNiveis = () => Object.fromEntries(SO.EMOTES.map(e => [e.id, SO.nivelDe(e.id)]));
  SO.evoluir = id => { const s = SO.S(), h = minha(id), n = SO.nivelDe(id), p = N.precos[n - 1]; if (!(h || s.emotes.includes(id)) || n >= N.maximo) return 'nao'; if (s.gemas < p) return 'gemas'; s.gemas -= p; if (h) h.nv = n + 1; else (s.niveis = s.niveis || {})[id] = n + 1; SO.gravar(); return ''; };
})();

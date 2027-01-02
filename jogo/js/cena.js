/* CENA: desenha o mundo da partida, a câmera e os efeitos. */
(function () {
  const T = THREE, sorte = SO.sorte;
  const gBox = new T.BoxGeometry(1, 1, 1), M4 = new T.Matrix4(), COR = new T.Color(), Z0 = new T.Matrix4().makeScale(0, 0, 0);
  const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const texBloco = lona(128, 128, (g, w) => { g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(7, 7, 114, 114, 20); g.fill(); g.fillStyle = '#ededed'; g.beginPath(); g.roundRect(26, 26, 76, 76, 14); g.fill(); });
  const texRacha = lona(128, 128, (g, w) => { g.fillStyle = '#c9a374'; g.fillRect(0, 0, w, w); g.fillStyle = '#f3d6a8'; g.fillRect(6, 6, 116, 116); g.strokeStyle = '#4a2c12'; g.lineWidth = 6; g.lineJoin = 'round'; for (const l of [[64, 0, 54, 30, 74, 52, 58, 78, 70, 100, 60, 128], [74, 52, 104, 40, 128, 50], [58, 78, 28, 70, 0, 84], [54, 30, 26, 18]]) { g.beginPath(); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke(); } });
  const texSombra = lona(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,20,.5)'); r.addColorStop(1, 'rgba(0,0,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  SO.ceu = (a, b) => lona(8, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, 8, 256); });
  SO.luzes = (cena) => { cena.add(new T.HemisphereLight('#ffffff', '#8d86a8', 1.7)); const s = new T.DirectionalLight('#fff4dd', 2.1); s.position.set(6, 14, 9); cena.add(s, s.target); return s; };
  const basico = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o)), fosco = c => new T.MeshStandardMaterial({ color: c, roughness: .6 });

  function plaquinha(nome, cor, po) { // nome em cima; carinha e nome da patente embaixo
    const p = SO.patente(po), t = lona(256, 104, (g) => {
      g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,20,60,.9)'; g.textAlign = 'center'; g.font = '700 34px "Lilita One", Arial'; g.lineWidth = 9; g.strokeText(nome, 128, 26, 240); g.fillStyle = cor || '#fff'; g.fillText(nome, 128, 26, 240);
      g.font = '700 27px "Lilita One", Arial'; const w = g.measureText(p[0]).width, x = 128 - (w + 50) / 2; g.drawImage(SO.caraPatente(po), x, 52, 44, 44); g.textAlign = 'left'; g.lineWidth = 8; if (p[0] === SO.PATENTES.at(-1)[0]) g.strokeStyle = '#000'; g.strokeText(p[0], x + 50, 76); g.fillStyle = p === SO.PATENTES.at(-1) ? '#ff4a50' : p[2]; g.fillText(p[0], x + 50, 76);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false })); s.scale.set(2.5, 1.0156, 1); return s;
  }

  class Cena {
    constructor(mundo, temaId) {
      const m = this.m = mundo, tm = this.tema = SO.TEMAS[temaId] || SO.TEMAS.otto, c = this.cena = new T.Scene(); c.background = SO.ceu(...tm.ceu); this.lixo = [c.background];
      c.fog = new T.Fog(tm.ceu[1], 34, 90); this.cheio = m.jog.length > 14;
      const s = this.sol = SO.luzes(c); if (!this.cheio) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 45 }); s.shadow.bias = -.002; }
      const fundo = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: tm.fundo })); fundo.position.y = m.cfg.sub === 'mel' ? -13 : -6.5; c.add(fundo);
      const inst = (n, mat) => { const i = new T.InstancedMesh(gBox, mat, n); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; i.count = 0; c.add(i); return i; };
      this.piso = inst(1600, new T.MeshStandardMaterial({ roughness: .8 })); this.cubos = inst(1100, new T.MeshStandardMaterial({ map: texBloco, roughness: .45 })); this.racha = inst(260, new T.MeshStandardMaterial({ map: texRacha, roughness: .8 }));
      this.cacos = inst(160, new T.MeshStandardMaterial({ roughness: .6 })); this.cacos.castShadow = false; this.cc = [];
      this.estaticos(); if (m.cfg.otto) this.ottao();
      this.bon = m.jog.map(p => {
        const b = new SO.Boneco(p.skinD); b.nome = p.nome; b.meu = !p.bot && !p.remoto; b.extra = p.animD && p.animD.passos ? { [p.anim]: (k, t) => k.poseCriada(p.animD.passos, t) } : null; c.add(b);
        b.placa = plaquinha(p.nome, p.bot && p.time == null ? null : p.cor, p.po); b.placa.position.y = 2.72; b.add(b.placa); this.lixo.push(b.placa.material.map);
        if (!p.bot) { const s = new T.Mesh(new T.ConeGeometry(.24, .42, 4).rotateX(Math.PI), basico(p.cor || '#ffe14d')); b.add(s); b.seta = s; }
        const so = b.sombra = new T.Mesh(new T.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false })); c.add(so); b.t = Math.random() * 9; b.dir = p.dir; return b;
      });
      this.bananas = []; this.raios = []; this.bolas = []; this.voos = [];
      const an = this.anel = new T.Mesh(new T.RingGeometry(.55, .75, 28).rotateX(-Math.PI / 2), basico('#ffe14d', { transparent: true, opacity: .9, depthWrite: false })); an.visible = false; c.add(an);
    }
    ladrilho(s, passo, a, b) { // divide o chão em ladrilhos de duas cores
      const i = this.piso, nx = Math.max(1, Math.round((s.x1 - s.x0) / passo)), nz = Math.max(1, Math.round((s.z1 - s.z0) / passo)), w = (s.x1 - s.x0) / nx, l = (s.z1 - s.z0) / nz;
      for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) { if (i.count >= 1600) return; M4.makeScale(w, s.y1 - s.y0, l).setPosition(s.x0 + (x + .5) * w, (s.y0 + s.y1) / 2, s.z0 + (z + .5) * l); i.setMatrixAt(i.count, M4); i.setColorAt(i.count++, COR.set((x + z) % 2 ? a : b)); }
    }
    faixa(x0, x1, z0, z1, y, cor, op) { const q = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false })); q.position.set((x0 + x1) / 2, y + .015, (z0 + z1) / 2); this.cena.add(q); return q; }
    /* chão dos mapas do Otto: gelo nos blocos; vento e maré com setas que mostram para onde empurra */
    zona(z) {
      if (z.t === 'gelo') return this.faixa(z.x0, z.x1, z.z0, z.z1, z.y, '#ffffff', .45);
      this.faixa(z.x0, z.x1, z.z0, z.z1, z.y, z.t === 'mare' ? '#1ea7ff' : '#dff2ff', z.t === 'mare' ? .35 : .45);
      const t = lona(128, 128, g => { g.strokeStyle = '#fff'; g.lineWidth = 15; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(50, 40); g.lineTo(76, 64); g.lineTo(50, 88); g.stroke(); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set((z.x1 - z.x0) / 2, Math.max(1, Math.round((z.z1 - z.z0) / 2))); this.lixo.push(t);
      const q = this.faixa(z.x0, z.x1, z.z0, z.z1, z.y + .01, '#ffffff', .8); q.material.map = t; q.material.side = T.DoubleSide; (this.setas = this.setas || []).push({ q, z });
    }
    /* Mr. Otto grande, igual ao do jogo, acenando em cima de um bloco ao lado da pista */
    ottao() {
      const m = this.m, l = m.corrida ? [[-6, 1, -8], [14, m.yFim, m.chegada - 6]] : m.ondas ? [[-5.5, 0, -5]] : [[1, 0, -5]], s = m.corrida ? 2.2 : 2.6;
      this.gig = l.map(([x, y, z], i) => { const b = new SO.Boneco(SO.skinDe('mrotto')); b.scale.setScalar(s); b.position.set(x, y, z); b.rotation.y = x < 0 ? .5 : x > 8 ? -.5 : 0; const k = new T.Mesh(new T.BoxGeometry(4, 2, 4), new T.MeshStandardMaterial({ map: texBloco, color: this.tema.blocos[i], roughness: .45 })); k.position.set(x, y - 1, z); this.cena.add(b, k); return b; });
    }
    estaticos() {
      const m = this.m, t = this.tema, c = this.cena;
      if (m.ondas) {
        this.ladrilho(Object.assign({}, m.piso, { x0: 0, x1: m.W, z0: 0 }), 1, ...t.chao);
        // espuma elástica: 3 primeiros blocos
        const esp = new T.InstancedMesh(new T.SphereGeometry(.5, 10, 6), new T.MeshStandardMaterial({ color: '#ffffff', roughness: .9 }), m.W * 6); let i = 0; for (let x = 0; x < m.W; x++) for (let z = 0; z < 6; z++) { M4.makeScale(1.15, .16, .62).setPosition(x + .5 + (z % 2 ? .12 : -.12), .03, .25 + z * .5); esp.setMatrixAt(i, M4); esp.setColorAt(i++, COR.set((x + z) % 2 ? '#ff9ad5' : '#ffd0ec')); } esp.receiveShadow = true; c.add(esp);
        if (m.cfg.semLaser) for (const x of [0, m.W - .3]) this.faixa(x, x + .3, 0, m.L, 0, '#ffffff', .75); // borda sem laser: dali para fora é queda
        else for (const x of [-.48, m.W + .48]) { for (let y = 0; y < 3; y++) { const l = new T.Mesh(new T.CylinderGeometry(.05, .05, m.L, 8).rotateX(Math.PI / 2), basico('#ff2448')); l.position.set(x, .35 + y * .8, m.L / 2); c.add(l); const h = new T.Mesh(new T.CylinderGeometry(.15, .15, m.L, 8).rotateX(Math.PI / 2), basico('#ff2448', { transparent: true, opacity: .28, depthWrite: false })); h.position.copy(l.position); c.add(h); } for (const z of [0, m.L]) { const p = new T.Mesh(new T.CylinderGeometry(.2, .26, 2.7, 12), fosco('#2b2f45')); p.position.set(x, 1.1, z); c.add(p); } }
        this.faixa(0, m.W, m.L - 1, m.L, 0, '#ff3b3b', .35); for (const z of m.zonas) this.zona(z); return;
      }
      for (const s of m.solidos) if (!s.f && !s.tile && !s.rachado && s.pisca == null && !(m.tempor && m.tempor.includes(s))) { if (s.piso) this.ladrilho(s, 2, ...t.chao); }
      for (const z of m.zonas) if (z.vx != null && (z.t === 'vento' || z.t === 'mare')) this.zona(z); else this.faixa(z.x0, z.x1, z.z0, z.z1, z.y, { gelo: '#ffffff', agua: '#1ea7ff', tinta: '#d63bd0', mola: '#ff6ac1', rolo: '#8a5a2b' }[z.t], z.t === 'gelo' ? .45 : .6);
      if (m.corrida) {
        const g = lona(128, 32, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } }), q = new T.Mesh(new T.PlaneGeometry(8, 1.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: g })); q.position.set(4, m.yFim + .02, m.chegada); c.add(q);
        const f = new T.Mesh(new T.BoxGeometry(8.6, 1, .3), new T.MeshBasicMaterial({ map: g })); f.position.set(4, m.yFim + 4.2, m.chegada); c.add(f); for (const x of [-.2, 8.2]) { const p = new T.Mesh(new T.CylinderGeometry(.18, .18, 4.6, 10), fosco('#ff7a1a')); p.position.set(x, m.yFim + 2.2, m.chegada); c.add(p); }
      }
      this.pg = m.perigos.map(g => {
        let o; if (g.t === 'barra') { o = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(.2, .2, g.l * 2, 12).rotateZ(Math.PI / 2), fosco('#ff3d5e')); const p = new T.Mesh(new T.CylinderGeometry(.4, .5, .95, 16), fosco('#30344d')); p.position.y = -.05; b.castShadow = true; o.add(b, p); o.position.set(g.x, g.y, g.z); }
        if (g.t === 'martelo') { o = new T.Group(); const h = new T.Mesh(new T.CylinderGeometry(.05, .05, g.l, 8), fosco('#30344d')); h.position.y = -g.l / 2; const k = new T.Mesh(new T.CylinderGeometry(.75, .75, 1.6, 18).rotateZ(Math.PI / 2), fosco('#ffb000')); k.position.y = -g.l; k.castShadow = true; o.add(h, k); o.position.set(g.x, g.y, g.z); const v = new T.Mesh(new T.BoxGeometry(9, .25, .25), fosco('#30344d')); v.position.set(g.x, g.y, g.z); c.add(v); for (const x of [-.4, 8.4]) { const p = new T.Mesh(new T.BoxGeometry(.25, 9, .25), fosco('#30344d')); p.position.set(x, g.y - 4.5, g.z); c.add(p); } }
        if (g.t === 'pa') { o = new T.Group(); for (let k = 0; k < g.n; k++) { const a = k * Math.PI * 2 / g.n, b = new T.Mesh(new T.BoxGeometry(.5, g.l, .2), fosco(k % 2 ? '#ffffff' : '#ff7a1a')); b.position.set(Math.sin(a) * g.l / 2, -Math.cos(a) * g.l / 2, 0); b.rotation.z = a; b.castShadow = true; o.add(b); } const e = new T.Mesh(new T.SphereGeometry(.45, 16, 12), fosco('#1478ff')); o.add(e); o.position.set(g.x, g.y, g.z); const v = new T.Mesh(new T.BoxGeometry(9, .25, .25), fosco('#30344d')); v.position.set(g.x, g.y, g.z - .4); c.add(v); for (const x of [-.4, 8.4]) { const p = new T.Mesh(new T.BoxGeometry(.25, 9, .25), fosco('#30344d')); p.position.set(x, g.y - 4.5, g.z - .4); c.add(p); } }
        if (g.t === 'laser') { o = new T.Group(); for (const [r, op] of [[.05, 1], [.15, .3]]) o.add(new T.Mesh(new T.CylinderGeometry(r, r, g.x1 - g.x0, 8).rotateZ(Math.PI / 2), basico('#ff2448', { transparent: true, opacity: op }))); o.position.set(4, g.y, g.z); }
        if (g.t === 'bolas') { o = new T.InstancedMesh(new T.SphereGeometry(g.r, 16, 12), new T.MeshStandardMaterial({ color: this.tema === SO.TEMAS.lava ? '#ff5a1c' : g.grande ? '#8d7a6a' : '#2b2f45', roughness: .5, emissive: this.tema === SO.TEMAS.lava ? '#ff3a00' : '#000' }), 40); o.castShadow = true; o.frustumCulled = false; if (!g.grande) for (const x of [1.5, 4, 6.5]) { const k = new T.Mesh(new T.CylinderGeometry(.5, .6, 1.4, 14).rotateX(Math.PI / 2), fosco('#30344d')); k.position.set(x, g.y + .2, g.z); c.add(k); } }
        c.add(o); return o;
      });
      if (m.feixes) this.fx = [0, 1].map(() => { const g = new T.Group(); for (const [r, op] of [[.06, 1], [.18, .3]]) g.add(new T.Mesh(new T.CylinderGeometry(r, r, 20, 8).rotateZ(Math.PI / 2), basico('#ff2448', { transparent: true, opacity: op }))); g.visible = false; g.position.set(8, .4, 8); c.add(g); return g; });
      if (m.feixes) { const p = new T.Mesh(new T.CylinderGeometry(.45, .6, 1, 16), fosco('#30344d')); p.position.set(8, .3, 8); c.add(p); }
      if (m.bombas) this.bb = Array.from({ length: 12 }, () => { const b = new T.Mesh(new T.SphereGeometry(.6, 16, 12), fosco('#23252d')); b.visible = false; c.add(b); return b; });
    }
    soltar(x, y, z, cor, n = 10) { for (let i = 0; i < n; i++) this.cc.push({ x, y: y + Math.random(), z, vx: sorte(-4, 4), vy: sorte(2, 7), vz: sorte(-4, 4), t: sorte(.5, 1), s: sorte(.12, .34), cor }); if (this.cc.length > 160) this.cc.splice(0, this.cc.length - 160); }
    evento(e) {
      if (e.t === 'quebra') this.soltar(e.x, e.y, e.z, '#f3d6a8', 14);
      if (e.t === 'elim') this.soltar(e.x, Math.max(e.y, -4), e.z, e.como === 'laser' ? '#ff5a1c' : '#ffffff', 16);
      if (e.t === 'dash') this.soltar(e.p.x, e.p.y + .5, e.p.z, '#ffffff', 4);
      if (e.t === 'chegou') this.soltar(e.p.x, e.p.y + 1, e.p.z, '#ffe14d', 14);
      if (e.t === 'achatou') this.soltar(e.p.x, e.p.y + .4, e.p.z, '#ffffff', 10);
      if (e.t === 'emote' && e.id === 'raio') { const p = e.p, q = e.q, g = SO.objRaio(p.nome); g.t = 1; g.q = q; g.position.set(q ? q.x : p.x + Math.sin(p.dir) * 3, q ? q.y : p.y, q ? q.z : p.z + Math.cos(p.dir) * 3); this.cena.add(g); this.raios.push(g); }
      if (e.t === 'emote' && e.id === 'abraco' && e.q) this.abraco(e.p, e.q);
      if (e.t === 'emote' && e.id === 'criada') this.criada(e.p, e.q, e.h);
      if (e.t === 'emote' && e.id === 'chute') { const p = e.p, q = e.q, o = SO.objBola(p.nome), dx = q ? q.x - p.x : Math.sin(p.dir), dz = q ? q.z - p.z : Math.cos(p.dir), d = Math.hypot(dx, dz) || 1; Object.assign(o, { t: 0, vx: dx / d * 13, vz: dz / d * 13, vy: 2.5, y0: p.y + .5, bate: q ? Math.max(.02, (d - .6) / 13) : 9 }); o.escala = 1.25; o.position.set(p.x + dx / d * .5, p.y + .7, p.z + dz / d * .5); this.cena.add(o); this.bolas.push(o); }
    }
    /* coisas que voam ou sobem e somem: f(objeto, 0 a 1) põe no lugar */
    voar(o, dur, f, fim) { this.cena.add(o); f(o, 0); this.voos.push({ o, t: 0, dur, f, fim }); }
    abraco(p, q) {
      for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .5 + (i % 3) * .12, o = SO.objCoracao(.01); this.voar(o, 1.1 + i * .08, (o, k) => { const w = Math.max(0, k * 1.35 - i * .05); o.position.set((p.x + q.x) / 2 + Math.cos(a + k * 2) * r, p.y + 1 + w * 1.7, (p.z + q.z) / 2 + Math.sin(a + k * 2) * r); o.rotation.y = a + k * 4; o.scale.setScalar(.01 + .42 * Math.sin(Math.min(1, w) * Math.PI)); }); }
      const l = SO.letreiro(p.nome, '#ffd0e2', '#a30f45', 1.9); this.voar(l, 1.3, (l, k) => l.position.set((p.x + q.x) / 2, p.y + 2.5 + k * .7, (p.z + q.z) / 2));
    }
    criada(p, q, h) {
      const eu = !SO.CRIAR_HAB.efeitos[h.e].alc, g = SO.objCriada(h, true), x = p.x, y = p.y + 1.2, z = p.z, dx = Math.sin(p.dir) * 3, dz = Math.cos(p.dir) * 3, solta = m => this.soltar(m.x, m.y + .6, m.z, h.c, 12); let bateu = false;
      this.voar(g, 1.2, (g, k) => {
        g.corpo.rotation.y = k * 9; if (eu) { g.position.set(p.x + p.ox, p.y + p.oy + 2.5 + Math.sin(k * 6) * .1, p.z + p.oz); return; }
        const w = Math.min(1, k / .14); if (w < 1) g.position.set(q ? x + (q.x - x) * w : x + dx * w, q ? y + (q.y + 1.2 - y) * w : y, q ? z + (q.z - z) * w : z + dz * w);
        else { if (!bateu) { bateu = true; solta(q || g.position); } const s = Math.max(.01, 1 - (k - .14) * 3); g.corpo.scale.setScalar(s); if (q) g.position.set(q.x + q.ox, q.y + 1.5 + k * 1.2, q.z + q.oz); }
      }, () => g.mats.forEach(m => m.dispose())); if (eu) solta(p);
    }
    casca(b, p) { // gelo e escudo em volta de quem está com o efeito
      const g = p.gelo > 0 && p.preso > 0, e = p.escudo > 0; if (!b.cas && !g && !e) return;
      if (!b.cas) { b.cas = [new T.Mesh(new T.BoxGeometry(1.25, 2.15, 1.15), new T.MeshStandardMaterial({ color: '#9fe6ff', transparent: true, opacity: .5, roughness: .1, depthWrite: false })), new T.Mesh(new T.SphereGeometry(1.25, 20, 14), new T.MeshStandardMaterial({ color: '#ffe14d', transparent: true, opacity: .3, roughness: .1, depthWrite: false }))]; b.cas.forEach(c => { c.position.y = 1.05; b.add(c); }); }
      b.cas[0].visible = g; b.cas[1].visible = e;
    }
    mirar(q) { this.anel.visible = !!q; if (q) { this.anel.position.set(q.x + q.ox, q.y + .05, q.z + q.oz); this.anel.scale.setScalar(1 + Math.sin(performance.now() / 120) * .08); } } // anel no pé de quem vai receber o raio ou a mochila
    atualizar(dt, fim) {
      const m = this.m, tm = this.tema, cu = this.cubos, ra = this.racha; let nc = 0, nr = 0;
      const caixa = (s, c) => { M4.makeScale(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0).setPosition((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2); if (s.rachado) ra.setMatrixAt(nr++, M4); else { cu.setMatrixAt(nc, M4); cu.setColorAt(nc++, COR.set(c)); } };
      if (m.ondas) for (const o of m.ondas) for (const s of o.cels) { if ((s.off && !s.cai) || s.y0 < -7) continue; for (let h = 0; h < s.h; h++) { M4.makeScale(.98, .98, .98).setPosition(s.x0 + .5, s.y0 + h + .5, (s.z0 + s.z1) / 2); if (s.rachado) { if (nr < 260) ra.setMatrixAt(nr++, M4); } else if (nc < 1100) { cu.setMatrixAt(nc, M4); cu.setColorAt(nc++, COR.set(tm.blocos[(o.cor + h) % tm.blocos.length])); } } }
      else for (const s of m.solidos) { if (s.off || (s.piso && !s.tile && s.pisca == null && !(m.tempor && m.tempor.includes(s)))) continue; const a = (Math.round(s.x0) + Math.round(s.z0)) & 1; const ch = s.q > 0 || s.aviso; caixa(s, ch ? '#ff4b4b' : s.tile || s.piso ? tm.chao[a] : tm.blocos[a]); }
      cu.count = nc; ra.count = nr; cu.instanceMatrix.needsUpdate = ra.instanceMatrix.needsUpdate = true; if (cu.instanceColor) cu.instanceColor.needsUpdate = true;
      (this.pg || []).forEach((o, i) => { const g = m.perigos[i]; if (g.t === 'barra') o.rotation.y = -g.a; if (g.t === 'martelo') o.rotation.z = g.ang || 0; if (g.t === 'pa') o.rotation.z = g.a; if (g.t === 'laser') o.position.z = g.z; if (g.t === 'bolas') { o.count = Math.min(40, g.b.length); g.b.forEach((b, k) => { if (k < 40) { M4.makeRotationX(b.z / g.r).setPosition(b.x, g.y, b.z); o.setMatrixAt(k, M4); } }); o.instanceMatrix.needsUpdate = true; } });
      for (const { q, z } of this.setas || []) { q.material.map.offset.x -= z.vx * dt * .25; q.scale.x = z.vx < 0 ? -1 : 1; if (z.vx < 0) q.material.map.offset.x += z.vx * dt * .5; q.material.opacity = Math.min(.8, Math.abs(z.vx) * .5); }
      if (this.gig) for (const g of this.gig) g.pose('acenar', m.t);
      if (this.fx) this.fx.forEach((g, i) => { const f = m.feixes[i]; g.visible = !!f; if (f) g.rotation.y = -f.a; });
      if (this.bb) this.bb.forEach((b, i) => { const q = m.bombas[i]; b.visible = !!q; if (q) b.position.set(q.x, .6 + q.t * 9, q.z); });
      while (this.bananas.length < m.bananas.length) { const b = SO.objCasca(); b.rotation.y = this.bananas.length * 2.3; this.cena.add(b); this.bananas.push(b); }
      this.bananas.forEach((b, i) => { const q = m.bananas[i]; b.visible = !!q; if (q) b.position.set(q.x, q.y + .01, q.z); });
      const cam = this.olho; this.raios = this.raios.filter(g => { g.t -= dt; if (g.t <= 0) { this.cena.remove(g); g.corpo.forEach(a => a.material.dispose()); if (g.nome) g.nome.material.dispose(); return false; } const k = 1 - g.t; if (cam) g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); g.corpo.forEach(a => { a.visible = k < .6 && (k < .2 || Math.floor(k * 22) % 3 > 0); a.position.y = Math.max(0, 1 - k / .07) * 6; }); return true; });
      this.voos = this.voos.filter(v => { v.t += dt; if (v.t >= v.dur) { this.cena.remove(v.o); if (v.o.isSprite) v.o.material.dispose(); if (v.fim) v.fim(); return false; } v.f(v.o, v.t / v.dur); return true; });
      this.bolas = this.bolas.filter(o => { o.t += dt; if (o.t > o.bate) { o.bate = 9; o.vx *= .12; o.vz *= .12; o.vy = 10.5; } if (o.t > 1.3) { this.cena.remove(o); return false; } o.vy -= 20 * dt; const p = o.position; p.x += o.vx * dt; p.z += o.vz * dt; p.y += o.vy * dt; if (p.y < o.y0 && o.vy < 0) { p.y = o.y0; o.vy *= -.6; } if (cam) o.rotation.set(Math.sin(o.t * 13) * .25, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), Math.sin(o.t * 9) * .2); o.scale.setScalar(o.escala * Math.min(1, (1.3 - o.t) * 5)); return true; });
      let n = 0; this.cc = this.cc.filter(c => (c.t -= dt) > 0); for (const c of this.cc) { c.vy -= 16 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const s = c.s * Math.min(1, c.t * 3); M4.makeRotationY(c.t * 6).scale(new T.Vector3(s, s, s)).setPosition(c.x, c.y, c.z); this.cacos.setMatrixAt(n, M4); this.cacos.setColorAt(n++, COR.set(c.cor)); } this.cacos.count = n; this.cacos.instanceMatrix.needsUpdate = true; if (this.cacos.instanceColor) this.cacos.instanceColor.needsUpdate = true;
      this.bon.forEach((b, i) => this.animar(b, m.jog[i], dt, fim));
    }
    animar(b, p, dt) {
      const v = p.vivo && !(p.volta > 0); b.visible = v; b.sombra.visible = false; if (!v) return; b.t += dt;
      if (p.ox || p.oy || p.oz) { const k = Math.exp(-dt * 9); p.ox *= k; p.oy *= k; p.oz *= k; } b.position.set(p.x + p.ox, p.y + p.oy, p.z + p.oz); let d = p.dir - b.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); b.dir += d * Math.min(1, dt * 14); b.rotation.y = b.dir;
      const sp = Math.hypot(p.vx, p.vz);
      if (p.chegou || (this.m.fim && (this.m.cfg.times ? p.time === this.m.ganhou : p.pos === 1))) b.pose(p.anim, b.t); else if (p.acao) { b.hab = p.hab; b.pose(p.acao, SO.duracao(p.acao) - p.acaoT); } else if (p.caido > 0) b.pose('caido', b.t); else if (p.preso > 0) b.pose('preso', b.t); else if (p.stun > 0) b.pose(p.chao ? 'tonto' : 'caido', b.t); else if (p.dashT > 0) b.pose('dash', b.t); else if (!p.chao) b.pose('ar', b.t); else if (sp > .4) b.pose('correr', b.t, Math.min(1, sp / 4)); else b.pose('parado', b.t);
      b.placa.visible = !(b.meu && p.acao); // a minha plaquinha sai da frente para a habilidade aparecer
      this.mochila(b, p, dt); this.casca(b, p);
      if (b.seta) { b.seta.position.y = 3.5 + Math.sin(b.t * 5) * .1; b.seta.rotation.y = b.t * 2; }
      let y = null; for (const s of this.m.perto(p)) if (p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1 && s.y1 <= p.y + .1 && (y === null || s.y1 > y)) y = s.y1; if (y !== null) { b.sombra.visible = true; b.sombra.position.set(p.x + p.ox, y + .03, p.z + p.oz); }
    }
    mochila(b, p, dt) { // caindo, ou em cima de quem está achatado
      const f = this.m.mochilas.length && this.m.mochilas.find(x => x.q === p), chata = p.achatado > 0, cai = f && f.t > 0;
      b.ach = Math.max(0, Math.min(1, (b.ach || 0) + (chata ? 9 : -6) * dt)); if (b.ach) b.achatar(b.ach);
      if (f && (!b.moc || b.moc.de !== f.de)) { if (b.moc) b.remove(b.moc); b.moc = SO.objMochila(f.de.nome); b.moc.de = f.de; b.add(b.moc); }
      if (b.moc) { b.moc.visible = !!(cai || chata || f); b.moc.position.y = cai ? 2 + Math.pow(f.t / SO.MOCHILA.queda, .6) * 5 : 2 - 1.27 * b.ach; }
    }
    camera(cam, p, o, dt) { // câmera atrás do jogador
      this.olho = cam; const m = this.m, retr = cam.aspect < .9, dist = (retr ? 10.5 : 8.2) + (m.W > 10 ? 1 : 0), a = o.yaw, t = o.pitch; cam.fov = retr ? 62 : 52; cam.updateProjectionMatrix();
      const ax = m.ondas ? p.x * .8 + m.W / 2 * .2 : p.x, al = o.al || (o.al = new T.Vector3(ax, p.y, p.z)), k = 1 - Math.exp(-dt * 9); al.x += (ax - al.x) * k; al.y += (Math.max(p.y, -3) - al.y) * k * .6; al.z += (p.z - al.z) * k;
      cam.position.set(al.x + Math.sin(a) * Math.cos(t) * dist, al.y + 1.5 + Math.sin(t) * dist, al.z + Math.cos(a) * Math.cos(t) * dist); cam.lookAt(al.x - Math.sin(a) * 1.6, al.y + 1.3, al.z - Math.cos(a) * 1.6);
      if (this.sol.castShadow) { this.sol.position.set(al.x + 6, al.y + 14, al.z + 5); this.sol.target.position.set(al.x, al.y, al.z - 3); }
    }
    destruir() { this.lixo.forEach(t => t.dispose()); this.cena.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }
  }
  SO.Cena = Cena;
})();

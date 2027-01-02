/* CENA REAL: a partida com cenário 3D (js/cenario.js), só nos mapas com "real" em SO.MAPAS. Os outros usam js/cena.js. */
(function () {
  const T = THREE, sorte = SO.sorte;
  const gBox = new T.BoxGeometry(1, 1, 1), M4 = new T.Matrix4(), COR = new T.Color(), Z0 = new T.Matrix4().makeScale(0, 0, 0);
  const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const texRacha = lona(128, 128, (g, w) => { g.fillStyle = '#c9a374'; g.fillRect(0, 0, w, w); g.fillStyle = '#f3d6a8'; g.fillRect(6, 6, 116, 116); g.strokeStyle = '#4a2c12'; g.lineWidth = 6; g.lineJoin = 'round'; for (const l of [[64, 0, 54, 30, 74, 52, 58, 78, 70, 100, 60, 128], [74, 52, 104, 40, 128, 50], [58, 78, 28, 70, 0, 84], [54, 30, 26, 18]]) { g.beginPath(); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke(); } });
  const texSombra = lona(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,20,.5)'); r.addColorStop(1, 'rgba(0,0,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const luzes = (cena, l = ['#ffffff', '#8d86a8', 1.7, '#fff4dd', 2.1]) => { cena.add(new T.HemisphereLight(l[0], l[1], l[2])); const s = new T.DirectionalLight(l[3], l[4]); s.position.set(6, 14, 9); cena.add(s, s.target); return s; };
  const basico = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o)), fosco = c => new T.MeshStandardMaterial({ color: c, roughness: .6 });

  function plaquinha(nome, cor, po) { // nome em cima; carinha e nome da patente embaixo
    const p = SO.patente(po), t = lona(256, 104, (g) => {
      g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,20,60,.9)'; g.textAlign = 'center'; g.font = '700 34px "Lilita One", Arial'; g.lineWidth = 9; g.strokeText(nome, 128, 26, 240); g.fillStyle = cor || '#fff'; g.fillText(nome, 128, 26, 240);
      g.font = '700 27px "Lilita One", Arial'; const w = g.measureText(p[0]).width, x = 128 - (w + 50) / 2; g.drawImage(SO.caraPatente(po), x, 52, 44, 44); g.textAlign = 'left'; g.lineWidth = 8; if (p[0] === SO.PATENTES.at(-1)[0]) g.strokeStyle = '#000'; g.strokeText(p[0], x + 50, 76); g.fillStyle = p === SO.PATENTES.at(-1) ? '#ff4a50' : p[2]; g.fillText(p[0], x + 50, 76);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false })); s.scale.set(2.5, 1.0156, 1); return s;
  }

  class CenaReal {
    constructor(mundo, temaId) {
      const m = this.m = mundo, tm = this.tema = SO.TEMAS_REAIS[temaId] || SO.TEMAS_REAIS.otto, c = this.cena = new T.Scene(), tx = this.tx = SO.texturas(SO.TEMAS_REAIS[temaId] ? temaId : 'otto'); c.background = new T.Color(tm.ceu[1]); this.lixo = [];
      c.fog = new T.Fog(tm.ceu[1], ...(tm.nevoa || [45, 150])); this.cheio = m.jog.length > 14;
      const s = this.sol = luzes(c, tm.luz); if (!this.cheio) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 45 }); s.shadow.bias = -.002; }
      const inst = (n, mat) => { const i = new T.InstancedMesh(gBox, mat, n); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; i.count = 0; c.add(i); return i; };
      const liso = temaId === 'gelo' ? .22 : .8; this.piso = inst(1600, SO.uvDoMundo(new T.MeshStandardMaterial({ map: tx.chao, roughness: liso }))); this.cubos = inst(1100, SO.uvDoTamanho(new T.MeshStandardMaterial(Object.assign({ map: tx.bloco, roughness: temaId === 'gelo' ? .2 : .5 }, tx.brasa ? { emissive: '#ff5a10', emissiveIntensity: 1.5, emissiveMap: tx.brasa } : {})))); this.lajes = inst(260, new T.MeshStandardMaterial({ map: tx.laje, roughness: liso })); this.racha = inst(260, SO.uvDoTamanho(new T.MeshStandardMaterial({ map: texRacha, roughness: .8 })));
      this.cacos = inst(160, new T.MeshStandardMaterial({ roughness: .6 })); this.cacos.castShadow = false; this.cc = [];
      this.estaticos(); this.fundo = new SO.Cenario(this, SO.TEMAS_REAIS[temaId] ? temaId : 'otto', m.cfg.id || m.cfg.nome || 'x');
      this.bon = m.jog.map(p => {
        const b = new SO.Boneco(p.skinD); b.nome = p.nome; b.meu = !p.bot && !p.remoto; b.extra = p.animD && p.animD.passos ? { [p.anim]: (k, t) => k.poseCriada(p.animD.passos, t) } : null; c.add(b);
        b.placa = plaquinha(p.nome, p.bot && p.time == null ? null : p.cor, p.po); b.placa.position.y = 2.72; b.add(b.placa); this.lixo.push(b.placa.material.map);
        if (!p.bot) { const s = new T.Mesh(new T.ConeGeometry(.24, .42, 4).rotateX(Math.PI), basico(p.cor || '#ffe14d')); b.add(s); b.seta = s; }
        const so = b.sombra = new T.Mesh(new T.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false })); c.add(so); b.t = Math.random() * 9; b.dir = p.dir; return b;
      });
      this.bananas = []; this.raios = []; this.bolas = []; this.voos = [];
      const an = this.anel = new T.Mesh(new T.RingGeometry(.55, .75, 28).rotateX(-Math.PI / 2), basico('#ffe14d', { transparent: true, opacity: .9, depthWrite: false })); an.visible = false; c.add(an);
    }
    zona(z) {
      const c = this.cena, w = z.x1 - z.x0, l = z.z1 - z.z0, mx = (z.x0 + z.x1) / 2, mz = (z.z0 + z.z1) / 2, chapa = (mat, y = .02) => { const q = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2), mat); q.position.set(mx, z.y + y, mz); q.receiveShadow = true; c.add(q); return q; };
      if (z.t === 'gelo') { const m = new T.MeshStandardMaterial({ color: '#bfe9ff', roughness: .08, transparent: true, opacity: .42, depthWrite: false }); return chapa(m); }
      if (z.t === 'agua' || z.t === 'mare') return chapa(SO.liquido('#1c9fe0', '#f0ffff', { escala: .3, f: .6, vz: z.vz || 0, mat: { transparent: true, opacity: z.t === 'mare' ? .5 : .82, depthWrite: false } }));
      if (z.t === 'tinta') { const k = (this.nt = (this.nt || 0) + 1), cor = ['#d63bd0', '#1bb6e8', '#ff7a1a', '#37c94f'][k % 4]; const t = lona(256, 256, (g) => { const r = SO.semente('t' + k); g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = 92 + 24 * Math.sin(a * 5 + k) * Math.sin(a * 2 + 1); g.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.fill(); for (let i = 0; i < 14; i++) { const a = r() * 6.3, d = 96 + r() * 24; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 3 + r() * 9, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 62, 3.5, 4.6); g.stroke(); }); this.lixo.push(t); return chapa(new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .15, depthWrite: false })); }
      if (z.t === 'mola') { const t = lona(256, 64, (g, W, H) => { g.fillStyle = '#20263c'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; for (let i = 0; i < W; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); } for (let i = 0; i < H; i += 8) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } g.strokeStyle = '#ff4f9a'; g.lineWidth = 14; g.strokeRect(3, 3, W - 6, H - 6); g.fillStyle = '#ffe14d'; for (let i = 0; i < 4; i++) { const x = 42 + i * 58; g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 18, 34); g.lineTo(x + 7, 34); g.lineTo(x + 7, 50); g.lineTo(x - 7, 50); g.lineTo(x - 7, 34); g.lineTo(x - 18, 34); g.fill(); } }); this.lixo.push(t); return chapa(new T.MeshStandardMaterial({ map: t, roughness: .6 })); }
      if (z.t === 'rolo') { // troncos de verdade, girando para o lado que empurram
        const r = .4, n = Math.round(w / (r * 2)), p = new SO.Pintor(), L = l * .97, a = new T.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2); p.poe(a, '#8a5a30', 0, 0, 0, r, r, L); for (let i = 0; i < 5; i++) { const q = i * 1.257; p.poe('cx', '#5f3a1c', Math.cos(q) * r * .97, Math.sin(q) * r * .97, 0, .06, .06, L * .9, 0, 0, q); } for (const s of [-1, 1]) { p.poe(a, '#e6bf86', 0, 0, s * L / 2, r * .86, r * .86, .03); p.poe(a, '#b98a50', 0, 0, s * (L / 2 + .01), r * .45, r * .45, .03); }
        const g = p.malha().geometry, t = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), n); t.frustumCulled = false; t.receiveShadow = true; c.add(t); (this.rolos = this.rolos || []).push({ t, n, r, x0: z.x0, w: w / n, y: z.y - r + .02, z: mz, v: -z.vx / r }); return;
      }
      if (z.t === 'vento') { // ventilador ao lado e riscos de ar
        const d = Math.sign(z.vx), x = d > 0 ? z.x0 - 1.3 : z.x1 + 1.3, p = new SO.Pintor(), f = fosco('#39415e'); for (const [y, h] of [[-1, 2.6]]) { const b = new T.Mesh(new T.BoxGeometry(.9, h, .9), f); b.position.set(x, z.y + y, mz); c.add(b); } const o = new T.Mesh(new T.TorusGeometry(1.25, .16, 8, 24).rotateY(Math.PI / 2), fosco('#ff7a1a')); o.position.set(x, z.y + 1.5, mz); c.add(o);
        for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2; p.poe('cx', '#eef4ff', 0, Math.cos(q) * .6, Math.sin(q) * .6, .08, .95, .42, q, .5); } p.poe('es', '#1478ff', 0, 0, 0, .24); const e = p.malha(); e.position.copy(o.position); c.add(e);
        const s = new T.InstancedMesh(gBox, basico('#ffffff', { transparent: true, opacity: .5, depthWrite: false }), 12); s.frustumCulled = false; c.add(s); (this.ventos = this.ventos || []).push({ e, s, z, d }); chapa(basico('#ffffff', { transparent: true, opacity: .16, depthWrite: false }));
      }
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
      for (const s of m.solidos) if (!s.f && !s.tile && !s.rachado && s.pisca == null && !(m.tempor && m.tempor.includes(s))) { if (s.piso && !s.rolo) this.ladrilho(s, 2, ...t.chao); }
      for (const z of m.zonas) this.zona(z);
      if (m.corrida) {
        const g = lona(128, 32, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } }), q = new T.Mesh(new T.PlaneGeometry(8, 1.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: g })); q.position.set(4, m.yFim + .02, m.chegada); c.add(q);
const ch = lona(512, 96, (g, w, h) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 6; y++) { g.fillStyle = (x + y) % 2 ? '#15161a' : '#fff'; g.fillRect(x * 16, y * 16, 16, 16); } g.fillStyle = '#ff7a1a'; g.beginPath(); g.roundRect(118, 8, 276, 80, 18); g.fill(); g.font = '62px "Lilita One", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('CHEGADA', 256, 51); }); this.lixo.push(g, ch);
        const f = new T.Mesh(new T.BoxGeometry(9.4, 1.76, .3), new T.MeshBasicMaterial({ map: ch })); f.position.set(4, m.yFim + 4.6, m.chegada); c.add(f); const p = new SO.Pintor(); for (const x of [-.4, 8.4]) { for (let k = 0; k < 8; k++) p.poe('ci', k % 2 ? '#ffffff' : '#ff7a1a', x, m.yFim + .1 + k * .7, m.chegada, .3, .7, .3); p.poe('es', '#ffd633', x, m.yFim + 5.7, m.chegada, .45); } c.add(p.malha());
      }
      this.pg = m.perigos.map(g => {
        let o; const P = new SO.Pintor(), lat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45 }), deita = new T.CylinderGeometry(1, 1, 1, 14).rotateZ(Math.PI / 2);
        if (g.t === 'barra') { const n = 10; for (let k = 0; k < n; k++) P.poe(deita, k % 2 ? '#ffffff' : '#ff3d5e', (k - n / 2 + .5) * g.l * 2 / n, 0, 0, g.l * 2 / n, .24, .24); for (const s of [-1, 1]) P.poe('es', '#ffd633', s * g.l, 0, 0, .33); P.poe('ci', ['#2b3350', '#56627e'], 0, -.1, 0, .55, .75, .55); P.poe('es', '#ffd633', 0, .32, 0, .4, .25, .4); o = P.malha(lat); o.castShadow = true; o.position.set(g.x, g.y, g.z); }
        if (g.t === 'martelo') { P.poe('ci', ['#9a6a3a', '#c48b52'], 0, -g.l / 2, 0, .1, g.l, .1); P.poe(deita, ['#b87333', '#e6a65c'], 0, -g.l, 0, 1.5, .78, .78); for (const s of [-.62, .62]) P.poe(deita, '#5a6684', s, -g.l, 0, .22, .84, .84); o = P.malha(lat); o.castShadow = true; o.position.set(g.x, g.y, g.z); const v = new SO.Pintor(); v.poe('cx', '#ff7a1a', g.x, g.y, g.z, 9.4, .34, .34); for (const x of [-.55, 8.55]) for (let k = 0; k < 9; k++) v.poe('cx', k % 2 ? '#ffffff' : '#1478ff', x, g.y - .3 - k * .95, g.z, .36, .95, .36); c.add(v.malha()); }
        if (g.t === 'pa') { for (let k = 0; k < g.n; k++) { const a = k * Math.PI * 2 / g.n, s = Math.sin(a), q = Math.cos(a); P.poe('cx', '#8a5a30', s * g.l * .5, -q * g.l * .5, 0, .16, g.l, .16, 0, 0, a); P.poe('cx', k % 2 ? '#ffffff' : '#ff7a1a', s * g.l * .58 + q * .24, -q * g.l * .58 + s * .24, 0, .62, g.l * .8, .09, 0, 0, a); } P.poe('ci', '#ffd633', 0, 0, 0, .42, .5, .42, Math.PI / 2); o = P.malha(lat); o.castShadow = true; o.position.set(g.x, g.y, g.z); const v = new SO.Pintor(); for (const x of [-.6, 8.6]) v.poe('fu', ['#b9763f', '#e8b06f'], x, g.y - 2.6, g.z - .5, .32, 6.4, .32); v.poe('cx', '#b9763f', 4, g.y, g.z - .55, 9.6, .36, .36); c.add(v.malha()); }
        if (g.t === 'laser') { o = new T.Group(); for (const [r, op] of [[.05, 1], [.15, .3]]) o.add(new T.Mesh(new T.CylinderGeometry(r, r, g.x1 - g.x0, 8).rotateZ(Math.PI / 2), basico('#ff2448', { transparent: true, opacity: op }))); o.position.set(4, g.y, g.z); }
        if (g.t === 'bolas') { o = new T.InstancedMesh(g.grande ? new T.IcosahedronGeometry(g.r, 1) : new T.SphereGeometry(g.r, 16, 12), new T.MeshStandardMaterial({ flatShading: !!g.grande, color: this.tema === SO.TEMAS_REAIS.lava ? '#ff5a1c' : g.grande ? '#8d7a6a' : '#2b2f45', roughness: .5, emissive: this.tema === SO.TEMAS_REAIS.lava ? '#8a1c00' : '#000' }), 40); o.castShadow = true; o.frustumCulled = false; if (!g.grande) { for (const x of [1.5, 4, 6.5]) { P.poe('ci', ['#23283d', '#4b5678'], x, g.y + .25, g.z + .1, .52, 1.7, .52, Math.PI / 2); P.poe('ci', '#ff7a1a', x, g.y + .25, g.z + .92, .62, .22, .62, Math.PI / 2); for (const s of [-1, 1]) P.poe(deita, '#8a5a30', x + s * .62, g.y - .1, g.z - .2, .14, .42, .42); } c.add(P.malha(lat)); } }
        c.add(o); return o;
      });
      if (m.feixes) this.fx = [0, 1].map(() => { const g = new T.Group(); for (const [r, op] of [[.06, 1], [.18, .3]]) g.add(new T.Mesh(new T.CylinderGeometry(r, r, 20, 8).rotateZ(Math.PI / 2), basico('#ff2448', { transparent: true, opacity: op }))); g.visible = false; g.position.set(8, .4, 8); c.add(g); return g; });
      if (m.feixes) { const p = new T.Mesh(new T.CylinderGeometry(.45, .6, 1, 16), fosco('#30344d')); p.position.set(8, .3, 8); c.add(p); }
      if (m.bombas) this.bb = Array.from({ length: 12 }, () => { const b = new T.Mesh(new T.SphereGeometry(.6, 16, 12), fosco('#23252d')); b.visible = false; c.add(b); return b; });
    }
    atualizar(dt, fim) {
      const m = this.m, tm = this.tema, cu = this.cubos, ra = this.racha; const lj = this.lajes; let nc = 0, nr = 0, nl = 0;
      const caixa = (s, c) => { M4.makeScale(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0).setPosition((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2); if (s.rachado) ra.setMatrixAt(nr++, M4); else if (s.piso || s.plat) { if (nl < 260) { lj.setMatrixAt(nl, M4); lj.setColorAt(nl++, COR.set(c)); } } else { cu.setMatrixAt(nc, M4); cu.setColorAt(nc++, COR.set(c)); } };
      if (m.ondas) for (const o of m.ondas) for (const s of o.cels) { if ((s.off && !s.cai) || s.y0 < -7) continue; for (let h = 0; h < s.h; h++) { M4.makeScale(.98, .98, .98).setPosition(s.x0 + .5, s.y0 + h + .5, (s.z0 + s.z1) / 2); if (s.rachado) { if (nr < 260) ra.setMatrixAt(nr++, M4); } else if (nc < 1100) { cu.setMatrixAt(nc, M4); cu.setColorAt(nc++, COR.set(tm.blocos[(o.cor + h) % tm.blocos.length])); } } }
      else for (const s of m.solidos) { if (s.off || (s.piso && !s.tile && s.pisca == null && !(m.tempor && m.tempor.includes(s)))) continue; const a = (Math.round(s.x0) + Math.round(s.z0)) & 1; const ch = s.q > 0 || s.aviso; caixa(s, ch ? '#ff4b4b' : s.tile || s.piso || s.plat ? tm.chao[a] : tm.blocos[a]); }
      lj.count = nl; if (nl) { lj.instanceMatrix.needsUpdate = true; if (lj.instanceColor) lj.instanceColor.needsUpdate = true; }
      cu.count = nc; ra.count = nr; cu.instanceMatrix.needsUpdate = ra.instanceMatrix.needsUpdate = true; if (cu.instanceColor) cu.instanceColor.needsUpdate = true;
      (this.pg || []).forEach((o, i) => { const g = m.perigos[i]; if (g.t === 'barra') o.rotation.y = -g.a; if (g.t === 'martelo') o.rotation.z = g.ang || 0; if (g.t === 'pa') o.rotation.z = g.a; if (g.t === 'laser') o.position.z = g.z; if (g.t === 'bolas') { o.count = Math.min(40, g.b.length); g.b.forEach((b, k) => { if (k < 40) { M4.makeRotationX(b.z / g.r).setPosition(b.x, g.y, b.z); o.setMatrixAt(k, M4); } }); o.instanceMatrix.needsUpdate = true; } });
      for (const q of this.rolos || []) { for (let k = 0; k < q.n; k++) { M4.makeRotationZ(m.t * q.v + k).setPosition(q.x0 + (k + .5) * q.w, q.y, q.z); q.t.setMatrixAt(k, M4); } q.t.instanceMatrix.needsUpdate = true; }
      for (const q of this.ventos || []) { q.e.rotation.x += dt * 16; for (let k = 0; k < 12; k++) { const z = q.z, u = (m.t * (.7 + k % 3 * .2) + k * .37) % 1; M4.makeScale(.9, .03, .05).setPosition(q.d > 0 ? z.x0 + u * 8 : z.x1 - u * 8, z.y + .35 + (k % 4) * .5, z.z1 - (k + .5) / 12 * (z.z1 - z.z0)); q.s.setMatrixAt(k, M4); } q.s.instanceMatrix.needsUpdate = true; }
      if (this.al) this.fundo.atualizar(this.tv = (this.tv || 0) + dt, dt, this.al);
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
    camera(cam, p, o, dt) { // câmera atrás do jogador
      this.olho = cam; const m = this.m, retr = cam.aspect < .9, dist = (retr ? 10.5 : 8.2) + (m.W > 10 ? 1 : 0), a = o.yaw, t = o.pitch; cam.fov = retr ? 62 : 52; cam.updateProjectionMatrix();
      const ax = m.ondas ? p.x * .8 + m.W / 2 * .2 : p.x, al = o.al || (o.al = new T.Vector3(ax, p.y, p.z)), k = 1 - Math.exp(-dt * 9); al.x += (ax - al.x) * k; al.y += (Math.max(p.y, -3) - al.y) * k * .6; al.z += (p.z - al.z) * k; this.al = al; this.fundo.dome.position.set(al.x, this.fundo.g, al.z);
      cam.position.set(al.x + Math.sin(a) * Math.cos(t) * dist, al.y + 1.5 + Math.sin(t) * dist, al.z + Math.cos(a) * Math.cos(t) * dist); cam.lookAt(al.x - Math.sin(a) * 1.6, al.y + 1.3, al.z - Math.cos(a) * 1.6);
      if (this.sol.castShadow) { this.sol.position.set(al.x + 6, al.y + 14, al.z + 5); this.sol.target.position.set(al.x, al.y, al.z - 3); }
    }
    destruir() { this.lixo.forEach(t => t.dispose()); this.fundo.limpar(); this.cena.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); }); }
  }
  // o que não muda (efeitos, habilidades, bonecos) vem da cena comum
  for (const k of Object.getOwnPropertyNames(SO.Cena.prototype)) if (!Object.hasOwn(CenaReal.prototype, k)) CenaReal.prototype[k] = SO.Cena.prototype[k];
  SO.CenaReal = CenaReal;
})();

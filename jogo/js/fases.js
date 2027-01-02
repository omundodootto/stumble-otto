/* FASES: pistas de corrida montadas por pedaços e arenas de sobrevivência. */
(function () {
  const { lim, sorte, Mundo } = SO, R = SO.FISICA.raio;
  const LARG = 8;
  function semente(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  SO.semente = semente;

  /* m = mundo, z = início (anda para -z), y = altura, r = sorteio, f = dificuldade. Devolve [comprimento, subida] */
  const P = {
    plano(m, z, y) { m.chao(0, LARG, z - 6, z, y); return [6, 0]; },
    buracos(m, z, y, r) { for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : 0; m.chao(d, LARG - 1 + d, z - 1.4 - 1.9 - i * 3.3, z - 1.4 - i * 3.3, y); } return [14.6, 0]; },
    giro(m, z, y, r, f) { m.chao(0, LARG, z - 10, z, y); m.perigos.push({ t: 'barra', x: 4, z: z - 5, y: y + 0.45, l: 3.9, v: (r() < 0.5 ? 1 : -1) * (1.3 + r() * 0.5) * f, a: r() * 6 }); return [10, 0]; },
    martelo(m, z, y, r, f) { m.chao(1, LARG - 1, z - 12, z, y); for (let i = 0; i < 2; i++) m.perigos.push({ t: 'martelo', x: 4, y: y + 6, z: z - 3.5 - i * 5, l: 5, v: 1.9 * f, a: i * 1.7 + r() }); return [12, 0]; },
    canhao(m, z, y, r, f) { m.chao(0, LARG, z - 14, z, y); m.perigos.push({ t: 'bolas', z: z - 14, fim: z, y: y + 0.5, r: 0.5, v: 6 * f, cada: 1.1, px: 0.4, b: [], r0: r }); return [14, 0]; },
    rochas(m, z, y, r, f) { m.chao(0, LARG, z - 14, z, y); m.perigos.push({ t: 'bolas', z: z - 14, fim: z, y: y + 1, r: 1, v: 4.6 * f, cada: 1.7, px: 0.4, b: [], r0: r, grande: 1 }); return [14, 0]; },
    empurra(m, z, y, r, f) {
      m.chao(0, LARG, z - 12, z, y);
      for (let i = 0; i < 3; i++) { const e = i % 2, a = r() * 6; m.movel({ x0: 0, x1: 4, y0: y, y1: y + 2.2, z0: z - 4 - i * 3.3, z1: z - 2.8 - i * 3.3 }, t => ({ x: (e ? 5.5 : -1.5) + Math.sin(t * 1.5 * f + a) * 2.4, y, z: z - 4 - i * 3.3 })); } return [12, 0];
    },
    plataforma(m, z, y, r, f) {
      for (let i = 0; i < 2; i++) { const a = r() * 6; m.movel({ x0: 0, x1: 3.4, y0: y - 0.6, y1: y, z0: z - 3.7 - i * 4.1, z1: z - 1.2 - i * 4.1, plat: 1 }, t => ({ x: 2.3 + Math.sin(t * 0.9 * f + a) * 2.2, y: y - 0.6, z: z - 3.7 - i * 4.1 })); } return [9.1, 0];
    },
    escada(m, z, y) { for (let i = 1; i <= 3; i++) m.chao(0, LARG, z - i * 2.4, z - (i - 1) * 2.4, y + i, 1 + i); return [7.2, 3]; },
    gelo(m, z, y, r) { m.chao(1, LARG - 1, z - 12, z, y); m.zona(1, LARG - 1, z - 12, z, y, { t: 'gelo' }); for (let i = 0; i < 3; i++) { const x = 1 + r() * 4; m.bloco(x, x + 2, y, y + 1, z - 4.5 - i * 3, z - 3.5 - i * 3); } return [12, 0]; },
    escorrega(m, z, y, r) {
      for (let i = 0; i < 4; i++) { const b = 1 + (r() * 2 | 0) * 3; if (i % 2) { m.chao(0, b, z - i * 4 - 4, z - i * 4, y); m.chao(b + 2, LARG, z - i * 4 - 4, z - i * 4, y); } else m.chao(0, LARG, z - i * 4 - 4, z - i * 4, y); }
      m.zona(0, LARG, z - 16, z, y, { t: 'agua', vz: -3.5 }); return [16, 0];
    },
    lasers(m, z, y, r, f) { m.chao(0, LARG, z - 12, z, y); for (let i = 0; i < 3; i++) m.perigos.push({ t: 'laser', x0: 0, x1: LARG, z: z - 2.8 - i * 3.3, y: y + 0.4, amp: i === 1 ? 1 : 0, zb: z - 2.8 - i * 3.3, v: 1.2 * f }); return [12, 0]; },
    rolos(m, z, y, r, f) { for (let i = 0; i < 4; i++) { const a = z - i * 2.6; m.chao(0, LARG, a - 2.6, a, y).rolo = 1; m.zona(0, LARG, a - 2.6, a, y, { t: 'rolo', vx: (i % 2 ? 1 : -1) * 2.6 * f }); } return [10.4, 0]; },
    portas(m, z, y, r) { m.chao(0, LARG, z - 9, z, y); const boa = r() * 4 | 0, b2 = (boa + 1 + (r() * 3 | 0)) % 4; for (let i = 0; i < 4; i++) m.bloco(i * 2, i * 2 + 2, y, y + 3, z - 6, z - 5, i === boa || i === b2); return [9, 0]; },
    azulejos(m, z, y, r) { for (let l = 0; l < 4; l++) { const a = r() * 4 | 0; for (let c = 0; c < 4; c++) { const s = m.chao(c * 2, c * 2 + 2, z - l * 2.2 - 2.2, z - l * 2.2, y, 0.5); s.piso = 1; s.falso = c !== a && c !== (a + 2) % 4; if (s.falso) { s.pisou = (p, longe) => { if (!s.q) { s.q = 0.18; m.ev.push({ t: 'quebra', x: c * 2 + 1, y, z: (s.z0 + s.z1) / 2 }, { t: 'pisou', s, longe }); } }; m.tempor.push(s); } } } return [8.8, 0]; },
    vira(m, z, y, r, f) { for (let l = 0; l < 4; l++) for (let c = 0; c < 4; c++) { const s = m.chao(c * 2, c * 2 + 2, z - l * 2.4 - 2.4, z - l * 2.4, y, 0.5); s.piso = 1; s.pisca = (c + l) % 2 ? 0 : Math.PI; s.pv = 1.5 * f; m.tempor.push(s); } return [9.6, 0]; },
    tinta(m, z, y, r) { m.chao(0, LARG, z - 12, z, y); for (let i = 0; i < 4; i++) { const x = r() * 4.5; m.zona(x, x + 3.5, z - 3 - i * 2.8, z - 0.8 - i * 2.8, y, { t: 'tinta' }); } m.perigos.push({ t: 'barra', x: 4, z: z - 6, y: y + 0.45, l: 3.8, v: 1, a: 0 }); return [12, 0]; },
    elastico(m, z, y) { m.chao(0, LARG, z - 3, z, y); m.zona(0, LARG, z - 3, z - 1.2, y, { t: 'mola', dz: -7.4 }); return [8, 0]; },
    /* caminho estreito em zigue-zague */
    ponte(m, z, y, r) { let c = 3; for (let i = 0; i < 4; i++) { const n = lim(c + (r() < 0.5 ? -2 : 2), 1, 5); m.chao(c, c + 2, z - i * 3.4 - 3.4, z - i * 3.4, y, 0.6).ponte = 1; if (i < 3) { m.chao(Math.min(c, n), Math.max(c, n) + 2, z - i * 3.4 - 3.4, z - i * 3.4 - 1.6, y, 0.6).ponte = 1; c = n; } } return [13.6, 0]; },
    /* pedras soltas: duas por fileira, sempre com uma ao alcance */
    pedras(m, z, y, r) { let c = 3; for (let i = 0; i < 5; i++) { c = lim(c + (r() * 5 | 0) - 2, 0, 6); const o = c > 3 ? c - 3 - (r() * (c - 2) | 0) : c + 3 + (r() * (4 - c) | 0), z1 = z - 1.2 - i * 3.1; for (const x of [c, lim(o, 0, 6)]) m.chao(x, x + 2, z1 - 1.9, z1, y, 0.9).ponte = 1; } return [15.7, 0]; },
    /* ventiladores que empurram para o lado */
    vento(m, z, y, r, f) { m.chao(0, LARG, z - 12, z, y); let d = r() < 0.5 ? 1 : -1; for (let i = 0; i < 2; i++, d = -d) m.zona(0, LARG, z - 5.6 - i * 5.8, z - 0.6 - i * 5.8, y, { t: 'vento', vx: d * 3 * f }); for (let i = 0; i < 2; i++) { const x = 1 + (r() * 4 | 0); m.bloco(x, x + 2, y, y + 1, z - 4 - i * 5.8, z - 3 - i * 5.8); } return [12, 0]; },
    /* pás de cata-vento que varrem a passagem */
    catavento(m, z, y, r, f) { m.chao(0, LARG, z - 11, z, y); for (let i = 0; i < 2; i++) m.perigos.push({ t: 'pa', x: 4, y: y + 4.3, z: z - 3.4 - i * 4.6, l: 4, n: 3, v: (i ? -1 : 1) * 0.95 * f, a: r() * 6 }); return [11, 0]; },
    cimabaixo(m, z, y, r, f) { m.chao(0, LARG, z - 11, z, y); for (let i = 0; i < 2; i++) { const a = r() * 6; m.movel({ x0: 0, x1: LARG, y0: y, y1: y + 0.9, z0: z - 4.3 - i * 4, z1: z - 3.5 - i * 4 }, t => ({ x: 0, y: y + 1.4 + Math.sin(t * 1.7 * f + a) * 1.4, z: z - 4.3 - i * 4 })); } return [11, 0]; }
  };
  SO.PEDACOS = Object.keys(P);

  class Corrida extends Mundo {
    montar() {
      const c = this.cfg, r = semente(c.id || c.nome), f = c.vel || 1; this.corrida = true; this.W = LARG; this.tempor = []; this.segs = []; this.nCheg = 0;
      this.tempo = c.tempo || 300;
      let z = 6, y = 0; this.chao(0, LARG, -2, 6, 0); z = -2;
      for (const n of c.p) { const [l, dy] = P[n](this, z, y, r, f); this.segs.push({ n, z0: z, z1: z - l, y }); z -= l; y += dy; this.chao(0, LARG, z - 2.6, z, y); this.segs.push({ n: 'plano', z0: z, z1: z - 2.6, y, chk: 1 }); z -= 2.6; }
      this.chao(0, LARG, z - 9, z, y); this.chegada = z - 2; this.yFim = y; this.segs.push({ n: 'plano', z0: z, z1: z - 9, y });
      SO.sortearBots(this.jog.filter(p => p.bot), c); this.jog.forEach(p => { if (p.bot) Object.assign(p.ia, { faixa: sorte(1.4, 6.6), nivel: SO.mistura(0.5, 0.97, p.ia.h), t: 0 }); });
    }
    chao(x0, x1, z0, z1, y, alt = 1) { const s = { x0, x1, z0, z1, y1: y, y0: y - alt, piso: 1 }; this.solidos.push(s); return s; }
    bloco(x0, x1, y0, y1, z0, z1, rachado) { const s = { x0, x1, y0, y1, z0, z1, rachado: !!rachado }; this.solidos.push(s); return s; }
    movel(s, f) { s.f = f; s.lx = s.x1 - s.x0; s.ly = s.y1 - s.y0; s.lz = s.z1 - s.z0; this.solidos.push(s); this.moveis.push(s); this.porS(s, f(0)); }
    porS(s, q) { s.mx = q.x - s.x0; s.my = q.y - s.y0; s.mz = q.z - s.z0; s.x0 = q.x; s.x1 = q.x + s.lx; s.y0 = q.y; s.y1 = q.y + s.ly; s.z0 = q.z; s.z1 = q.z + s.lz; }
    zona(x0, x1, z0, z1, y, o) { this.zonas.push(Object.assign({ x0, x1, z0, z1, y }, o)); }
    nascer(p, i) { p.x = 1 + (i % 6) * 1.2; p.z = 0.2 + Math.floor(i / 6) * 1.5; p.y = 0; p.chao = true; p.dir = Math.PI; p.chk = { x: 4, y: 0, z: 0 }; }
    renascer(p) { const c = p.chk; p.x = lim(c.x + sorte(-2, 2), 1, 7); p.y = c.y + 0.5; p.z = c.z; p.vx = p.vy = p.vz = 0; p.volta = 0; p.imune = 0.8; p.dir = Math.PI; }
    checarFim() { }
    atualizar(dt) {
      const t = this.t; this.yMorte = -7;
      for (const s of this.moveis) this.porS(s, s.f(t));
      for (const s of this.tempor) { if (s.q > 0) { s.q -= dt; if (s.q <= 0) { s.off = true; s.q = -4; } } else if (s.q < 0) { s.q += dt; if (s.q >= 0) { s.off = false; s.q = 0; } } if (s.pisca != null) { const v = Math.sin(t * s.pv + s.pisca); s.off = v < -0.35; s.aviso = v < 0.15; } }
      for (const g of this.perigos) this.perigo(g, dt);
    }
    perigo(g, dt) {
      const J = this.jog;
      if (g.t === 'barra') {
        g.a += g.v * dt; const c = Math.cos(g.a), s = Math.sin(g.a);
        for (const p of J) { if (!p.vivo || p.chegou || p.volta > 0 || p.y > g.y + 0.2 || p.y + 2 < g.y) continue; const dx = p.x - g.x, dz = p.z - g.z, ao = dx * c + dz * s, lat = -dx * s + dz * c; if (Math.abs(ao) < g.l && Math.abs(lat) < 0.5) { const q = Math.sign(g.v) * 7 * Math.sign(ao || 1); this.bater(p, -s * q, c * q); } }
      } else if (g.t === 'martelo') {
        const a = Math.sin(this.t * g.v + g.a) * 1.1; g.ang = a; g.hx = g.x + Math.sin(a) * g.l; g.hy = g.y - Math.cos(a) * g.l;
        const s = Math.sign(Math.cos(this.t * g.v + g.a)); for (const p of J) if (p.vivo && !p.chegou && !(p.volta > 0) && Math.abs(p.z - g.z) < 1.05 && Math.hypot(p.x - g.hx, p.y + 1 - g.hy) < 1.25) this.bater(p, s * 9, 2);
      } else if (g.t === 'pa') {
        g.a += g.v * dt;
        for (const p of J) if (p.vivo && !p.chegou && !(p.volta > 0) && Math.abs(p.z - g.z) < 0.5 && this.paPerto(g, p.x, p.y, g.a) < 0.62) this.bater(p, Math.sign(g.v) * 7, 5);
      } else if (g.t === 'bolas') {
        g.px -= dt; if (g.px <= 0) { g.px = g.cada; g.b.push({ x: 1 + g.r0() * 6, z: g.z }); }
        for (const b of g.b) { b.z += g.v * dt; for (const p of J) if (p.vivo && !p.chegou && !(p.volta > 0) && Math.hypot(p.x - b.x, p.z - b.z) < g.r + 0.3 && p.y < g.y + g.r - 0.12 && p.y > g.y - 2) this.bater(p, (p.x - b.x) * 4, 8); }
        g.b = g.b.filter(b => b.z < g.fim + 1);
      } else if (g.t === 'laser') {
        if (g.amp) g.z = g.zb + Math.sin(this.t * g.v) * g.amp;
        for (const p of J) if (p.vivo && !p.chegou && !(p.volta > 0) && Math.abs(p.z - g.z) < 0.35 && p.y < g.y + 0.05 && p.y + 2 > g.y) this.cair(p, 'laser');
      }
    }
    /* distância entre a pá mais próxima e o corpo de quem está em (x, y) */
    paPerto(g, x, y, a) {
      let m = 99; for (let k = 0; k < g.n; k++) { const q = a + k * 6.2832 / g.n, s = Math.sin(q), c = -Math.cos(q); if (c > 0) continue; for (const h of [0.35, 1, 1.65]) { const dx = x - g.x, dy = y + h - g.y, e = lim(dx * s + dy * c, 0, g.l); m = Math.min(m, Math.hypot(dx - s * e, dy - c * e)); } } return m;
    }
    regras(p, dt) {
      let y = 0; for (const s of this.segs) if (p.z < s.z0) { y = s.y; if (s.chk && p.chao && p.z < s.z0 - 0.3 && p.chk.z > s.z0 - 1.3) p.chk = { x: 4, y: s.y, z: s.z0 - 1.3 }; }
      if (p.y < y - 5) return this.cair(p, 'queda');
      if (p.z < this.chegada) { p.chegou = p.tm = this.t; p.pos = ++this.nCheg; this.ev.push({ t: 'chegou', p }); if (this.jog.every(q => q.chegou)) this.acabar(); }
    }
    pensar(p, dt) {
      const ia = p.ia, e = p.ent, sg = this.segs.find(s => p.z < s.z0 + 0.5 && p.z > s.z1 - 0.01), n = sg ? sg.n : 'plano';
      if (ia.sg !== sg) { ia.sg = sg; ia.t = 0; ia.erro = Math.random() > ia.nivel; ia.esp = ia.erro ? sorte(0.3, 1.2) : sorte(0, 0.3); if (Math.random() < 0.5) ia.faixa = sorte(1.4, 6.6); ia.corre = Math.random() < ia.nivel * 0.35 ? sorte(0.2, 1) : 0; } ia.t += dt;
      if (ia.t > 11 && p.chao) { const s = this.segs.find(s => s.chk && s.z0 < p.z - 1); if (s) { p.chk = { x: 4, y: s.y, z: s.z0 - 1.3 }; p.volta = 0.4; ia.t = 0; return; } } // ajuda quem travou
      if (ia.esp > 0) { ia.esp -= dt; return; }
      let tx = ia.faixa, vai = 1, pulo = false, d = p.dir;
      if (n === 'portas') { let m = 99; for (const s of this.solidos) if (s.rachado && s.z1 < p.z + 1 && s.z1 > p.z - 9) { const k = s.off ? 0 : Math.abs((s.x0 + s.x1) / 2 - p.x); if (k < m) { m = k; tx = (s.x0 + s.x1) / 2; } } }
      if (n === 'plataforma' || n === 'vira' || n === 'azulejos' || n === 'pedras' || n === 'ponte' || (sg && sg.chk) || n === 'empurra') {
        let m = null; for (const s of this.solidos) if (s.plat && s.z1 < p.z - 0.2 && s.z1 > p.z - 3.2 && (!m || s.z1 > m.z1)) m = s;
        if (m) { tx = lim((m.x0 + m.x1) / 2, 0.5, 7.5); if (Math.abs(tx - p.x) > 1.1) vai = p.chao && !this.chaoEm(p.x, p.z - 0.9, p.y) ? 0 : vai; }
        else if (n !== 'empurra') { let bm = 99; for (const s of this.solidos) if (!s.off && !s.falso && s.piso && !(s.aviso) && s.x1 - s.x0 < 2.1 && s.z1 < p.z + 0.1 && s.z0 > p.z - 3) { const c = (s.x0 + s.x1) / 2, k = Math.abs(c - p.x); if (k < bm) { bm = k; tx = c; } } if (ia.erro && n === 'azulejos') tx = ia.faixa; }
      }
      if (n === 'martelo') tx = lim(tx, 2, 6);
      for (const g of this.perigos) {
        if (g.t === 'barra' && Math.abs(p.z - g.z) < 4.4) { const c = Math.cos(g.a), s = Math.sin(g.a), dx = p.x - g.x, dz = p.z - g.z, lat = -dx * s + dz * c; if (Math.abs(lat) < (ia.erro ? 0.6 : 1.25) && Math.abs(dx * c + dz * s) < g.l + 0.4) pulo = true; }
        if (g.t === 'martelo' && p.z > g.z && p.z - g.z < 2 && p.z - g.z > 1.2 && !ia.erro && Math.abs(g.hx - p.x) < 2.4 && g.hy < p.y + 3) vai = 0;
        if (g.t === 'bolas' && !ia.erro) for (const b of g.b) if (b.z < p.z + 0.5 && p.z - b.z < 5 && Math.abs(b.x - p.x) < g.r + 0.7) tx = b.x > 4 ? b.x - g.r - 1 : b.x + g.r + 1;
        if (g.t === 'pa' && p.chao && p.z - g.z > 0.5 && p.z - g.z < 1.5 && !(ia.erro && ia.t < 6)) { const h = (p.z - g.z + 0.5) / 5; for (const d of [0, h / 2, h]) if (this.paPerto(g, p.x, p.y, g.a + g.v * d) < 0.95) vai = 0; }
        if (g.t === 'laser' && p.z > g.z && p.z - g.z < (ia.erro && Math.random() < 0.05 ? 0 : 1.5)) pulo = true;
      }
      const mu = this.muro(p.x, p.z - 0.95, p.y);
      if (mu) {
        if (mu.rachado) { if (p.chao) pulo = true; else if (!p.dashou) pulo = true; }
        else if (mu.y1 - p.y <= 1.1 && !mu.f) pulo = true;
        else if (mu.f && mu.x1 - mu.x0 > 7) { if (mu.y1 - p.y < 1 && mu.my <= 0) pulo = true; else vai = 0; }
        else if (mu.f) { vai = 0; tx = mu.x0 <= 1.2 ? lim(mu.x1 + 0.8, 0.5, 7.5) : lim(mu.x0 - 0.8, 0.5, 7.5); }
        else for (let k = 1; k < 8; k++) { if (p.x + k < 7.6 && !this.muro(p.x + k, p.z - 0.95, p.y)) { tx = p.x + k; break; } if (p.x - k > 0.4 && !this.muro(p.x - k, p.z - 0.95, p.y)) { tx = p.x - k; break; } }
      }
      if (p.chao && vai && !this.chaoEm(p.x, p.z - 0.55, p.y) && n !== 'elastico') pulo = true;
      if (!p.chao && p.vy < -2 && !p.dashou && !this.chaoEm(p.x, p.z - 0.4, p.y) && !(ia.erro && Math.random() < 0.9)) { pulo = true; }
      if (n === 'plano' && vai && !pulo && !mu) { // no reto, gente pula e dá dash para ganhar tempo
        if (ia.corre > 0 && ia.t > ia.corre && p.chao && this.chaoEm(p.x, p.z - 2.6, p.y)) { pulo = true; ia.corre = -1; } else if (ia.corre < 0 && !p.chao && !p.dashou && p.vy < 2) { pulo = true; ia.corre = 0; }
      }
      e.z = -vai; e.x = lim((tx - p.x) * 2, -1, 1); if (Math.abs(e.x) < 0.1) e.x = 0; if (!p.chao && pulo) e.x *= 0.4;
      e.pulo = pulo && (p.chao || !p.dashou) && !(p.buf > 0) && (p.chao || p.vy < 1);
      this.brigar(p);
    }
  }

  class Arena extends Mundo {
    montar() {
      const s = this.cfg.sub; this.W = 16; this.tiles = []; this.L = 16; const add = (x, z, l, y) => { const q = { x0: x, x1: x + l, z0: z, z1: z + l, y1: y, y0: y - 0.5, piso: 1, tile: 1 }; this.solidos.push(q); this.tiles.push(q); return q; };
      this.yMorte = -7;
      if (s === 'laser') { this.solidos.push({ x0: 1, x1: 15, z0: 1, z1: 15, y0: -1, y1: 0, piso: 1 }); this.feixes = [{ a: -0.9, v: 0.75, y: 0.4 }]; }
      if (s === 'mel') { this.yMorte = -12; for (let n = 0; n < 3; n++) for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (Math.hypot(i - 4, j - 4) < 4.8) { const q = add(1 + i * 1.56, 1 + j * 1.56, 1.5, -n * 4); q.nv = n; q.pisou = (p, longe) => { if (!q.q) { q.q = 0.75 / (this.cfg.vel || 1); this.ev.push({ t: 'pisou', s: q, longe }); } }; } }
      if (s === 'bomba') { for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) add(1 + i * 2, 1 + j * 2, 2, 0); this.bombas = []; this.pb = 2; }
      if (s === 'ilha') { const l = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const d = Math.hypot(i - 3.5, j - 3.5); if (d < 4.4) l.push([d + this.rnd() * 1.1, add(i * 2, j * 2, 2, 0)]); } this.fila = l.sort((a, b) => b[0] - a[0]).map(x => x[1]); this.pb = 5; }
      SO.sortearBots(this.jog.filter(p => p.bot), this.cfg);
    }
    nascer(p, i) { const a = i / this.jog.length * 6.283; p.ia.faixa = (a / 6.28 + sorte(-0.04, 0.04) + 1) % 1; p.x = 8 + Math.cos(a) * 4.6; p.z = 8 + Math.sin(a) * 4.6; p.y = 0; p.chao = true; p.dir = Math.PI; }
    canto(p, i, n) { // na arena redonda, cada time fica num arco, um de frente para o outro
      const a = (p.time ? Math.PI : 0) + (i - (n - 1) / 2) * Math.min(0.36, 2 / n); p.ia.faixa = (a / 6.283 + 1) % 1; p.x = 8 + Math.cos(a) * 4.6; p.z = 8 + Math.sin(a) * 4.6;
    }
    atualizar(dt) {
      const s = this.cfg.sub, t = this.t, vel = this.cfg.vel || 1;
      for (const q of this.tiles) if (q.q > 0) { q.q -= dt; q.aviso = true; if (q.q <= 0) { q.off = true; this.ev.push({ t: 'tile' }); } }
      if (s === 'laser') {
        if (t > 15 && this.feixes.length < 2) this.feixes.push({ a: this.feixes[0].a + 1.57, v: 0.75, y: 0.4, op: 1 });
        for (const f of this.feixes) { f.a += (f.op && t > 32 ? -1 : 1) * (0.75 + t * 0.014) * vel * dt; const c = Math.cos(f.a), n = Math.sin(f.a); for (const p of this.jog) if (p.vivo && t > 1.5 && p.y < f.y + 0.08 && p.y > -1 && Math.abs(-(p.x - 8) * n + (p.z - 8) * c) < 0.28) this.cair(p, 'laser'); }
      }
      if (s === 'ilha' && this.fila.length) { // afunda da beirada para o meio, cada vez mais rápido, até não sobrar nada
        this.pb -= dt; if (this.pb <= 0) { this.fila.shift().q = 1.7; const n = this.fila.length; this.pb = (n === 1 ? 14 : n < 6 ? 3 : Math.max(0.45, 1.7 - t * 0.02)) / vel; } // os últimos pisos demoram mais, para a briga final
      }
      if (s === 'bomba') {
        this.pb -= dt; if (this.pb <= 0) { this.pb = Math.max(0.35, 1.5 - t * 0.022) / vel; const v = this.tiles.filter(q => !q.off && !q.alvo), viv = this.cfg.semente ? [] : this.jog.filter(p => p.vivo), rnd = this.rnd; /* online a bomba não mira em ninguém, para cair igual em todos */ if (v.length) { const h = viv[rnd() * viv.length | 0], q = (rnd() < 0.5 && h && v.find(q => q.x0 < h.x && q.x1 > h.x && q.z0 < h.z && q.z1 > h.z)) || v[rnd() * v.length | 0]; q.alvo = 1; q.aviso = true; this.bombas.push({ q, t: 1.5, x: q.x0 + 1, z: q.z0 + 1 }); } }
        for (const b of this.bombas) { b.t -= dt; if (b.t <= 0) { b.fim = 1; b.q.off = true; this.ev.push({ t: 'quebra', x: b.x, y: 0, z: b.z }); for (const p of this.jog) if (p.vivo) { const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz); if (d < 1.9) this.bater(p, dx / (d || 1) * 7, dz / (d || 1) * 7); } } }
        this.bombas = this.bombas.filter(b => !b.fim);
      }
    }
    regras() { }
    pensar(p, dt) {
      this.brigar(p); const ia = p.ia, e = p.ent, s = this.cfg.sub, errou = SO.distrair(ia, dt, this.t);
      if (s === 'laser') {
        const r = 4.5, a = ia.faixa * 6.28, tx = 8 + Math.cos(a) * r, tz = 8 + Math.sin(a) * r; e.x = lim((tx - p.x) * 0.5, -0.5, 0.5); e.z = lim((tz - p.z) * 0.5, -0.5, 0.5); if (errou) return;
        for (const f of this.feixes) { const c = Math.cos(f.a), n = Math.sin(f.a), dx = p.x - 8, dz = p.z - 8, d = -dx * n + dz * c, ao = dx * c + dz * n, w = (f.op && this.t > 32 ? -1 : 1) * (0.75 + this.t * 0.014) * (this.cfg.vel || 1), falta = d / (w * ao || 1e-3); if (falta > 0 && falta < 0.2) { e.pulo = p.chao; } }
        return;
      }
      if (errou && (s === 'bomba' || s === 'ilha')) return;
      ia.r = (ia.r || 0) - dt; const sob = p.ref;
      if (!ia.al || ia.al.off || ia.al.aviso || ia.r <= 0) {
        const cand = this.tiles.filter(q => !q.off && !q.aviso && q !== sob && Math.abs(q.y1 - p.y) < 1 && Math.hypot((q.x0 + q.x1) / 2 - p.x, (q.z0 + q.z1) / 2 - p.z) < 4.2);
        cand.sort((a, b) => a.k - b.k); ia.al = cand.length ? cand.map(q => [Math.hypot((q.x0 + q.x1) / 2 - p.x, (q.z0 + q.z1) / 2 - p.z) + Math.random() * 1.5, q]).sort((a, b) => a[0] - b[0])[0][1] : null; ia.r = s === 'mel' ? 0.55 : sorte(0.8, 2); if (s === 'ilha' && ia.al) { let m = ia.al; for (const q of cand) if (this.fila.indexOf(q) > this.fila.indexOf(m) && Math.random() < ia.h) m = q; ia.al = m; } // quem joga bem vai para o meio
      }
      if ((s === 'bomba' || s === 'ilha') && sob && !sob.aviso && ia.r > 0.5) return;
      if (ia.al && !(errou && s === 'mel' && Math.random() < 0.6)) { const dx = (ia.al.x0 + ia.al.x1) / 2 - p.x, dz = (ia.al.z0 + ia.al.z1) / 2 - p.z, d = Math.hypot(dx, dz) || 1; if (d > 0.2) { e.x = dx / d; e.z = dz / d; } if (p.chao && d > 1 && !this.chaoEm(p.x + e.x * 0.6, p.z + e.z * 0.6, p.y)) e.pulo = true; }
    }
  }

  SO.criarMundo = (cfg, jog) => new ({ bloco: SO.BlockDash, corrida: Corrida, arena: Arena }[cfg.tipo])(cfg, jog);

  /* CRIAR MAPA POR DESCRIÇÃO: lê as palavras e escolhe os pedaços e o tema */
  const limpa = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const TEMA = [['gelo', /gelo|neve|frio|polar/], ['lava', /lava|fogo|vulc|infern/], ['espaco', /espac|lua|galax|estrela|planeta|futur/], ['selva', /selva|florest|jungl|mato|arvore/], ['templo', /templ|egit|desert|piramid|ruina/], ['doce', /doce|bolo|candy|rosa|chocolate|sorvet/], ['estadio', /estadio|futebol|campo|torcida|gol\b/], ['quarto', /quarto|brinqued|casa\b|cama\b/], ['mel', /mel\b|abelh|favo/], ['praia', /praia|mar\b|agua|ilha|areia|piscina/]];
  const PAL = { giro: /gir|rod|helice|barra/, martelo: /martel|marret|pendul/, canhao: /canha|bala|tiro/, rochas: /rocha|pedra|bola|meteor/, empurra: /empurr|parede/, plataforma: /plataform|flutuan/, escada: /escad|subid|subir|montanh|torre/, gelo: /gelo|escorregadi|neve/, escorrega: /escorrega(?!di)|tobog|agua|rio/, lasers: /laser/, rolos: /tronco|rolo|esteira/, portas: /porta|rachad|quebra/, azulejos: /falso|azulej|memoria/, vira: /pisca|some|sumir|vira/, tinta: /tinta|lama|grud/, elastico: /mola|trampolim|elastic|pula.pula|espuma/, ponte: /ponte|estreit|zigue/, pedras: /pedrinha|pula.pedra|fileira/, vento: /vento|ventilador|furac/, catavento: /cata.?vento|moinho/, cimabaixo: /cima|baixo|prensa/, buracos: /burac|abism|pulo|pular/ };
  SO.mapaPorDescricao = (nome, txt) => {
    const d = limpa(txt), r = semente(d), dif = /muito dific|impossivel|extrem/.test(d) ? 1.5 : /dific|rapid/.test(d) ? 1.25 : /facil|lent/.test(d) ? 0.75 : 1;
    const tema = (TEMA.find(t => t[1].test(d)) || [['otto', 'doce', 'praia', 'espaco', 'quarto', 'selva'][r() * 6 | 0]])[0];
    const m = { id: 'meu' + Date.now(), nome, tema, vel: dif, grav: /gravidade|lua\b|flutu/.test(d) ? 0.45 : undefined, txt: txt.slice(0, 90), meu: true };
    if (/bloco|block/.test(d)) return Object.assign(m, { tipo: 'bloco' });
    if (/laser/.test(d) && /arena|sobreviv/.test(d)) return Object.assign(m, { tipo: 'arena', sub: 'laser' });
    if (/favo|\bmel\b|abelh/.test(d)) return Object.assign(m, { tipo: 'arena', sub: 'mel' });
    if (/afund/.test(d)) return Object.assign(m, { tipo: 'arena', sub: 'ilha' });
    if (/bomba/.test(d)) return Object.assign(m, { tipo: 'arena', sub: 'bomba' });
    const quer = Object.keys(PAL).filter(k => PAL[k].test(d)), n = /curt|pequen/.test(d) ? 4 : /long|grand|enorme/.test(d) ? 9 : 6, p = [];
    for (let i = 0; i < n; i++) p.push(quer.length && (i < quer.length || r() < 0.75) ? quer[i % quer.length] : SO.PEDACOS[1 + (r() * (SO.PEDACOS.length - 1) | 0)]);
    return Object.assign(m, { tipo: 'corrida', p });
  };
})();

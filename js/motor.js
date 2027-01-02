/* MOTOR: física, regras e bots. Não desenha nada (dá para testar sem tela). */
(function () {
  const F = SO.FISICA, A = SO.ARENA, R = F.raio, H = F.altura;
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const sorte = (a, b) => a + Math.random() * (b - a);
  const gauss = (m, d) => m + d * (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;
  const duracao = SO.duracao = id => ({ soco: 0.85, rasteira: 0.85, abraco: 1, criada: 0.7 })[id] || 0.6; // segundos que a pose da habilidade fica na tela
  const mistura = (a, b, k) => a + (b - a) * k;
  SO.lim = lim; SO.sorte = sorte;

  class Jogador {
    constructor(o) {
      Object.assign(this, { nome: '?', skin: 'mrotto', anim: 'acenar', bot: true, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, dir: Math.PI, chao: false, ref: null,
        coiote: 0, buf: 0, dashT: 0, dashou: false, dax: 0, daz: 0, stun: 0, preso: 0, lanca: 0, imune: 0, cd: 0, vivo: true, chegou: 0, pos: 0,
        ent: { x: 0, z: 0, pulo: false }, acao: null, acaoT: 0, ia: {}, chk: null, volta: 0, caido: 0, achatado: 0, lento: 0, lentoV: 0.5, liso: 0, turbo: 0, gelo: 0, escudo: 0, cdm: 0, tm: 0, nv: null, remoto: false, time: null, ox: 0, oy: 0, oz: 0 }, o);
    }
  }

  const toca = (p, s, e = 0.001) => p.x + R > s.x0 + e && p.x - R < s.x1 - e && p.z + R > s.z0 + e && p.z - R < s.z1 - e && p.y + H > s.y0 + e && p.y < s.y1 - e;

  class Mundo {
    constructor(cfg, jogadores) {
      this.cfg = cfg; this.t = 0; this.solidos = []; this.moveis = []; this.zonas = []; this.perigos = []; this.bananas = []; this.mochilas = []; this.ev = [];
      this.grav = F.gravidade * (cfg.grav || 1); this.vpulo = Math.sqrt(2 * F.gravidade * F.alturaPulo) * (cfg.grav ? Math.sqrt(cfg.grav) * 1.25 : 1);
      this.yMorte = -6; this.tempo = cfg.zerar ? cfg.zerar.fim : cfg.ondas ? Infinity : cfg.tempo || A.tempo; this.jog = jogadores; this.fim = false; this.ordem = [];
      this.rnd = cfg.semente ? SO.semente(cfg.semente) : Math.random; // com semente, os blocos saem iguais em todos os celulares
      this.montar();
      this.jog.forEach((p, i) => this.nascer(p, i));
      if (cfg.times) for (const t of [0, 1]) this.jog.filter(p => p.time === t).forEach((p, i, l) => this.canto(p, i, l.length)); // Time contra Time: cada time começa reunido no seu canto
    }
    canto(p, i) { // time 0 à direita, time 1 à esquerda, em filas de três, com um vão no meio
      p.x = this.W / 2 + (p.time ? -1 : 1) * (this.W / 2 - 1.5 + [0, -1, 1][i % 3]); p.z = this.corrida ? 0.2 + Math.floor(i / 3) * 1.5 : 9.2 - Math.floor(i / 3) * 1.3;
    }
    get vivos() { let n = 0; for (const p of this.jog) if (p.vivo) n++; return n; }
    perto(p) {
      const l = [];
      for (const s of this.solidos) if (!s.off && p.x + 1 > s.x0 && p.x - 1 < s.x1 && p.z + 1 > s.z0 && p.z - 1 < s.z1 && p.y + 3 > s.y0 && p.y - 1 < s.y1) l.push(s);
      return l;
    }
    chaoEm(x, z, y) { for (const s of this.solidos) if (!s.off && !s.falso && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y1 <= y + 0.3 && s.y1 > y - 2.6) return s; return null; }
    muro(x, z, y) { for (const s of this.solidos) if (!s.off && x + 0.3 > s.x0 && x - 0.3 < s.x1 && z > s.z0 && z < s.z1 && s.y1 > y + 0.25 && s.y0 < y + 1.9) return s; return null; }

    passo(dt) {
      if (this.fim) return;
      this.t += dt;
      this.atualizar(dt);
      for (const s of this.moveis) if (!s.off) this.empurrar(s);
      const V = this.jog;
      for (const p of V) {
        if (!p.vivo || p.chegou) continue;
        if (p.remoto) { if (!(p.volta > 0)) this.mover(p, dt); continue; }
        if (p.volta > 0) { p.volta -= dt; if (p.volta <= 0) this.renascer(p); continue; }
        if (p.bot) { p.ent.x = 0; p.ent.z = 0; p.ent.pulo = false; this.pensar(p, dt); }
        this.mover(p, dt);
      }
      for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
        const a = V[i], b = V[j];
        if (!a.vivo || !b.vivo || a.volta > 0 || b.volta > 0 || a.chegou || b.chegou || Math.abs(a.y - b.y) > 1.8) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
        if (d2 < 0.49 && d2 > 1e-6) {
          const d = Math.sqrt(d2), f = Math.min(0.05, (0.7 - d) / 2) / d;
          this.deslocar(a, -dx * f, -dz * f); this.deslocar(b, dx * f, dz * f);
        }
      }
      for (const p of V) if (p.vivo && !p.chegou && !p.remoto && !(p.volta > 0)) { this.regras(p, dt); if (p.vivo && p.y < this.yMorte) this.cair(p, 'queda'); }
      for (const b of this.bananas) {
        b.t += dt;
        for (const p of V) if (!b.fim && p.vivo && !(p.volta > 0) && (p !== b.dono || b.t > 1.2) && (p === b.dono || !this.parceiros(p, b.dono)) && Math.hypot(p.x - b.x, p.z - b.z) < 0.6 && Math.abs(p.y - b.y) < 0.4) { b.fim = true; const s = b.f || 1; if (this.atordoar(p, s)) { p.vx *= 1.8; p.vz *= 1.8; p.caido = s; } }
      }
      this.bananas = this.bananas.filter(b => !b.fim && b.t < 15);
      if (this.mochilas.length) { for (const b of this.mochilas) { b.t -= dt; if (b.t <= 0 && !b.caiu) { b.caiu = true; this.achatar(b.q); } } this.mochilas = this.mochilas.filter(b => b.t > -0.5 && b.q.vivo); }
      if (this.t >= this.tempo) this.acabar();
      else if (this.cfg.times) this.checarTimes(); else this.checarFim();
    }
    deslocar(p, dx, dz) {
      if (p.remoto) return;
      const x = p.x, z = p.z; p.x += dx; p.z += dz;
      for (const s of this.solidos) if (!s.off && p.y < s.y1 - 0.25 && toca(p, s)) { p.x = x; p.z = z; return; }
    }
    /* Time contra Time: acaba quando um time fica sem ninguém de pé ou, nas corridas, quando o primeiro chega */
    parceiros(a, b) { return a.time != null && a.time === b.time; }
    dePe(t) { let n = 0; for (const p of this.jog) if (p.vivo && p.time === t) n++; return n; }
    checarTimes() { if (!this.dePe(0) || !this.dePe(1) || (this.corrida && this.jog.some(p => p.chegou))) this.acabar(); }
    vencedor() { // 0 ou 1; -1 é empate. fround: pela rede o horário vai com menos casas
      const h = t => this.jog.filter(p => p.time === t), tm = p => Math.fround(p.tm), cmp = (a, b) => a === b ? -1 : a > b ? 0 : 1;
      if (this.corrida && this.jog.some(p => p.chegou)) { const m = t => Math.min(...h(t).filter(p => p.chegou).map(tm)); return cmp(-m(0), -m(1)); }
      const a = this.dePe(0), b = this.dePe(1); return a || b ? cmp(a, b) : cmp(Math.max(...h(0).map(tm)), Math.max(...h(1).map(tm)));
    }
    checarFim() { if (this.vivos <= 1 && this.jog.length > 1) this.acabar(); }
    acabar() { this.fim = true; if (this.cfg.semente) return; /* online a ordem sai dos horários, ver rede.js */ let n = 0; const v = this.jog.filter(p => p.vivo && !p.pos).sort((a, b) => (a.bot ? 1 : 0) - (b.bot ? 1 : 0)); const base = this.jog.filter(p => p.pos && p.chegou).length; for (const p of v) p.pos = base + ++n; }

    /* objetos que se movem carregam quem está em cima e empurram quem está na frente */
    empurrar(s) {
      const mx = s.mx || 0, my = s.my || 0, mz = s.mz || 0;
      if (!mx && !my && !mz) return;
      for (const p of this.jog) {
        if (!p.vivo || p.chegou || p.volta > 0) continue;
        if (p.ref === s && p.chao) { p.x += mx; p.z += mz; if (my < 0) p.y += my; }
        if (!toca(p, s)) continue;
        if (s.rachado && p.dashT > 0) { if (!p.remoto) this.quebrar(s); continue; }
        if (p.y > s.y1 - 0.3) { p.y = s.y1; continue; }
        if (Math.abs(mx) > Math.abs(mz)) p.x = mx > 0 ? s.x1 + R : s.x0 - R;
        else if (mz > 0 || s.onda) p.z = s.z1 + R;
        else if (mz < 0) p.z = s.z0 - R;
        else p.z = p.z > (s.z0 + s.z1) / 2 ? s.z1 + R : s.z0 - R;
      }
    }
    quebrar(s, longe) { s.off = true; this.ev.push({ t: 'quebra', s, longe, x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2, z: (s.z0 + s.z1) / 2 }); }

    mover(p, dt) {
      for (const c of ['stun', 'preso', 'imune', 'cd', 'coiote', 'buf', 'caido', 'acaoT', 'achatado', 'lento', 'liso', 'turbo', 'gelo', 'escudo', 'cdm']) if (p[c] > 0) p[c] -= dt;
      if (p.acaoT <= 0) p.acao = null;
      const livre = !(p.stun > 0) && !(p.preso > 0) && !(p.lanca > 0);
      let ix = p.ent.x, iz = p.ent.z; const m = Math.hypot(ix, iz);
      if (m > 1) { ix /= m; iz /= m; }
      if (!livre) ix = iz = 0;
      if (p.ent.pulo) { p.buf = 0.13; p.novo = true; }
      let z = null; if (p.chao) for (const q of this.zonas) if (p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1 && Math.abs(p.y - q.y) < 0.3) z = q;
      if (p.buf > 0 && livre) {
        if (p.chao || p.coiote > 0) { p.vy = this.vpulo; p.chao = false; p.coiote = 0; p.buf = 0; p.dashou = false; this.ev.push({ t: 'pulo', p }); }
        else if (!p.dashou && p.novo && !(p.achatado > 0) && !(p.liso > 0)) {
          const l = Math.hypot(ix, iz);
          p.dax = l > 0.2 ? ix / l : Math.sin(p.dir); p.daz = l > 0.2 ? iz / l : Math.cos(p.dir);
          p.dashT = F.dashTempo; p.dashou = true; p.buf = 0; this.ev.push({ t: 'dash', p });
        }
      }
      p.novo = false;
      if (p.lanca > 0) { p.lanca -= dt; if (p.lanca <= 0) { p.vx *= 0.3; p.vz *= 0.3; } }
      else if (p.dashT > 0) { p.dashT -= dt; p.vx = p.dax * F.dashVel; p.vz = p.daz * F.dashVel; p.vy = 0; }
      else {
        const sp = F.velocidade * (z && z.t === 'tinta' ? 0.42 : 1) * (p.achatado > 0 ? SO.MOCHILA.lento : 1) * (p.lento > 0 ? p.lentoV : 1) * (p.turbo > 0 ? 1.3 : 1);
        const a = p.stun > 0 ? 5 : p.chao ? (p.liso > 0 ? 5 : z && z.t === 'gelo' ? 7 : 45) : 24;
        const tx = ix * sp, tz = iz * sp, ex = tx - p.vx, ez = tz - p.vz, e = Math.hypot(ex, ez), q = a * dt;
        if (e <= q) { p.vx = tx; p.vz = tz; } else { p.vx += ex / e * q; p.vz += ez / e * q; }
        if (m > 0.15 && livre) p.dir = Math.atan2(ix, iz);
      }
      if (p.preso > 0) { p.vx = p.vz = 0; }
      if (z && z.t === 'mola' && p.stun <= 0) this.arremessar(p, 0, z.dz || -6);
      const cx = z && z.vx || 0, cz = z && z.vz || 0, L = this.perto(p);
      const px = p.x; p.x += (p.vx + cx) * dt;
      for (const s of L) if (!s.off && toca(p, s)) {
        if (s.rachado && p.dashT > 0) { if (!p.remoto) this.quebrar(s); continue; }
        if (p.y > s.y1 - 0.22 && p.vy <= 3) { p.y = s.y1; continue; }
        if (px + R <= s.x0 + 0.02) { p.x = s.x0 - R; p.vx = 0; } else if (px - R >= s.x1 - 0.02) { p.x = s.x1 + R; p.vx = 0; }
      }
      const pz = p.z; p.z += (p.vz + cz) * dt;
      for (const s of L) if (!s.off && toca(p, s)) {
        if (s.rachado && p.dashT > 0) { if (!p.remoto) this.quebrar(s); continue; }
        if (p.y > s.y1 - 0.22 && p.vy <= 3) { p.y = s.y1; continue; }
        if (pz + R <= s.z0 + 0.02) { p.z = s.z0 - R; p.vz = 0; } else if (pz - R >= s.z1 - 0.02) { p.z = s.z1 + R; p.vz = 0; }
      }
      const g = p.dashT > 0 ? 0 : this.grav, py = p.y, era = p.chao;
      p.y += p.vy * dt - 0.5 * g * dt * dt; p.vy -= g * dt; p.chao = false;
      for (const s of L) if (!s.off && toca(p, s, 0)) {
        if (py >= s.y1 - 0.25 && p.vy <= 0) { p.y = s.y1; p.vy = 0; p.chao = true; p.ref = s; p.dashou = false; if (s.pisou && !p.remoto) s.pisou(p); }
        else if (py + H <= s.y0 + 0.2 && p.vy > 0) { p.y = s.y0 - H; p.vy = 0; }
      }
      if (!p.chao) { p.ref = null; if (era && p.vy <= 0) p.coiote = 0.09; }
    }

    arremessar(p, dx, dz) { // voa exatamente dx,dz blocos
      if (p.remoto) return;
      const vy = 7 * Math.sqrt(this.grav / F.gravidade), T = 2 * vy / this.grav; p.vy = vy; p.lanca = T; p.vx = dx / T; p.vz = dz / T; p.chao = false; p.dashT = 0; p.dashou = true; p.buf = 0; this.ev.push({ t: 'mola', p });
    }
    atordoar(p, t) { if (p.remoto || p.imune > 0) return false; p.stun = Math.max(p.stun, t); p.dashT = 0; return true; }
    /* mochila na cabeça: anda devagar e pula, mas sem dash e sem habilidades. Só o celular do próprio jogador decide; os outros recebem pela rede */
    get moc() { return this.cfg.parelho ? SO.MOCHILA.ranqueado : SO.MOCHILA; }
    achatar(q) { if (q.remoto || !q.vivo || q.chegou || q.volta > 0 || q.imune > 0 || this.t - (q.tMoc == null ? -99 : q.tMoc) < SO.MOCHILA.folga) return; q.tMoc = this.t; q.achatado = this.moc.achatado; q.dashT = 0; this.ev.push({ t: 'achatou', p: q }); }
    prender(p, t) { if (p.remoto || p.imune > 0 || this.t < (p.livreAte || 0)) return false; p.livreAte = this.t + t + SO.NIVEIS.respiro; return true; }
    bater(p, vx, vz, vy = 4, t = 0.5) { if (p.stun > 0.25 || !this.atordoar(p, t)) return; p.vx = vx; p.vz = vz; p.vy = vy; p.chao = false; this.ev.push({ t: 'batida', p }); }
    cair(p, como) { // elimina (nas corridas, volta ao último ponto)
      if (p.remoto) return;
      p.stun = p.preso = p.lanca = p.dashT = p.achatado = p.lento = p.liso = p.turbo = p.gelo = p.escudo = 0;
      this.ev.push({ t: 'elim', p, como, x: p.x, y: p.y, z: p.z });
      if (this.corrida) { p.volta = 0.9; return; }
      p.pos = this.vivos + (this.cfg.zerar ? 1 : 0); /* sozinho, cair não é ficar em 1º */ p.vivo = false; p.tm = this.t; this.ordem.push(p);
    }
    alvo(p, alc, frente) { // frente: a mira conta mais que a distância
      let m = null, md = frente ? 1e9 : alc;
      for (const q of this.jog) {
        if (q === p || this.parceiros(p, q) || !q.vivo || q.chegou || q.volta > 0 || Math.abs(q.y - p.y) > 1.6) continue;
        const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
        if (d >= alc) continue; if (!frente) { if (d < md) { m = q; md = d; } continue; }
        const c = (dx * Math.sin(p.dir) + dz * Math.cos(p.dir)) / (d || 1), n = d * (1.3 - c); if (c > 0.1 && n < md) { m = q; md = n; }
      }
      return m;
    }
    /* bot usando as habilidades: espera a hora certa (bloco chegando em quem vai levar) e escolhe a que mais atrapalha. Quanto melhor o bot, mais ele espera e acerta.
       Ninguém apanha de vários bots seguidos (SO.BOTS.folga) */
    brigar(p) {
      const ia = p.ia, t = this.t; if (this.cfg.emoteBots === false || t < ia.em || p.cd > 0 || p.stun > 0) return;
      const l = this.cfg.emotes || ['soco'], q = this.alvo(p, 1.8), pesa = l.includes('mochila') && !(p.cdm > 0), longe = !q && (pesa || l.includes('raio')) && this.alvo(p, 4.8, true), v = q || longe; if (!v || p.achatado > 0) { ia.espera = 0; return; }
      if (t - (v.apanhou == null ? -9 : v.apanhou) < (v.bot ? SO.BOTS.folga / 2 : SO.BOTS.folga)) return;
      const chega = j => { let m = 99; for (const o of this.ondas || []) { const d = j.z - R - o.z; if (d > -0.3 && d < m) m = d; } return m / (this.ondas ? this.vel() : 1); }; // segundos até o próximo bloco alcançar
      const tv = chega(v), hora = !this.ondas || (tv > 0.1 && tv < 1.3);
      if (this.ondas && chega(p) < 0.7 && p.y < 0.4 && Math.random() < ia.h) return; // primeiro cuida do próprio pulo
      if (!hora && Math.random() < ia.h) { ia.espera = ia.espera || t + sorte(1.5, 4); ia.em = t + 0.15; if (t < ia.espera) return; } // ainda não é a hora: fica perto e espera um pouco
      ia.espera = 0;
      const dx = v.x - p.x, dz = v.z - p.z, d = Math.hypot(dx, dz) || 1, x = v.x + dx / d * 3.8, laser = this.ondas && (x < 0 || x > this.W), contra = this.ondas && hora && dz < -0.3, peso = e => {
        if (e === 'raio') return longe ? 1 : hora ? 1 : 0.3;
        if (e === 'mochila') return pesa ? (longe || hora ? 1 : 0.3) : 0;
        if (!q) return 0;
        if (e === 'soco' || e === 'chute') return laser ? (Math.random() < Math.pow(ia.h, 3) * 0.35 ? 3 : 0) : contra ? 1 + 2 * ia.h : 1; // empurrar para o laser é só para os muito bons
        if (e === 'rasteira') return hora && this.ondas ? 1 + 2 * ia.h : 1;
        if (e === 'abraco') return hora && this.ondas ? 1 + ia.h : 1;
        return 1;
      };
      const op = l.map(e => [e, peso(e)]), soma = op.reduce((a, b) => a + b[1], 0); if (!soma) { ia.em = t + 0.8; return; }
      let k = Math.random() * soma, id = op[0][0]; for (const [e, w] of op) { if (w && (k -= w) <= 0) { id = e; break; } }
      ia.em = t + sorte(...SO.BOTS.pausaGolpe) / mistura(0.7, 1.5, ia.briga) / mistura(0.6, 1.3, ia.h); if (this.emote(p, id)) v.apanhou = t;
    }
    emote(p, id) {
      if (!p.vivo || p.chegou || p.volta > 0 || p.cd > 0 || p.stun > 0 || p.achatado > 0 || (id === 'mochila' && p.cdm > 0)) return false;
      const h = p.habs && p.habs[id]; if (h) { // habilidade criada: a receita vai junto no recado para os amigos
        const q = this.mirado(p, id); p.cd = SO.CRIAR_HAB.jeitos[h.j].cd; p.hab = h; p.acao = 'criada'; p.acaoT = duracao('criada'); this.ev.push({ t: 'emote', p, id: 'criada', q, h }); this.criada(p, h, q); return true;
      }
      const n = this.nivel(p, id), q = this.mirado(p, id); if (id === 'mochila' && !q) return false; // sem ninguém na mira, não gasta
      const rec = 1 / (1 + SO.NIVEIS.recarga * (n - 1)); p.cd = SO.NIVEIS.espera * (id === 'mochila' ? 1 : rec); if (id === 'mochila') p.cdm = this.moc.espera * rec; p.acao = id; p.acaoT = duracao(id);
      this.ev.push({ t: 'emote', p, id, q, n });
      this.efeito(p, id, q, n); return true;
    }
    nivel(p, id) { return p.nv && p.nv[id] || 1; }
    mirado(p, id) { const h = p.habs && p.habs[id]; if (h) { const a = SO.habNum(h).alc; return a ? this.alvo(p, a, 1) : null; }
      const em = { soco: [2, 0], rasteira: [2.4, 0], chute: [2, 0], abraco: [2.6, 0], raio: [5, 1], mochila: [SO.MOCHILA.alcance + SO.MOCHILA.porNivel * (this.nivel(p, 'mochila') - 1), 1] }[id]; return em && this.alvo(p, em[0], em[1]); }
    emoteLonge(p, id, q, n, h) { // emote de quem joga em outro celular: só mexe em quem é daqui
      if (!p.vivo) return; p.acao = id; p.acaoT = duracao(id); if (id === 'criada') { p.hab = h; this.ev.push({ t: 'emote', p, id, q, h, longe: true }); return this.criada(p, h, q); } n = Number.isInteger(n) ? lim(n, 1, SO.NIVEIS.maximo) : 1; this.ev.push({ t: 'emote', p, id, q, n, longe: true }); this.efeito(p, id, q, n);
    }
    /* posição que chegou pela rede: adianta só um pouco (quem muda de direção não passa do ponto) e guarda a diferença em ox, oy, oz, que o desenho desfaz aos poucos */
    receber(p, e, idade) {
      idade = Math.min(idade, 0.12); const ax = p.x, ay = p.y, az = p.z, ia = p.volta > 0;
      if (!e.vivo || (e.chegou && !p.chegou)) {
        if (p.vivo && !p.chegou) { p.x = e.x; p.y = e.y; p.z = e.z; p.tm = e.tm || this.t; if (e.chegou) { p.chegou = p.tm; p.pos = ++this.nCheg; this.ev.push({ t: 'chegou', p }); } else { p.vivo = false; this.ev.push({ t: 'elim', p, x: p.x, y: p.y, z: p.z }); } }
        return;
      }
      const ar = !e.chao && !(e.dash > 0), x = e.x + e.vx * idade, z = e.z + e.vz * idade, y = ar ? Math.max(e.y - 1.5, e.y + e.vy * idade - this.grav * idade * idade / 2) : e.y, d = Math.hypot(x - p.x, y - p.y, z - p.z), k = d > 1.2 || ia !== !!e.volta ? 1 : d > 0.06 ? 0.45 : 0;
      p.x += (x - p.x) * k; p.z += (z - p.z) * k; if (k === 1 || ar || !p.chao || Math.abs(y - p.y) > 0.3) p.y += (y - p.y) * (k === 1 ? 1 : 0.5);
      if (d < 8 && ia === !!e.volta) { p.ox += ax - p.x; p.oy += ay - p.y; p.oz += az - p.z; } else p.ox = p.oy = p.oz = 0;
      p.vx = e.vx; p.vz = e.vz; if (ar) { p.vy = e.vy - this.grav * idade; p.chao = false; } if (Math.hypot(e.ex, e.ez) < 0.15) p.dir = e.dir;
      p.ent.x = e.ex; p.ent.z = e.ez; p.ent.pulo = false; p.volta = e.volta ? 1 : 0; p.imune = e.imune ? 0.3 : 0; p.lanca = e.lanca ? 0.3 : 0; p.stun = e.stun; p.preso = e.preso; p.caido = e.caido; p.achatado = e.achatado || 0;
      if (e.dash > 0) { const l = Math.hypot(e.vx, e.vz) || 1; p.dashT = e.dash; p.dax = e.vx / l; p.daz = e.vz / l; } else p.dashT = 0;
    }
    criada(p, h, q) { // habilidade criada por um jogador (SO.CRIAR_HAB)
      const { v, vel } = SO.habNum(h); if (h.e === 5) { p.imune = p.escudo = v; return; } if (h.e === 6) { p.turbo = v; return; } if (!q) return;
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1; p.dir = Math.atan2(dx, dz);
      if (h.e === 0) this.bater(q, dx / d * v, dz / d * v, 3, 0.55);
      if (h.e === 1 && this.prender(q, v) && this.atordoar(q, v)) q.caido = v;
      if (h.e === 2) { q.gelo = v; if (this.prender(q, v)) { q.preso = v; q.dashT = 0; } }
      if (h.e === 3 && (q.remoto || this.prender(q, v))) { q.lento = v; q.lentoV = vel; }
      if (h.e === 7 && (q.remoto || this.prender(q, v))) { q.liso = v; if (!q.remoto) { q.dashT = 0; const s = Math.hypot(q.vx, q.vz), m = s > 1; q.vx = (m ? q.vx / s : dx / d) * 5; q.vz = (m ? q.vz / s : dz / d) * 5; } }
      if (h.e === 4) { const f = Math.min(v, Math.max(0, d - 0.9) * 2); this.bater(q, -dx / d * f, -dz / d * f, 3, 0.45); }
    }
    efeito(p, id, q, nv) {
      const f = 1 + SO.NIVEIS.forca * ((nv || 1) - 1); // nível de quem usou
      if (id === 'soco') p.imune = 1;
      if (id === 'banana') { this.bananas.push({ x: p.x, y: p.y, z: p.z, t: 0, dono: p, f }); return; }
      if (!q) return;
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
      p.dir = Math.atan2(dx, dz);
      if (id === 'soco') this.bater(q, dx / d * 8 * f, dz / d * 8 * f, 3, 0.55);
      if (id === 'chute') this.bater(q, dx / d * 11 * f, dz / d * 11 * f, 5, 0.7);
      if (id === 'rasteira' && this.prender(q, 1.1 * f) && this.atordoar(q, 1.1 * f)) q.caido = 1.1 * f;
      if (id === 'raio' && this.prender(q, 1.2 * f) && this.atordoar(q, 1.2 * f)) q.caido = 0;
      if (id === 'mochila') this.mochilas.push({ q, de: p, t: SO.MOCHILA.queda });
      if (id === 'abraco' && !(q.imune > 0)) { // puxa para perto, prende, e quem abraça sai logo e protegido
        if (this.prender(q, 1.3 * f)) { q.preso = 1.3 * f; q.dashT = 0; q.dir = Math.atan2(-dx, -dz); const k = Math.max(0, d - 0.8); this.deslocar(q, -dx / d * k, -dz / d * k); }
        if (!p.remoto) { p.preso = 0.4; p.imune = 1.4; }
      }
    }
  }

  SO.forcaRanq = (nivel, t) => Math.max(SO.BOTS.ranqueado[nivel], Math.min(SO.BOTS.maximo, SO.BOTS.ranqueado[nivel] + Math.min(SO.BOTS.tetoTemporada, SO.BOTS.porTemporada * (t - 1)))); // patente e temporada
  /* jeito de cada bot: h = habilidade; o resto é gosto pessoal */
  function sortearBots(bots, cfg) {
    const f = cfg.forca != null ? cfg.forca : cfg.facil ? SO.BOTS.facil : SO.BOTS.normal;
    for (const b of bots) b.ia = { h: lim(gauss(b.forca != null ? b.forca : f, cfg.parelho ? SO.BOTS.variacao / 2 : SO.BOTS.variacao), 0.05, 1), faixa: sorte(0.1, 0.9), casa: sorte(7, 11.5), troca: sorte(1, 4), pulinho: sorte(0.03, 0.3), briga: sorte(0.2, 1), em: sorte(4, 14), lapso: 0 };
  }
  /* distração: de vez em quando o bot fica um instante sem reagir */
  function distrair(ia, dt, t) { if (ia.lapso > 0) { ia.lapso -= dt; return true; } if (Math.random() < dt * mistura(0.16, 0.012, ia.h) * (1 + t / 60)) ia.lapso = sorte(0.5, 1.4); return false; }

  /* ---------------- BLOCK DASH ---------------- */
  class BlockDash extends Mundo {
    montar() {
      const n = this.jog.length;
      this.W = this.cfg.largura || (n > 16 ? A.larguraEvento : A.largura); this.L = this.cfg.comprimento || A.comprimento; const beira = this.cfg.semLaser ? 0 : 0.6;
      this.piso = { x0: -beira, x1: this.W + beira, y0: -1, y1: 0, z0: -0.5, z1: this.L }; this.solidos.push(this.piso);
      if (this.cfg.piso) this.zonas.push({ x0: 0, x1: this.W, z0: A.espumaBlocos, z1: this.L, y: 0, t: this.cfg.piso });
      if (this.cfg.mare) this.zonas.push(this.onda0 = { x0: 0, x1: this.W, z0: A.espumaBlocos, z1: this.L, y: 0, t: 'mare', vx: 0 });
      this.ondas = []; this.prox = 0.6; this.nOnda = 0; this.turbo = (this.cfg.turbo || 1) * (this.cfg.vel || 1);
      sortearBots(this.jog.filter(p => p.bot), this.cfg);
    }
    nascer(p, i) {
      const n = this.jog.length, porLinha = Math.min(n, this.W), l = Math.floor(i / porLinha), k = i % porLinha, c = (Math.floor(porLinha / 2) + (k % 2 ? -(k + 1) / 2 : k / 2) + porLinha) % porLinha; // você começa no meio
      p.x = (c + 0.5) * this.W / porLinha; p.z = 9.2 - l * 1.3; p.y = 0; p.chao = true; p.dir = Math.PI;
    }
    get onda() { return 1 + Math.floor(this.t / this.cfg.ondas.dura); } // Endless: número da onda de agora
    vel() { const v = this.velLivre(), z = this.cfg.zerar; return z ? Math.min(v, z.velMax) : v; }
    velLivre() { if (this.cfg.ondas) return (A.velInicial + this.cfg.ondas.sobe * (this.onda - 1)) * this.turbo; return (A.velInicial + A.velExtra * Math.pow(Math.min(1, this.t / A.tempo), 0.7)) * this.turbo; }
    criarOnda() {
      const W = this.W, t = this.t, dif = Math.min(1, t / 90), linhas = [[], [], []], n = this.nOnda++;
      for (let c = 0; c < W; c++) for (const l of linhas) l.push({ h: 0 });
      const rnd = this.rnd, tipos = n < 1 ? ['baixo'] : n < 3 ? ['baixo', 'vao', 'vao'] : ['baixo', 'vao', 'vao', 'escada', 'escada', 'rachado', 'rachado', 'misto', 'misto']; if (this.cfg.rachas && n >= 3) tipos.push('rachado', 'rachado', 'rachado', 'rachado', 'rachado');
      const T = tipos[rnd() * tipos.length | 0];
      for (let b = 0; b < W; b += 4) {
        const fim = Math.min(W, b + 4), larg = rnd() < dif ? 1 : 2, g = b + (rnd() * (fim - b - larg + 1) | 0);
        const tt = T === 'misto' ? ['vao', 'escada', 'rachado', 'baixo'][rnd() * 4 | 0] : T;
        for (let c = b; c < fim; c++) {
          const abre = c >= g && c < g + larg;
          if (tt === 'baixo') { linhas[0][c].h = 1; if (T === 'baixo' && rnd() < 0.3 && !abre) linhas[1][c].h = 2; }
          if (tt === 'vao') linhas[0][c].h = abre ? 0 : rnd() < 0.5 ? 3 : 2;
          if (tt === 'escada') { linhas[1][c].h = 2; linhas[0][c].h = abre ? 1 : rnd() < 0.3 ? 2 : 0; }
          if (tt === 'rachado') { linhas[0][c].h = abre ? 2 : 3; if (abre) linhas[0][c].r = true; }
        }
        // no modo rachado também existe um caminho sem dash em metade das vezes
        if (tt === 'rachado' && rnd() < 0.5) { const c = b + (rnd() * (fim - b) | 0); if (!linhas[0][c].r) { linhas[0][c].h = 0; } }
      }
      const o = { id: n, z: 2.6, y: 8, cels: [], rota: [], cor: n, prof: linhas.reduce((a, l, i) => l.some(c => c.h) ? i + 1 : a, 1) };
      linhas.forEach((l, r) => l.forEach((c, i) => { if (c.h) { const s = { x0: i, x1: i + 1, y0: 8, y1: 8 + c.h, z0: 0, z1: 0, h: c.h, rachado: !!c.r, onda: o, r, c: i }; o.cels.push(s); this.solidos.push(s); this.moveis.push(s); } }));
      for (let c = 0; c < W; c++) { let at = 0, ok = true, esf = 0; for (const l of linhas) { const q = l[c]; if (q.r) { esf += 1; continue; } if (q.h > at + 1) ok = false; if (q.h > at) esf += 0.8; at = q.h; } if (ok) o.rota.push({ c, esf }); }
      this.ondas.push(o);
    }
    atualizar(dt) {
      if (this.onda0) this.onda0.vx = Math.sin(this.t * 0.7) * this.cfg.mare;
      const v = this.vel(), esp = lim(A.espacoInicial - (A.espacoInicial - A.espacoFinal) * this.t / 120, A.espacoFinal, 99);
      this.prox -= dt; if (this.prox <= 0) { this.criarOnda(); this.prox = esp / v; }
      for (const o of this.ondas) {
        let mz = 0, my = 0;
        if (o.y > 0) { const a = o.y; o.vy = (o.vy || 4) + 40 * dt; o.y = Math.max(0, o.y - o.vy * dt); my = o.y - a; if (!o.y) this.ev.push({ t: 'pousou' }); }
        else { mz = v * dt; o.z += mz; }
        for (const s of o.cels) {
          s.z1 = o.z - s.r; s.z0 = s.z1 - 1; s.mz = mz; s.my = my;
          if (s.z0 > this.L - 0.35) { s.cai = (s.cai || 0) + dt; s.off = true; }
          const q = s.cai ? -14 * s.cai * s.cai : 0; s.y0 = o.y + q; s.y1 = s.y0 + s.h;
        }
      }
      if (this.ondas.length && this.ondas[0].z - 3 > this.L + 6) {
        const o = this.ondas.shift(), S = new Set(o.cels); this.solidos = this.solidos.filter(s => !S.has(s)); this.moveis = this.moveis.filter(s => !S.has(s));
      }
    }
    regras(p) {
      if (!this.cfg.semLaser && p.y > -1.5 && (p.x < -0.1 || p.x > this.W + 0.1)) return this.cair(p, 'laser');
      if (p.chao && p.ref === this.piso && p.z < A.espumaBlocos) this.arremessar(p, 0, A.espumaArremesso);
    }
    pensar(p, dt) {
      const ia = p.ia, e = p.ent, t = this.t, v = this.vel(), ruim = 1 - ia.h;
      const o = this.ondas.find(o => o.z - o.prof < p.z + R + 0.05 && o.z < this.L + 2);
      if ((ia.troca -= dt) <= 0) { ia.troca = sorte(1.5, 5); ia.casa = sorte(6.5, 12); ia.passeio = Math.random() < 0.6 ? sorte(1 + ia.h * 1.6, this.W - 1 - ia.h * 1.6) : null; } // ninguém fica parado no mesmo lugar
      const longe = !o || p.z - R - o.z > 4.5; let tx = lim(longe && ia.passeio != null ? ia.passeio : p.x, 0.8, this.W - 0.8), tz = ia.casa;
      if (o) {
        if (ia.onda !== o.id) {
          ia.onda = o.id; ia.passeio = null; ia.des = sorte(-0.1, 0.1); ia.tarde = ia.engano = 0;
          ia.lento = mistura(0.15, 0.55, ruim) * sorte(0.5, 1.6); // tempo de reação
          const perr = mistura(0.02, 0.85, ruim) * (0.5 + v / 5), x = Math.random();
          if (x < perr * 0.35) ia.engano = sorte(1.2, 2.6) * mistura(0.7, 1.9, ruim); // lê errado e vai para a coluna fechada, depois corrige
          else if (x < perr * 0.65) ia.lento += sorte(1, 2.2) * mistura(0.7, 1.7, ruim); // distraído
          else if (x < perr) ia.tarde = sorte(0.35, 1); // pula tarde
          ia.falha = ia.engano > 0;
          if (ia.falha) { const ruins = []; for (let c = 0; c < this.W; c++) if (o.cels.some(s => s.c === c && s.h > 0)) ruins.push(c); ia.col = ruins.sort((a, b) => Math.abs(a + 0.5 - p.x) - Math.abs(b + 0.5 - p.x))[0] ?? 0; }
          else { let m = 1e9; for (const r of o.rota) { const gente = this.jog.reduce((n, q) => n + (q !== p && q.vivo && q.bot && q.ia.onda === o.id && q.ia.col === r.c ? 0.5 : 0), 0); const k = Math.abs(r.c + 0.5 - p.x) + r.esf + gente + (r.c < 2 || r.c > this.W - 3 ? ia.h * 1.2 : 0) + Math.random() * 0.8; if (k < m) { m = k; ia.col = r.c; } } }
        }
        if (ia.engano > 0 && (ia.engano -= dt) <= 0) { ia.falha = false; let m = 1e9; for (const r of o.rota) { const k = Math.abs(r.c + 0.5 - p.x) + r.esf; if (k < m) { m = k; ia.col = r.c; } } }
        tx = ia.col + 0.5 + (ia.des || 0);
        if (ia.lento > 0) { ia.lento -= dt; tx = p.x; }
      }
      const fx = tx - p.x, alinhado = Math.abs(fx) < 0.14;
      e.x = Math.abs(fx) < 0.05 ? 0 : lim(fx * 5, -1, 1);
      e.z = lim((tz - p.z) * 1.2, -0.7, 0.7); if (Math.abs(e.z) < 0.15) e.z = 0;
      if (longe && p.chao && Math.random() < ia.pulinho * dt) e.pulo = true; // pulinho à toa
      if (ia.falha) { if (o && p.z - R - o.z < 0.3 && p.chao && Math.random() < dt * 4) e.pulo = true; return; } // percebe o bloco e tenta pular
      if (o) {
        let frente = null, dist = 99;
        for (const s of o.cels) if (!s.off && s.c === ia.col && s.y1 > p.y + 0.25 && s.z0 < p.z) { const d = p.z - R - s.z1; if (d > -0.6 && d < dist) { dist = d; frente = s; } }
        const dOnda = p.z - R - o.z;
        if (!alinhado && o.y <= 0 && p.y < 0.5 && dOnda > -0.1 && dOnda < Math.abs(fx) / 5 * v + 0.9) e.z = p.z < this.L - 0.8 ? 1 : 0; // ganha tempo recuando
        if (!alinhado && dOnda <= -0.1 && p.chao && o.cels.some(s => !s.off && Math.abs(s.z1 + R - p.z) < 0.12 && s.c === Math.floor(p.x))) { if (Math.abs(p.vx) < 1) { const viz = o.cels.find(s => !s.off && s.c === Math.floor(p.x + Math.sign(fx) * 0.8) && s.r === 0); if (viz && viz.h - p.y <= 1.1) e.pulo = true; else ia.sair = 0.35; } }
        if (ia.sair > 0) { ia.sair -= dt; if (!alinhado) { e.z = 1; e.x = 0; } } // preso num canto: pula de lado ou sai para a frente
        const dentro = p.y > 0.4 && p.chao;
        if (dentro) e.z = p.z > 4.3 ? -1 : 0;
        if (frente && alinhado && ia.tarde > 0 && dist < 0.6 && p.chao) ia.tarde -= dt;
        else if (frente && alinhado && o.y <= 0) {
          if (frente.rachado) { if (dist < 1.6) { e.x *= 0.3; if (p.chao && p.buf <= 0) e.pulo = true; else if (!p.chao && !p.dashou && p.vy < 3.5) { e.x = 0; e.z = -1; e.pulo = true; } } }
          else if (frente.y1 - p.y <= 1.15) { if (dist < 0.45 + v * 0.08 && p.chao) e.pulo = true; if (!p.chao && p.y > frente.y1 - 1.05) e.z = -1; }
        }
        if (!p.chao && p.y > 0.3) e.z = e.z || -0.6;
      }
      this.brigar(p);
    }
  }

  SO.Jogador = Jogador; SO.Mundo = Mundo; SO.BlockDash = BlockDash; SO.sortearBots = sortearBots; SO.distrair = distrair; SO.mistura = mistura; SO.tocaSolido = toca;
})();

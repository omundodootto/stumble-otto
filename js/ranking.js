/* RANKING: temporada de 7 dias e Classificação Global com jogadores de verdade.
   Não há servidor próprio nem cadastro. Cada celular deixa um bilhete com nome do jogo e pontos nos mesmos servidores
   públicos do online (SO.REDE), com a opção "guardar o último". Por isso quem está fora do jogo também aparece.
   Cada celular guarda uma cópia dos bilhetes que viu e devolve os que sumirem de um servidor.
   Quem entende de programação consegue mandar pontos falsos: os limites de valido() só barram exageros. */
(function () {
  const hist = () => { const s = SO.S(); return s.hist = s.hist || { mp: 0, mo: 0, t: [] }; }; // histórico: melhor posição, mais pontos e as 5 últimas temporadas [número, pontos, melhor posição]
  const S = SO.S, C = SO.TEMPORADA, INI = Date.parse(C.inicio), DUR = C.dias * 864e5, CH = 'stumbleOtto.ranking', dec = new TextDecoder(), cod = new TextEncoder();
  let des = 0, certo = !window.SO_VERSAO; // relógio do celular pode estar errado: vale o do site, para virar igual para todos
  const T = SO.temporada = {
    agora: () => Date.now() + des, certo: () => certo,
    numero: () => Math.max(1, Math.floor((T.agora() - INI) / DUR) + 1), fim: () => INI + T.numero() * DUR,
    falta(fim = T.fim()) { const m = Math.max(1, Math.ceil((fim - T.agora()) / 6e4)), d = m / 1440 | 0, h = (m % 1440) / 60 | 0, p = (n, s) => `${n} ${s}${n > 1 ? 's' : ''}`; return d ? p(d, 'dia') + (h ? ' e ' + p(h, 'hora') : '') : h ? p(h, 'hora') + (m % 60 ? ' e ' + p(m % 60, 'minuto') : '') : p(m, 'minuto'); },
    conferir() { // só os Pontos Otto voltam a zero; gemas, skins, troféus, coroas e estrelas ficam
      if (!certo) return; const s = S(), n = T.numero(), de = s.temp || (s.po ? 1 : n); if (s.temp === n) return;
      if (n > de) { const pend = TR.pendentes(de); /* os da temporada que acabou */ pend.forEach(TR.dar); const h = hist(); if (s.po) { h.t.unshift([de, s.po, s.posT || 0]); h.t = h.t.slice(0, 5); } s.posT = 0; if (s.po) s.tempFim = { t: de, po: s.po, pr: pend.length }; s.po = 0; s.part = 0; s.premios = []; s.botsPO = {}; R.bon = null; } else if (n < de) return; // nunca volta para trás
      s.temp = n; if (!s.part && s.po) s.part = Math.ceil(s.po / 100); SO.gravar(); R.trocar(de); if (SO.estado === 'lobby') { SO.lobby(); SO.encher(); }
    }
  };
  /* trilha de prêmios: s.premios guarda os pontos já coletados nesta temporada */
  const TR = SO.trilha = {
    skins: x => [].concat(x.p.skin || []),
    lista: (t = S().temp || T.numero()) => SO.PREMIOS[(t - 1) % SO.PREMIOS.length].map(([q, p]) => ({ po: typeof q === 'number' ? q : SO.PATENTES.find(x => x[0] === q)[1], chegada: typeof q === 'string', p: p.gemas === 'sobe' ? { ...p, gemas: SO.GEMAS_SOBE.primeira + SO.GEMAS_SOBE.mais * (t - 1) } : p })).sort((a, b) => a.po - b.po),
    tem: po => (S().premios || []).includes(po), pendentes: t => TR.lista(t).filter(x => S().po >= x.po && !TR.tem(x.po)),
    dar(x) { const s = S(), p = x.p; (s.premios = s.premios || []).push(x.po); if (p.estrelas) s.estrelas += p.estrelas; if (p.gemas) s.gemas += p.gemas; for (const k of TR.skins(x)) if (!s.skins.includes(k)) s.skins.push(k); if (p.anim && !s.anims.includes(p.anim)) s.anims.push(p.anim); if (p.emote && !s.emotes.includes(p.emote)) s.emotes.push(p.emote); }
  };
  async function acertar() {
    if (!window.SO_VERSAO || document.hidden) return; const a = Date.now();
    try { const r = await fetch('versao.json?h=' + a, { cache: 'no-store' }), b = Date.now(), d = Date.parse(r.headers.get('date')); if (!r.ok || !(await r.json()).v || !(d > INI) || b - a > 8000) return; const x = d + 500 - (a + b) / 2; des = Math.abs(x) < 2000 ? 0 : x; certo = true; acertar.ult = b; tique(); R.mandar(); } catch (e) { }
  }

  const R = SO.ranking = { l: new Map(), t: 0, bon: null }, REAIS = [...new Set(SO.NOMES_BOTS)];
  const topico = (t, id) => `r/${t}/${id}`, linhas = () => SO.rede.linhas;
  const guardar = () => { clearTimeout(guardar.t); guardar.t = setTimeout(() => { try { localStorage.setItem(CH, JSON.stringify({ t: R.t, l: [...R.l.values()] })); } catch (e) { } }, 800); };
  /* pontos possíveis? no máximo 100 por partida, uma vitória a cada 20 s desde o começo da temporada */
  function valido(o) {
    if (!o || typeof o.de !== 'string' || !/^[a-z0-9]{12}$/.test(o.de) || ![o.po, o.j, o.h].every(Number.isInteger)) return null;
    const ini = INI + (R.t - 1) * DUR, seg = (T.agora() - ini) / 1000 + 90; if (o.po < 0 || o.j < 0 || o.po > C.maxPO || o.po > o.j * 100 || o.po > seg * 5 || o.j > seg / 4 || o.h < ini - 3e5 || o.h > T.agora() + 3e5) return null;
    const i = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, c = o.c && typeof o.c === 'object' && Array.isArray(o.c.t) ? o.c : { t: [] };
    const b = {}; let sb = 0; if (o.b && typeof o.b === 'object') for (const k of Object.keys(o.b).slice(0, REAIS.length)) if (REAIS[k] !== undefined && i(o.b[k], 1, o.j * 100) && (sb += o.b[k]) <= o.j * 200) b[k] = o.b[k]; // pontos que os jogadores do computador ganharam nas partidas desta pessoa
    return { de: o.de, n: SO.rede.nomeOk(o.n), po: o.po, j: o.j, h: o.h, b, c: { mp: i(c.mp, 1, 9999) ? c.mp : 0, mo: i(c.mo, 0, C.maxPO) ? c.mo : 0, t: c.t.filter(x => Array.isArray(x) && i(x[0], 1, R.t - 1) && i(x[1], 0, C.maxPO) && i(x[2], 0, 9999)).slice(0, 5).map(x => x.slice(0, 3)) } };
  }
  function entra(r) { const a = R.l.get(r.de); if (a && a.h >= r.h) return false; if (!a && R.l.size >= 400) return false; R.l.set(r.de, r); R.bon = null; return true; }
  R.trocar = velha => { // começa a ouvir a temporada nova e apaga o próprio bilhete da velha
    const n = T.numero(); if (R.t === n) return; const N = SO.rede, B = SO.REDE.base; if (R.t) N.calar(B + topico(R.t, '+')); R.t = n; R.l.clear(); R.bon = null;
    try { const g = JSON.parse(localStorage.getItem(CH)); if (g && g.t === n) for (const o of g.l) { const r = valido(o); if (r) entra(r); } } catch (e) { }
    N.ouvir(B + topico(n, '+')); linhas().forEach(preparar); if (velha && velha < n && N.id) R.apagar = velha; R.mandar();
  };
  const publicar = (linha, r) => linha.publicar(SO.REDE.base + topico(R.t, r.de), cod.encode(JSON.stringify(r)), true);
  R.mandar = () => { // deixa o meu bilhete nos servidores
    const s = S(), N = SO.rede; if (!certo || !N.id || !s.nome || s.temp !== R.t) return;
    const r = { de: N.id, n: SO.meuNome(), po: s.po, j: s.part || 0, h: Math.floor(T.agora()), b: s.botsPO || {}, c: hist() }; linhas().forEach(l => publicar(l, r));
    if (R.apagar && N.conectada()) { N.falar(topico(R.apagar, N.id), null, true); R.apagar = 0; }
  };
  function preparar(linha) { // 8 s depois de ligar: devolve a este servidor o que ele perdeu
    linha.viu = new Map(); clearTimeout(linha.tr); linha.tr = setTimeout(() => {
      if (!linha.ok || !R.t) return; R.completa = R.t; const N = SO.rede; [...R.l.values()].filter(r => !((linha.viu.get(r.de) || 0) >= r.h)).sort((a, b) => N.amigo(b.de) - N.amigo(a.de) || b.po - a.po).slice(0, 20).forEach(r => publicar(linha, r));
    }, 8000);
  }
  R.entrou = linha => { preparar(linha); R.mandar(); };
  R.chegou = (p, c, linha) => {
    if (+p[1] !== R.t || !c.length || c.length > 1800) return; const r = valido(JSON.parse(dec.decode(c))); if (!r || p[2] !== r.de || r.de === SO.rede.id) return;
    if (linha && linha.viu) linha.viu.set(r.de, Math.max(r.h, linha.viu.get(r.de) || 0)); if (entra(r)) { guardar(); clearTimeout(R.tv); R.tv = setTimeout(() => { if (SO.estado === 'lobby') SO.encher(); }, 200); }
  };
  /* jogadores do computador: começam do zero em cada temporada e vão jogando; a conta é igual em todos os celulares */
  const parte = () => SO.lim(1 - (T.fim() - T.agora()) / DUR, 0, 1), MEIO = 432e5 / DUR; // a melhor posição só vale depois de 12 horas de temporada: antes disso qualquer vitória daria o 1º lugar
  const NOMES = SO.NOMES_BOTS.slice(); for (let i = 0; NOMES.length < C.posicoes + 20; i++) NOMES.push(`${SO.NOMES_BOTS[i * 7 % SO.NOMES_BOTS.length].replace(/\d+$/, '').slice(0, 11)} ${11 + i * 13 % 88}`);
  function bots(t = T.numero(), f = parte()) {
    const cheio = SO.semente('temporada' + t), nomes = NOMES.map(n => [cheio(), n]).sort((a, b) => a[0] - b[0]).slice(0, C.posicoes);
    return nomes.map(([, n]) => ({ n, po: R.poBot(n, t, f), bot: 1, v: 'b:' + n }));
  }
  /* cada bot tem uma agenda de partidas sorteada pelo nome e pela temporada, então é a mesma em todos os celulares: joga em sessões, quase sempre de dia,
     e só ganha os pontos quando a partida termina. Uns jogam pouco e outros muito, e quem joga mais também vence mais: aparecem todas as patentes. */
  const MIN = 6e4, H = 60 * MIN, VIRA = Date.parse(C.agenda), DIAS = [1.15, 1.1, 1, 1, .95, .9, .9], agendas = new Map();
  const antiga = (n, t, f) => { const r = SO.semente(n + t), g = Math.pow(r(), 2.2), jogou = Math.floor((4 + g * 220) * Math.pow(f, .4) + g * 20 * f); let po = 0; for (let i = 0; i < jogou; i++) po += SO.PO[r() * 4 | 0]; return po; }; // conta usada até C.agenda: cada bot continua de onde estava, sem pulo de pontos
  function agenda(n, t) {
    const k = n + t; let a = agendas.get(k); if (a) return a; const r = SO.semente(k), g = Math.pow(r(), 2.2), q = SO.semente('agenda' + k), ini = INI + (t - 1) * DUR, fim = ini + DUR, v = .16 + .42 * Math.sqrt(g);
    const total = (C.partidas[0] + g * C.partidas[1]) * (t === 1 ? .8 : 1), base = t === 1 ? antiga(n, 1, (VIRA - ini) / DUR) : 0; let po = base, livre = t === 1 ? VIRA : ini; a = { base, i: [], f: [], l: [], po: [] };
    for (let d = 0; d < C.dias; d++) {
      let falta = Math.round(total / C.dias * (DIAS[d] || 1) * (.7 + q() * .6)); const ses = [];
      while (falta > 0) { const x = Math.min(falta, 3 + (q() * 6 | 0)); falta -= x; ses.push([ini + d * 864e5 + (q() < .07 ? q() * 8 : 8 + Math.pow(q(), .8) * 15) * H, x]); }
      for (const [h, x] of ses.sort((a, b) => a[0] - b[0])) {
        let c = Math.max(h, livre); if (t === 1 && h < VIRA) continue;
        for (let j = 0; j < x; j++) { const e = c + (4 + q() * 4) * MIN, s = q(), l = s < v ? 0 : s < v + (1 - v) * .4 ? 1 : s < v + (1 - v) * .75 ? 2 : 3; if (e >= fim) break; po += SO.PO[l]; a.i.push(c); a.f.push(e); a.l.push(l); a.po.push(po); c = e + (.5 + q() * 1.5) * MIN; }
        livre = c + 10 * MIN;
      }
    }
    if (agendas.size > 1500) agendas.clear(); agendas.set(k, a); return a;
  }
  const feitas = (a, h) => { let x = 0, y = a.f.length; while (x < y) { const m = x + y >> 1; if (a.f[m] <= h) x = m + 1; else y = m; } return x; }; // quantas partidas já terminaram
  R.partidas = (n, q = 5, h = T.agora()) => { // as últimas de um bot, a mais nova primeiro: [há quantos minutos, lugar, pontos ganhos, total depois]; e se está jogando agora
    const a = agenda(n, T.numero()), k = feitas(a, h), b = bonus(n); return { agora: k < a.i.length && (a.i[k] <= h || k > 0 && a.i[k] - a.f[k - 1] < 3 * MIN), l: Array.from({ length: Math.min(q, k) }, (_, j) => k - 1 - j).map(i => [Math.floor((h - a.f[i]) / MIN), a.l[i] + 1, SO.PO[a.l[i]], a.po[i] + b]) };
  };
  R.noticias = (q = 4) => { // o que os bots fizeram agora há pouco, para o alto da Classificação Global
    const s = S(), l = []; let agora = 0; for (const b of bots()) if (!s.bloq.includes(b.n)) { const p = R.partidas(b.n, 2); if (p.agora) agora++; for (const [ha, lugar, pts, po] of p.l) { const sobe = SO.nivelPatente(po) > SO.nivelPatente(po - pts); l.push({ n: b.n, v: b.v, ha, lugar, pts, po, sobe, passou: s.po > 0 && po > s.po && po - pts <= s.po }); } }
    return { agora, l: l.filter(x => x.ha < 180).sort((a, b) => a.ha - b.ha || b.pts - a.pts || a.n.localeCompare(b.n)).slice(0, q) };
  };
  /* além disso, cada bot soma os pontos que ganhou nas partidas ranqueadas contra pessoas. Cada celular conta as suas em s.botsPO e manda no bilhete; a soma de todos os bilhetes dá igual para todo mundo */
  const bonus = n => { if (!R.bon) { const m = R.bon = {}; for (const b of [S().botsPO || {}, ...[...R.l.values()].map(r => r.b || {})]) for (const k in b) m[REAIS[k]] = (m[REAIS[k]] || 0) + b[k]; } return Math.min(C.bonusBot, R.bon[n] || 0); };
  R.poAgora = n => R.poBot(n) + bonus(n);
  R.hoje = n => R.poBot(n) - R.poBot(n, T.numero(), Math.max(0, parte() - 1 / C.dias)); // o que subiu sozinho nas últimas 24 horas
  R.botsGanham = l => { const s = S(), b = s.botsPO = s.botsPO || {}; for (const [n, v] of l) { const k = REAIS.indexOf(n); if (k >= 0 && v > 0) b[k] = (b[k] || 0) + v; } R.bon = null; };
  R.poBot = (n, t = T.numero(), f = parte()) => { const h = INI + (t - 1 + f) * DUR; if (h < VIRA) return antiga(n, t, f); const a = agenda(n, t), k = feitas(a, h); return k ? a.po[k - 1] : a.base; };
  R.lista = () => {
    const s = S(), N = SO.rede, l = bots().filter(b => !s.bloq.includes(b.n)); for (const b of l) b.po += bonus(b.n); for (const r of R.l.values()) if (!s.bloqR.some(b => b.id === r.de)) l.push({ id: r.de, v: r.de, n: r.n, po: r.po, amigo: N.amigo(r.de) });
    l.push({ n: SO.meuNome(), po: s.po, eu: 1, v: 'eu' }); return l.sort((a, b) => b.po - a.po || (a.bot || 0) - (b.bot || 0) || a.n.localeCompare(b.n));
  };
  R.marcar = () => { // anota recordes quando os meus pontos mudam ou quando a lista de gente termina de chegar
    const s = S(), h = hist(), vale = R.completa === R.t && parte() >= MEIO && s.po > 0, k = [R.t, s.po, vale, R.l.size].join(); if (!certo || !R.t || s.temp !== R.t || R.chave === k) return; R.chave = k;
    const p = vale ? R.lista().findIndex(r => r.eu) + 1 : 0; let m = false; if (s.po > h.mo) { h.mo = s.po; m = true; } if (p && (!s.posT || p < s.posT)) { s.posT = p; m = true; } if (p && (!h.mp || p < h.mp)) { h.mp = p; m = true; }
    if (m) { SO.gravar(); R.mandar(); }
  };
  R.jogador = v => { // histórico de quem foi tocado na lista: 'eu', o id de uma pessoa ou 'b:' + nome do computador
    const l = R.lista(), i = l.findIndex(r => r.v === v), r = l[i]; if (!r) return null; let c = r.eu ? hist() : r.bot ? null : R.l.get(r.id).c;
    if (r.bot) { // os do computador são recalculados, então dão igual em todos os celulares
      c = { mp: 0, mo: r.po, t: [] }; const n = T.numero(), lugar = (t, f) => { const b = bots(t, f).sort((a, b) => b.po - a.po || a.n.localeCompare(b.n)), k = b.findIndex(x => x.n === r.n); return k < 0 ? null : [k + 1, b[k].po]; };
      const melhor = (t, ate) => { let m = 0; for (let f = MEIO; f <= ate + 1e-9; f += MEIO) { const x = lugar(t, f); if (x && x[1] && (!m || x[0] < m)) m = x[0]; } return m; };
      for (let t = n - 1; t >= 1 && t >= n - 5; t--) { const x = lugar(t, 1); if (x) { c.t.push([t, x[1], melhor(t, 1)]); c.mo = Math.max(c.mo, x[1]); } }
      for (const m of [melhor(n, parte()), ...c.t.map(x => x[2])]) if (m && (!c.mp || m < c.mp)) c.mp = m;
    }
    const mp = r.po && parte() >= MEIO ? Math.min(c.mp || 9999, i + 1) : c.mp; // nunca pior do que o lugar de agora
    return { n: r.n, r, pos: i + 1, po: r.po, mp, mo: Math.max(c.mo, r.po), t: c.t };
  };
  const tique = () => { if (SO.estado !== 'vitoria' && SO.estado !== 'jogo') { T.conferir(); SO.passe.conferir(); if (certo && !R.t) R.trocar(); R.marcar(); if (S().tempFim || S().passeFim) SO.fimTemporada(); } };
  setInterval(() => { if (Date.now() - (acertar.ult || 0) > (certo ? 6e5 : 15e3)) acertar(); tique(); }, 3000); setTimeout(() => { acertar(); tique(); }, 0);
  document.addEventListener('visibilitychange', acertar);
})();

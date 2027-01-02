/* REDE: jogar de verdade com outros celulares.
   Os aparelhos conversam por servidores públicos e gratuitos de mensagens (MQTT, lista em SO.REDE no dados.js).
   Tudo que passa por eles é público: só vão o nome do jogo, a skin e a posição na partida. Nunca mande dado pessoal.
   Toda mensagem vai pelos dois servidores e a repetida é descartada: se um cair, o jogo segue pelo outro. */
(function () {
  const S = SO.S, cod = new TextEncoder(), dec = new TextDecoder(), BASE = SO.REDE.base;
  const sortear = (n, l) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => l[b % l.length]).join('');
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ', eTexto = x => typeof x === 'string';
  const idOk = x => eTexto(x) && /^[a-z0-9]{12}$/.test(x), codOk = x => eTexto(x) && /^[A-Z]{5}$/.test(x);
  const num = (x, a, b, p) => Number.isFinite(x) ? SO.lim(x, a, b) : p;
  const FEIOS = /caralh|porra|buceta|merda|viad|puta\b|puto\b|arromb|foder|foda|\bcu\b|piroca|penis|nazi|hitler|fuck|shit|nigg|porn|sexo/;
  const nomeOk = x => { const n = eTexto(x) ? x.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) : ''; return !n || FEIOS.test(n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) ? 'Jogador' : n; };

  /* ---------- cliente MQTT 3.1.1 mínimo (QoS 0) ---------- */
  const junta = l => { const r = new Uint8Array(l.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of l) { r.set(b, o); o += b.length; } return r; };
  const txt = s => { const b = cod.encode(s); return junta([[b.length >> 8, b.length & 255], b]); };
  const pacote = (tipo, corpo) => { const t = []; let n = corpo.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; t.push(b); } while (n); return junta([[tipo], t, corpo]); };
  class Linha {
    constructor(url, rede) { this.url = url; this.rede = rede; this.ok = false; this.espera = 1000; this.abrir(); }
    abrir() {
      clearTimeout(this.tv); let w; this.buf = new Uint8Array(0); this.nasc = Date.now();
      try { w = this.ws = new WebSocket(this.url, 'mqtt'); } catch (e) { return; }
      w.binaryType = 'arraybuffer';
      w.onopen = () => { const fim = BASE + 'on/' + this.rede.id; w.send(pacote(0x10, junta([txt('MQTT'), [4, 2 | 4 | 32, 0, 30], txt('so' + sortear(18, 'abcdefghijklmnopqrstuvwxyz0123456789')), txt(fim), [0, 0]]))); };
      w.onmessage = e => { this.visto = Date.now(); this.buf = junta([this.buf, new Uint8Array(e.data)]); this.ler(); };
      w.onclose = () => { if (this.ws !== w) return; const era = this.ok; this.ok = false; if (era) this.rede.mudou(); this.tv = setTimeout(() => this.abrir(), this.espera); this.espera = Math.min(20000, this.espera * 2); };
    }
    ler() {
      for (;;) {
        const b = this.buf; let n = 0, m = 1, i = 1, x; do { if (i >= b.length) return; if (i > 4) return this.ws.close(); x = b[i++]; n += (x & 127) * m; m *= 128; } while (x & 128);
        if (n > 65536) return this.ws.close(); if (b.length < i + n) return; const c = b.subarray(i, i + n), t = b[0]; this.buf = b.slice(i + n);
        if (t >> 4 === 2) { if (c[1]) return this.ws.close(); this.ok = true; this.espera = 1000; for (const s of this.rede.assin) this.assinar(s); this.rede.entrou(this); }
        else if (t >> 4 === 3 && c.length > 1) { const l = c[0] << 8 | c[1], q = t >> 1 & 3; try { this.rede.chegou(dec.decode(c.subarray(2, 2 + l)), c.slice(2 + l + (q ? 2 : 0)), t & 1, null, this); } catch (e) { } }
      }
    }
    manda(p) { if (this.ok && this.ws.readyState === 1 && this.ws.bufferedAmount < 60000) { this.ws.send(p); return true; } }
    assinar(t) { this.manda(pacote(0x82, junta([[0, 1], txt(t), [0]]))); }
    largar(t) { this.manda(pacote(0xa2, junta([[0, 2], txt(t)]))); }
    publicar(t, c, fica) { return this.manda(pacote(fica ? 0x31 : 0x30, junta([txt(t), c]))); }
    cuidar() { // mantém viva e troca a conexão que morreu calada (comum no iPhone ao voltar de outro app)
      const a = Date.now(); if (this.ok) { this.manda(Uint8Array.of(0xc0, 0)); if (a - this.visto > 25000) this.refazer(); } else if (a - this.nasc > 12000 && this.ws && this.ws.readyState === 0) this.refazer();
    }
    refazer() { const w = this.ws; this.ws = null; this.ok = false; this.espera = 1000; try { w && w.close(); } catch (e) { } this.abrir(); this.rede.mudou(); }
  }

  const N = SO.rede = { id: '', linhas: [], assin: new Set(), on: new Map(), direto: new Map(), sala: null, part: null, convite: null, ligada: false };
  const vistos = new Set(); let seq = 0;
  N.nomeOk = (x, v) => { const n = nomeOk(x); return v && n === 'Jogador' ? v : n; }; N.conectada = () => N.linhas.some(l => l.ok);
  N.mudou = () => { if (SO.redeMudou) SO.redeMudou(); };
  const ouvir = t => { N.assin.add(t); N.linhas.forEach(l => l.assinar(t)); }, calar = t => { N.assin.delete(t); N.linhas.forEach(l => l.largar(t)); };
  const falar = (t, o, fica) => { const c = o ? cod.encode(JSON.stringify(Object.assign({ m: N.id.slice(0, 6) + sortear(4, LETRAS) + ++seq, de: N.id, n: SO.meuNome(), h: Date.now() }, o))) : new Uint8Array(0); if (o && t[0] === 's') for (const d of N.direto.values()) d.mandar(c); return N.linhas.map(l => l.publicar(BASE + t, c, fica)).some(Boolean); };
  Object.assign(N, { ouvir, calar, falar });
  const bloqueado = N.bloqueado = id => S().bloqR.some(b => b.id === id);
  const amigo = N.amigo = id => S().amigosR.some(a => a.id === id);

  N.ligar = () => {
    if (N.ligada || !window.SO_VERSAO || !S().nome || !window.WebSocket) return; N.ligada = true;
    const s = S(); if (!idOk(s.id)) { s.id = sortear(12, 'abcdefghijklmnopqrstuvwxyz0123456789'); SO.gravar(); } N.id = s.id;
    N.assin.add(BASE + 'on/+'); N.assin.add(BASE + 'u/' + N.id + '/+');
    N.linhas = (window.SO_SERVIDORES || SO.REDE.servidores).map(u => new Linha(u, N));
    setInterval(() => N.linhas.forEach(l => l.cuidar()), 10000); setInterval(presenca, 25000); setInterval(batida, 2000);
    addEventListener('pagehide', () => { falar('on/' + N.id, null, true); });
    const volta = () => { if (document.hidden) return; for (const l of N.linhas) if (!l.ok || Date.now() - l.visto > 12000) l.refazer(); presenca(); }; document.addEventListener('visibilitychange', volta); addEventListener('pageshow', e => { if (e.persisted) volta(); }); addEventListener('online', volta);
  };
  N.entrou = linha => { presenca(); batida(); SO.ranking.entrou(linha); SO.doar.entrou(); N.mudou(); };
  const onde = () => SO.estado !== 'lobby' ? 'jogo' : N.sala ? 'sala' : 'lobby';
  const presenca = N.presenca = () => { if (!N.ligada || document.hidden) return; falar('on/' + N.id, S().invisivel ? null : { e: onde(), po: S().po }, true); };
  N.online = () => { const a = Date.now(); for (const [k, v] of N.on) if (a - v.v > 75000) N.on.delete(k); return [...N.on.values()].filter(p => !bloqueado(p.id)).sort((a, b) => (amigo(b.id) - amigo(a.id)) || a.n.localeCompare(b.n)); };

  N.chegou = (topico, c, guardada, canal, linha) => {
    if (!topico.startsWith(BASE)) return; const p = topico.slice(BASE.length).split('/');
    if (p[0] === 's' && p[2] === 'b') { if (N.part && N.sala && p[1] === N.sala.cod) N.part.receber(c); return; }
    if (p[0] === 'r') return SO.ranking.chegou(p, c, linha);
    if (!c.length) { const a = p[0] === 'on' && N.on.get(p[1]); if (a) a.v = Math.min(a.v, Date.now() - 42000); return; } // caiu de um servidor: some em 30 s se não der sinal pelo outro
    if (c.length > 6000) return; const o = JSON.parse(dec.decode(c)); if (!o || !idOk(o.de) || !eTexto(o.m) || o.m.length > 40 || o.de === N.id || (canal && canal !== o.de) || vistos.has(o.m)) return;
    vistos.add(o.m); if (vistos.size > 600) { let k = 300; for (const x of vistos) { if (!k--) break; vistos.delete(x); } }
    o.n = nomeOk(o.n); const velha = Date.now() - num(o.h, 0, 1e15, 0);
    if (p[0] === 'on') { if (p[1] !== o.de || (guardada && velha > 180000) || N.on.size > 500) return; const a = N.on.get(o.de); N.on.set(o.de, { id: o.de, n: o.n, e: ['jogo', 'sala'].includes(o.e) ? o.e : 'lobby', po: poOk(o.po), v: Date.now() }); const am = S().amigosR.find(x => x.id === o.de); if (am && am.n !== o.n) { am.n = o.n; SO.gravar(); } if (!a || a.n !== o.n || a.e !== o.e || a.po !== o.po) N.mudou(); return; }
    if (p[0] === 'u' && o.t === 'gemasok') return SO.doar.chegou(o, topico.slice(BASE.length)); // vale até de quem foi bloqueado depois: a doação já foi entregue
    if (bloqueado(o.de)) { return; }
    if (p[0] === 'u') return recado(o, topico.slice(BASE.length), guardada, velha);
    if (p[0] === 's' && N.sala && p[1] === N.sala.cod) naSala(o);
  };

  /* ---------- amigos e convites ---------- */
  function recado(o, t, guardada, velha) {
    const s = S();
    if (o.t === 'gemas') return SO.doar.chegou(o, t);
    if (o.t === 'amigo' || o.t === 'aceito') {
      if (guardada) falar(t, null, true); // já foi lido: apaga do servidor
      const enviado = s.convites.some(c => c.id === o.de && c.de === 'enviado'); if (amigo(o.de)) return;
      if (enviado) { s.convites = s.convites.filter(c => c.id !== o.de); s.amigosR.push({ id: o.de, n: o.n, vk: SO.voz.chaveOk(o.vk) }); SO.aviso(`${o.n} agora é seu amigo`, 'bom'); if (o.t === 'amigo') falar(`u/${o.de}/${N.id}`, { t: 'aceito', vk: SO.voz.minha() }, true); }
      else if (o.t === 'amigo' && !s.convites.some(c => c.id === o.de) && s.convites.length < 50) { s.convites.push({ id: o.de, n: o.n, de: 'recebido', vk: SO.voz.chaveOk(o.vk) }); SO.aviso(`${o.n} quer ser seu amigo`, 'bom'); SO.som('moeda'); }
      SO.gravar(); return N.mudou();
    }
    if (o.t === 'convite' && codOk(o.sala) && velha < 180000 && !(N.sala && N.sala.cod === o.sala)) { N.convite = { de: o.de, n: o.n, sala: o.sala, rq: modoOk(o.rq), ate: Date.now() + 120000 }; SO.som('moeda'); SO.mostrarConvite(); }
    if (o.t === 'naovai') SO.aviso(`${o.n} não pode jogar agora`);
  }
  N.pedirAmizade = (id, n) => { const s = S(); if (amigo(id) || s.convites.some(c => c.id === id)) return; s.convites.push({ id, n, de: 'enviado' }); SO.gravar(); falar(`u/${id}/${N.id}`, { t: 'amigo', vk: SO.voz.minha() }, true); };
  N.aceitarAmizade = id => { const s = S(), c = s.convites.find(c => c.id === id); if (!c) return; s.convites = s.convites.filter(x => x !== c); s.amigosR.push({ id, n: c.n, vk: c.vk }); SO.gravar(); falar(`u/${id}/${N.id}`, { t: 'aceito', vk: SO.voz.minha() }, true); };
  N.chamar = id => { if (!N.sala) N.criarSala(); return falar(`u/${id}/${N.id}c`, { t: 'convite', sala: N.sala.cod, rq: N.sala.rq }); };
  N.responder = vai => { const c = N.convite; N.convite = null; SO.mostrarConvite(); if (!c) return; if (vai) return c.sala; falar(`u/${c.de}/${N.id}c`, { t: 'naovai' }); };

  /* ---------- ligação direta entre celulares (WebRTC) ----------
     Mais rápida que passar pelos servidores. Se a rede de alguém não deixar, a partida segue pelos servidores.
     O recado para se acharem leva o endereço de internet, então vai cifrado: só o outro celular consegue ler. */
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), chaveOk = c => eTexto(c) && /^[A-Za-z0-9+/=]{88}$/.test(c) ? c : undefined;
  let par = null, chavePub; const sub = window.RTCPeerConnection && window.crypto && crypto.subtle;
  if (sub) sub.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']).then(async k => { chavePub = b64(await sub.exportKey('raw', k.publicKey)); par = k; }).catch(() => { });
  const segredo = async c => sub.deriveKey({ name: 'ECDH', public: await sub.importKey('raw', de64(c), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, par.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const cifrar = async (k, t) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + '.' + b64(await sub.encrypt({ name: 'AES-GCM', iv }, k, cod.encode(t))); };
  const decifrar = async (k, t) => { const [a, b] = t.split('.'); return dec.decode(await sub.decrypt({ name: 'AES-GCM', iv: de64(a) }, k, de64(b))); };
  class Direto {
    constructor(id, chave, chama, r) { Object.assign(this, { id, chave, chama, r, nasc: Date.now(), visto: 0, ok: false }); N.direto.set(id, this); this.preparar(); }
    preparar() {
      const pc = this.pc = new RTCPeerConnection({ iceServers: [{ urls: SO.REDE.achar }] });
      const usar = c => { this.cn = c; c.binaryType = 'arraybuffer'; c.onopen = () => { this.ok = true; this.visto = Date.now(); N.mudou(); }; c.onclose = () => this.fechar(); c.onmessage = e => { if (!(e.data instanceof ArrayBuffer) || e.data.byteLength > 6000 || !N.sala) return; this.visto = Date.now(); const b = new Uint8Array(e.data); try { if (b[0] === 123) N.chegou(`${BASE}s/${N.sala.cod}/j`, b, 0, this.id); else if (N.part) N.part.receber(b, this.id); } catch (x) { } }; };
      if (this.chama) usar(pc.createDataChannel('jogo', { ordered: false, maxRetransmits: 0 })); else pc.ondatachannel = e => usar(e.channel);
      pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.fechar(); };
    }
    async descrever(d) { // espera juntar os caminhos e manda tudo de uma vez
      const pc = this.pc; await pc.setLocalDescription(d); await new Promise(f => { if (pc.iceGatheringState === 'complete') return f(); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') f(); }; setTimeout(f, 2500); });
      if (N.direto.get(this.id) === this && N.sala) falar(`s/${N.sala.cod}/j`, { t: 'rtc', para: this.id, r: this.r, x: await cifrar(await segredo(this.chave), JSON.stringify(pc.localDescription)) });
    }
    mandar(c) { if (this.ok && this.cn.readyState === 'open' && this.cn.bufferedAmount < 20000) try { this.cn.send(c); return true; } catch (e) { } return false; }
    get viva() { return this.ok && Date.now() - this.visto < 1500; }
    fechar() { if (N.direto.get(this.id) === this) { N.direto.delete(this.id); tentei.set(this.id, Date.now()); } this.ok = false; try { this.pc.close(); } catch (e) { } }
  }
  const tentei = new Map();
  function ligarDiretos() { // quem tem o id menor chama
    const s = N.sala, a = Date.now(); if (!par || !s) return;
    for (const d of [...N.direto.values()]) if (!s.jog.some(p => p.id === d.id) || (!d.ok && a - d.nasc > 15000) || (d.ok && a - d.visto > 8000)) d.fechar();
    for (const p of s.jog) if (p.id > N.id && p.c && a - p.v < 9000 && !N.direto.has(p.id) && a - (tentei.get(p.id) || 0) > 10000) { const d = new Direto(p.id, p.c, true, sortear(6, LETRAS)); d.pc.createOffer().then(o => d.descrever(o)).catch(() => d.fechar()); }
  }
  async function sinal(o) {
    const s = N.sala, p = s && s.jog.find(p => p.id === o.de); if (!par || !p || !p.c || !eTexto(o.x) || !eTexto(o.r)) return;
    try {
      const d = JSON.parse(await decifrar(await segredo(p.c), o.x)); let q = N.direto.get(o.de);
      if (d.type === 'offer' && o.de < N.id) { if (q) q.fechar(); q = new Direto(o.de, p.c, false, o.r.slice(0, 6)); await q.pc.setRemoteDescription(d); await q.descrever(await q.pc.createAnswer()); }
      else if (d.type === 'answer' && q && q.chama && q.r === o.r) await q.pc.setRemoteDescription(d);
    } catch (e) { }
  }

  /* ---------- sala: quem criou (dono) guarda a lista; os outros avisam que estão lá a cada 2 s ---------- */
  const corOk = c => eTexto(c) && /^#[0-9a-f]{6}$/i.test(c);
  // camisa da coleção vai com o id e também com as cores, para quem ainda está com o jogo antigo ver parecida (ele não conhece o id nem os desenhos novos)
  const ANTIGO = { banda: 'h', xadrez: 'h', golav: 'peito', diagonal2: 'diagonal', meio: 'v', meiad: 'diagonal', cruz: 'faixa', fade: 'h' };
  const pub = k => { if (k.r === 'criada') return { d: k.d, c: k.c, g: k.g, s: k.s, m: k.m }; if (!SO.NOVAS.includes(k)) return k.id; const d = ANTIGO[k.d] || k.d, r = d === 'v' || d === 'h' ? k.c[0] : k.c[1] || k.c[0]; return { id: k.id, d, c: [k.c[0], k.c[1] || r, k.c[2] || r], g: k.g, s: k.s, m: k.m }; };
  const skinPub = () => pub(SO.skinDe(S().eq.skin));
  const animPub = () => { const a = SO.animDe(S().eq.anim); return a.passos || a.id; };
  N.skinD = k => { if (eTexto(k)) return SO.CAMISAS.find(x => x.id === k) || SO.SKINS[0]; const nova = k && eTexto(k.id) && SO.NOVAS.find(x => x.id === k.id); if (nova) return nova; if (k && ['liso', 'degrade', 'v', 'h', 'faixa', 'diagonal', 'peito'].includes(k.d) && Array.isArray(k.c) && k.c.length === 3 && [...k.c, k.g, k.s, k.m].every(corOk)) return { id: 'outro', r: 'criada', d: k.d, c: k.c, g: k.g, s: k.s, m: k.m }; return SO.SKINS[0]; };
  N.animD = a => { if (a && typeof a === 'object') { const p = {}; for (const k of ['bracos', 'pernas', 'corpo']) p[k] = num(a[k] | 0, 0, SO.MOVS[k].length - 1, 0); p.vel = num(a.vel, 1, 6, 3); p.pulo = num(a.pulo, 0, 4, 1); return { id: 'danca' + JSON.stringify(p), passos: p }; } return SO.ANIMS.find(x => x.id === a) || SO.ANIMS[0]; };
  const mapaPub = m => m.meu ? { nome: m.nome, tema: m.tema, tipo: m.tipo, sub: m.sub, p: m.p, vel: m.vel, grav: m.grav, id: m.id } : m.id;
  const mapaOk = N.mapaOk = m => {
    if (eTexto(m)) return SO.MAPAS.find(x => x.id === m) || SO.MAPAS[0]; if (!m || !['bloco', 'corrida', 'arena'].includes(m.tipo) || !Object.hasOwn(SO.TEMAS, m.tema)) return SO.MAPAS[0];
    const r = { id: String(m.id).slice(0, 24), nome: eTexto(m.nome) ? m.nome.slice(0, 24) : 'Mapa', tema: m.tema, tipo: m.tipo, vel: num(m.vel, .5, 2, 1), grav: m.grav ? num(m.grav, .3, 1, undefined) : undefined, meu: true };
    if (r.tipo === 'arena') r.sub = ['laser', 'mel', 'bomba'].includes(m.sub) ? m.sub : 'laser';
    if (r.tipo === 'corrida') { if (!Array.isArray(m.p)) return SO.MAPAS[0]; r.p = m.p.filter(x => SO.PEDACOS.includes(x)).slice(0, 10); if (!r.p.length) return SO.MAPAS[0]; } return r;
  };
  /* Time contra Time: sala.tm = { t: [camisa do time 0, camisa do time 1], n: jogadores por time }. Cada pessoa tem um lado (0 ou 1) */
  const camisa = x => eTexto(x) && SO.CAMISAS.some(c => c.id === x), ladoOk = x => x === 0 || x === 1;
  const tmOk = N.tmOk = x => x && Array.isArray(x.t) && camisa(x.t[0]) && camisa(x.t[1]) && x.t[0] !== x.t[1] ? { t: [x.t[0], x.t[1]], n: Math.round(num(x.n, 1, SO.TIMES.maximo, SO.TIMES.porTime)) } : null;
  const doLado = (l, k) => l.filter(p => (p.lado || 0) === k).length;
  N.tamTime = (l, n) => Math.max(n, doLado(l, 0), doLado(l, 1));
  N.trocarLado = () => { const s = N.sala, p = s && s.jog.find(p => p.id === N.id); if (!p) return; N.lado = p.lado = p.lado ? 0 : 1; batida(); };
  const REGRAS = [0, 11, 9]; // menor r1 que serve para cada modo de sala
  const modoOk = x => x === 2 ? 2 : x ? 1 : 0; // modo da sala: 0 livre, 1 Ranqueado, 2 Eventos
  const poOk = x => Math.round(num(x, 0, 1e6, 0));
  const MAX = SO.REDE.maxJogadores, novaSala = (c, dono) => ({ cod: c, dono, sou: dono === N.id, jog: [], mapa: SO.mapaDe(S().mapaSala || 'block'), bots: S().botsSala !== false, rq: 0, tm: null, visto: Date.now(), des: 0, rtt: 1e9, h0: Date.now() });
  const eu = () => ({ id: N.id, n: SO.meuNome(), k: skinPub(), a: animPub(), c: chavePub, po: S().po, j: SO.estado !== 'lobby' ? 1 : 0, r1: 11, lado: N.lado, tc: S().time, v: Date.now() }); // r1: versão das regras do Ranqueado e dos Eventos em sala. Mudou a arena ou o prêmio? Aumente aqui e em REGRAS
  function abrirSala(s) { N.sala = s; SO.voz.entrou(); ouvir(`${BASE}s/${s.cod}/j`); ouvir(`${BASE}s/${s.cod}/b`); batida(); presenca(); N.mudou(); }
  N.criarSala = (rq, tm) => { N.sairSala(); N.lado = 0; const s = novaSala(sortear(5, LETRAS), N.id); s.rq = modoOk(rq); s.tm = tmOk(tm); s.jog = [eu()]; abrirSala(s); };
  N.entrarSala = c => { c = String(c || '').toUpperCase().trim(); if (!codOk(c)) return false; if (N.sala && N.sala.cod === c) return true; N.sairSala(); N.lado = null; abrirSala(novaSala(c, null)); return true; };
  N.sairSala = () => { const s = N.sala; if (!s) return; falar(`s/${s.cod}/j`, { t: s.sou ? 'fecha' : 'sai' }); calar(`${BASE}s/${s.cod}/j`); calar(`${BASE}s/${s.cod}/b`); N.sala = null; for (const d of [...N.direto.values()]) d.fechar(); SO.voz.cuidar(); presenca(); N.mudou(); };
  N.link = () => location.origin + location.pathname + '?sala=' + N.sala.cod;
  const mandaSala = () => { const s = N.sala; falar(`s/${s.cod}/j`, { t: 'sala', jog: s.jog.map(({ id, n, k, a, c, po, j, lado, tc, v }) => ({ id, n, k, a, c, po, j, lado, tc, aus: Date.now() - v > 9000 ? 1 : 0 })), mapa: mapaPub(s.mapa), bots: s.bots, rq: s.rq, tm: s.tm, ...SO.voz.meu() }); };
  N.batida = () => batida();
  function batida() {
    SO.voz.cuidar();
    const s = N.sala; if (!s || document.hidden) return; const a = Date.now();
    ligarDiretos();
    if (s.sou) { Object.assign(s.jog[0], eu()); const n = s.jog.length; s.jog = s.jog.filter((p, i) => !i || a - p.v < 90000); mandaSala(); if (n !== s.jog.length) N.mudou(); }
    else falar(`s/${s.cod}/j`, Object.assign({ t: 'entra', a0: a }, eu(), SO.voz.meu()));
    N.mudou();
  }
  N.configurar = (mapa, bots, rq, tm) => { const s = N.sala; if (!s || !s.sou) return; if (rq !== undefined) s.rq = modoOk(rq); if (tm !== undefined) s.tm = tmOk(tm); if (mapa) { s.mapa = SO.mapaDe(mapa); S().mapaSala = s.mapa.id; } if (bots !== undefined) { s.bots = bots; S().botsSala = bots; } SO.gravar(); mandaSala(); N.mudou(); };
  N.presentes = () => N.sala.jog.filter(p => p.id === N.id || Date.now() - p.v < 9000);
  N.nivelSala = l => Math.ceil(l.reduce((a, p) => a + SO.nivelPatente(p.po || 0), 0) / l.length); // dificuldade do Ranqueado em sala: a média das patentes, arredondada para cima
  /* time do coração de quem joga junto: uma partida com o de cada um. A vez fica guardada no celular do dono da sala, para cada grupo de amigos */
  const revezar = l => {
    const t = l.filter(p => p.tc); if (!t.length) return null; const v = S().vezT || (S().vezT = {}), k = t.map(p => p.id).sort().join(), i = v[k] || 0;
    delete v[k]; v[k] = i + 1; for (const x of Object.keys(v).slice(0, -30)) delete v[x]; SO.gravar(); return t[i % t.length].tc;
  };
  N.comecar = () => {
    const s = N.sala; if (!s || !s.sou) return; const pres = N.presentes(); if (pres.length < 2) return SO.aviso('Espere pelo menos um amigo entrar', 'ruim'); if (pres.some(p => p.j && p.id !== N.id)) return SO.aviso('Ainda tem gente terminando a outra partida', 'ruim');
    if (s.tm && !s.bots && !(doLado(pres, 0) && doLado(pres, 1))) return SO.aviso('Cada time precisa de alguém. Troque de time ou complete com o computador.', 'ruim');
    const pede = s.tm ? REGRAS[1] : !s.rq && s.mapa.ondas ? 6 : REGRAS[s.rq], velho = pres.find(p => p.id !== N.id && !(p.r1 >= pede) && pede); if (velho) return SO.aviso(`${velho.n} precisa fechar e abrir o jogo para jogar ${s.rq === 2 ? 'o Evento' : s.rq ? 'o Ranqueado' : s.tm ? 'Time contra Time' : 'esse mapa'}`, 'ruim');
    const mr = s.rq === 1 && SO.sortearRanq(); let tm = s.tm, lados = pres.map(p => p.lado || 0);
    if (mr && mr.emTimes) { const n = Math.max(SO.TIMES.noRanqueado, Math.ceil(pres.length / 2)); tm = { t: null, n }; lados = pres.map((p, i) => i < n ? 0 : 1); } // Ranqueado em times: amigos juntos até encher o time
    const bots = s.rq === 2 ? SO.botsSorteio().slice(0, SO.EVENTO_BOTS) : s.rq ? SO.botsPerto(N.nivelSala(pres)).slice(0, Math.max(0, (tm ? 2 * tm.n : SO.RANQ_VAGAS) - pres.length)) : null; // o dono escolhe os bots, para serem os mesmos em todos os celulares
    if (tm && !tm.t) { // camisas: a dupla se reveza entre os times dela; do outro lado vale o time de alguém de lá, diferente do nosso
      const q = [0, 1].map(t => lados.filter(x => x === t).length), la = bots.filter(() => { const t = q[1] < q[0] ? 1 : 0; q[t]++; return t; }), a = revezar(pres.filter((p, i) => !lados[i])) || SO.TIMES.padrao[0], deLa = pres.filter((p, i) => lados[i]), b = revezar(deLa);
      tm.t = [a, b && b !== a ? b : SO.adversario((deLa.length ? deLa.map(p => p.tc) : []).concat(la.map(x => SO.timeBot(x[0]))), a)];
    }
    const msg = { t: 'comeca', pid: 1 + (Math.random() * 65000 | 0), sem: sortear(8, LETRAS), t0: Date.now() + 4500, tm, tp: SO.temporada.numero(), jog: pres.map(({ id, n, k, a, po }, i) => ({ id, n, k, a, po, lado: lados[i] })), mapa: mr ? mr.id : s.rq ? SO.MAPAS[0].id : mapaPub(s.mapa), bots: s.bots };
    if (s.rq === 2) msg.ev = 1; if (bots) msg.rq = bots;
    for (const t of [0, 400, 1000, 2000]) setTimeout(() => { if (N.sala === s) falar(`s/${s.cod}/j`, msg); }, t); iniciar(msg, N.id);
  };
  function naSala(o) {
    const s = N.sala, a = Date.now();
    if (s.sou) {
      if (o.t === 'entra') {
        let p = s.jog.find(p => p.id === o.de); const novo = !p; if (novo) { if (s.jog.length >= MAX) return falar(`s/${s.cod}/j`, { t: 'cheia', para: o.de }); p = { id: o.de }; s.jog.push(p); SO.som('moeda'); SO.aviso(`${o.n} entrou na sala`, 'bom'); }
        const la = p.lado; p.lado = ladoOk(o.lado) ? o.lado : ladoOk(la) ? la : s.jog[0].lado ? 1 : 0; // quem entra cai no time do dono da sala (pedido do Julio) e pode trocar
        Object.assign(p, { n: o.n, k: pub(N.skinD(o.k)), a: o.a && typeof o.a === 'object' ? N.animD(o.a).passos : N.animD(o.a).id, c: chaveOk(o.c), po: poOk(o.po), j: o.j ? 1 : 0, r1: Math.round(num(o.r1, 0, 99, 0)), tc: camisa(o.tc) ? o.tc : undefined, v: a });
        falar(`s/${s.cod}/j`, { t: 'pong', para: o.de, a0: o.a0 }); if (novo || la !== p.lado) { mandaSala(); N.mudou(); }
      }
      if (o.t === 'sai') { const n = s.jog.length; s.jog = s.jog.filter(p => p.id !== o.de); if (n !== s.jog.length) { SO.aviso(`${o.n} saiu da sala`); mandaSala(); N.mudou(); } }
      return;
    }
    if (s.dono && o.de !== s.dono) return;
    if (o.t === 'sala' && Array.isArray(o.jog)) { s.dono = o.de; s.donoNome = o.n; s.visto = a; s.mapa = mapaOk(o.mapa); s.bots = !!o.bots; s.rq = modoOk(o.rq); s.tm = tmOk(o.tm); s.jog = o.jog.slice(0, MAX).filter(p => p && idOk(p.id)).map(p => ({ id: p.id, n: nomeOk(p.n), k: p.k, a: p.a, c: chaveOk(p.c), po: poOk(p.po), j: p.j ? 1 : 0, lado: p.lado === 1 ? 1 : 0, tc: camisa(p.tc) ? p.tc : undefined, v: p.aus ? 0 : a })); N.mudou(); }
    if (o.t === 'pong' && o.para === N.id && Number.isFinite(o.a0) && Number.isFinite(o.h)) { const r = a - o.a0; if (r >= 0 && r < 5000) { s.rtt *= 1.03; if (r <= s.rtt) { s.rtt = r; s.des = o.h + r / 2 - a; } } } // acerta o relógio pelo do dono
    if (o.t === 'fecha') { calar(`${BASE}s/${s.cod}/j`); if (!N.part) { calar(`${BASE}s/${s.cod}/b`); N.sala = null; presenca(); N.mudou(); } else s.fechada = true; SO.aviso(`${o.n} fechou a sala`); }
    if (o.t === 'cheia' && o.para === N.id && !s.dono) { N.sairSala(); SO.aviso('Essa sala já está cheia', 'ruim'); }
    if (o.t === 'comeca') iniciar(o, o.de);
  }

  /* ---------- partida ----------
     O mundo (blocos, pistas, lasers) é igual em todos porque sai da mesma semente e do mesmo relógio.
     Cada celular manda no próprio jogador; os bots são do primeiro humano da lista que estiver presente. */
  const TAM = 27, CAB = 10, q100 = v => SO.lim(Math.round(v * 100), -32700, 32700);
  function iniciar(o, dono) {
    const s = N.sala; if (N.part || SO.estado !== 'lobby' || !Number.isInteger(o.pid) || s.ultima === o.pid || !Array.isArray(o.jog) || !eTexto(o.sem)) return;
    const gente = o.jog.slice(0, MAX).filter(p => p && idOk(p.id)), i = gente.findIndex(p => p.id === N.id); if (i < 0) return;
    if (s.rtt > 1e8 && !s.sou) s.des = num(o.h - Date.now(), -1e13, 1e13, 0); // ainda sem medida: usa a hora da mensagem
    const falta = num(o.t0, 0, 1e15, 0) - (Date.now() + s.des); if (falta < -4000 || falta > 15000) return; s.ultima = o.pid;
    const mapa = mapaOk(o.mapa), p = new Partida(o.pid, i, o.t0, s.des, gente.length); N.part = p; N.convite = null; SO.mostrarConvite();
    const tm = tmOk(o.tm), rq = Array.isArray(o.rq), ev = rq && !!o.ev, vagas = rq ? o.rq.slice(0, Math.max(0, ev ? SO.EVENTO_BOTS : (tm ? 2 * tm.n : SO.RANQ_VAGAS) - gente.length)).filter(b => Array.isArray(b) && SO.NOMES_BOTS.includes(b[0])).map(b => [b[0], poOk(b[1])]) : null;
    SO.iniciar({ modo: ev ? 'evento' : rq ? 'ranqueado' : 'online', nivel: rq ? N.nivelSala(gente.map(g => ({ po: poOk(g.po) }))) : 0, vagas, mapa, online: p, gente: gente.map(g => ({ id: g.id, nome: nomeOk(g.n), skinD: N.skinD(g.k), animD: N.animD(g.a), po: poOk(g.po), time: tm ? (g.lado === 1 ? 1 : 0) : null })), times: tm ? tm.t : undefined, semente: o.sem.slice(0, 16), eu: i, n: rq ? gente.length + vagas.length : tm && o.bots ? 2 * N.tamTime(gente, tm.n) : o.bots ? Math.max(gente.length, mapa.tipo === 'bloco' ? 8 : 10) : gente.length, emotes: ev ? SO.EVENTO_EMOTES : rq ? SO.ranqEmotes(Number.isInteger(o.tp) ? o.tp : SO.temporada.numero()) : SO.EMOTES.map(e => e.id), facil: !rq }); presenca();
  }
  class Partida {
    constructor(pid, i, t0, des, ng) { Object.assign(this, { pid, i, t0, des, ng, sq: 0, ult: 0, ultS: 0, eco: Date.now() + 5000, caiu: false, tq: Date.now(), passos: 0, rx: Array.from({ length: ng }, () => ({ sq: -1, t: 0, v: Date.now() + 5000, sumiu: false })), ev: 0, vistoEv: new Set(), tent: 0 }); }
    relogio() { return (Date.now() + this.des - this.t0) / 1000; }
    ligar(m) { this.m = m; this.donos(); }
    dono() { const a = Date.now(); for (let k = 0; k < this.ng; k++) if (k === this.i || (!this.rx[k].sumiu && a - this.rx[k].v < 2500)) return k; }
    donos() { const d = this.dono() === this.i; this.m.jog.forEach((p, k) => { p.remoto = k < this.ng ? k !== this.i : !d; }); }
    /* O servidor devolve a minha própria mensagem (eco). Sem eco e sem ligação direta, quem caiu fui eu, e não os outros:
       a partida continua na tela, mas não vale pontos. Sem isso, desligar a internet daria o 1º lugar. */
    ligado(ms) { return Date.now() - this.eco < ms || SO.P.cfg.gente.some((p, k) => k !== this.i && !this.rx[k].sumiu && (N.direto.get(p.id) || {}).viva); }
    cair() { if (this.caiu) return; this.caiu = true; if (SO.P.cfg.modo !== 'online' && !SO.P.acabou) SO.aviso('Sua conexão caiu. Esta partida não vai valer prêmio', 'ruim'); }
    vale() { return !this.caiu && this.ligado(4000); }
    quadro() { // chamado a cada quadro
      const a = Date.now(), m = this.m; this.donos(); if (!this.ligado(8000)) this.cair();
      for (let k = 0; k < this.ng; k++) { const r = this.rx[k], p = m.jog[k]; if (k !== this.i && !r.sumiu && a - r.v > 7000) { r.sumiu = true; if (!this.ligado(3500)) this.cair(); else if (N.sala) falar(`s/${N.sala.cod}/j`, { t: 'ev', pid: this.pid, e: 'caiu', i: k }); this.tirar(p); } }
      const dq = Math.min(100, a - this.tq) / 1000, s = N.sala; this.tq = a; if (s && !s.sou) { const f = s.des - this.des; if (Math.abs(f) < 3000) this.des += SO.lim(f, -60 * dq, 60 * dq); } // acerta o relógio devagar se a medida melhorar
      if (a - this.ult >= 48) {
        const g = SO.P.cfg.gente, todos = g.every((p, k) => k === this.i || this.rx[k].sumiu || (N.direto.get(p.id) || {}).viva), pelo = a - this.ultS >= (todos ? 1000 : 80); // com ligação direta os servidores só recebem uma cópia por segundo
        this.ult = a; if (pelo) this.ultS = a; this.mandar(pelo);
      }
    }
    tirar(p) { if (p.vivo && !p.chegou) { p.tm = this.m.t || .01; p.fora = true; p.vivo = false; this.m.ev.push({ t: 'elim', p, x: p.x, y: p.y, z: p.z }); if (p.nome) SO.aviso(`${p.nome} saiu da partida`); } }
    mandar(pelo) {
      const m = this.m, l = []; m.jog.forEach((p, k) => { if (!p.remoto) l.push([p, k]); }); const b = new DataView(new ArrayBuffer(CAB + l.length * TAM));
      b.setUint8(0, this.i); b.setUint16(1, this.sq = this.sq + 1 & 65535); b.setUint16(3, this.pid); b.setFloat32(5, m.t); b.setUint8(9, l.length); let o = CAB;
      for (const [p, k] of l) {
        b.setUint8(o, k); [p.x, p.y, p.z, p.vx, p.vy, p.vz, p.dir * 10].forEach((v, j) => b.setInt16(o + 1 + j * 2, q100(v))); b.setInt8(o + 15, SO.lim(p.ent.x, -1, 1) * 100); b.setInt8(o + 16, SO.lim(p.ent.z, -1, 1) * 100);
        b.setUint8(o + 17, (p.vivo ? 1 : 0) | (p.chao ? 2 : 0) | (p.imune > 0 ? 4 : 0) | (p.volta > 0 ? 8 : 0) | (p.chegou ? 16 : 0) | (p.lanca > 0 ? 32 : 0)); [p.stun, p.preso, p.caido, p.dashT, p.achatado].forEach((v, j) => b.setUint8(o + 18 + j, SO.lim(Math.round(v * 50), 0, 255))); b.setFloat32(o + 23, p.tm || 0); o += TAM;
      }
      const c = new Uint8Array(b.buffer), t = `${BASE}s/${N.sala ? N.sala.cod : ''}/b`; for (const d of N.direto.values()) d.mandar(c); if (N.sala && pelo) N.linhas.forEach(x => { if (x.ws && x.ws.bufferedAmount < 1500) x.publicar(t, c); });
    }
    receber(c, canal) {
      if (!this.m || c.length < CAB) return; const b = new DataView(c.buffer, c.byteOffset, c.length), de = b.getUint8(0), sq = b.getUint16(1); if (de === this.i && !canal && b.getUint16(3) === this.pid) this.eco = Math.max(this.eco, Date.now()); if (b.getUint16(3) !== this.pid || de >= this.ng || de === this.i || (canal && SO.P.cfg.gente[de].id !== canal)) return;
      const r = this.rx[de]; if (r.sq >= 0 && ((sq - r.sq) & 65535) - 1 >= 32767 || sq === r.sq) return; if (r.sumiu) return; r.sq = sq; r.v = Date.now();
      const t = b.getFloat32(5), n = b.getUint8(9); if (c.length !== CAB + n * TAM || !Number.isFinite(t)) return; r.t = t; const m = this.m, idade = SO.lim(m.t - t, 0, .35);
      for (let i = 0, o = CAB; i < n; i++, o += TAM) {
        const k = b.getUint8(o), p = m.jog[k]; if (!p || !p.remoto || (k < this.ng ? k !== de : false)) continue; const v = j => b.getInt16(o + 1 + j * 2) / 100, f = b.getUint8(o + 17), tm = b.getFloat32(o + 23), T = j => b.getUint8(o + 18 + j) / 50;
        m.receber(p, { x: v(0), y: v(1), z: v(2), vx: v(3), vy: v(4), vz: v(5), dir: v(6) / 10, ex: b.getInt8(o + 15) / 100, ez: b.getInt8(o + 16) / 100, vivo: f & 1, chao: f & 2, imune: f & 4, volta: f & 8, chegou: f & 16, lanca: f & 32, stun: T(0), preso: T(1), caido: T(2), dash: T(3), achatado: T(4), tm: Number.isFinite(tm) && tm > 0 ? tm : 0 }, idade);
      }
    }
    evento(e) { // acontecimentos únicos: emote, porta quebrada, piso pisado
      let d = null; const m = this.m;
      if (e.t === 'emote' && !e.longe && !e.p.remoto) d = { i: m.jog.indexOf(e.p), id: e.id, q: e.q ? m.jog.indexOf(e.q) : -1, nv: e.n, hb: e.h ? { n: e.h.n, e: e.h.e, j: e.h.j, o: e.h.o, a: e.h.a, c: e.h.c } : undefined };
      if ((e.t === 'quebra' || e.t === 'pisou') && e.s && !e.longe) d = { s: e.s.onda ? [e.s.onda.id, e.s.r, e.s.c] : m.solidos.indexOf(e.s) };
      if (d && N.sala) falar(`s/${N.sala.cod}/j`, Object.assign({ t: 'ev', pid: this.pid, e: e.t }, d));
    }
    ouvirEv(o) {
      const m = this.m; if (!m || o.pid !== this.pid) return;
      if (o.e === 'caiu') { if (o.i === this.i && SO.P.cfg.gente.some(g => g.id === o.de)) this.cair(); return; } // os outros já me tiraram da partida
      if (o.e === 'emote' && o.id === 'criada') { const p = m.jog[o.i], h = SO.habOk(o.hb); if (h && p && p.remoto && o.i < this.ng && SO.P.cfg.gente[o.i].id === o.de && SO.P.cfg.modo === 'online') m.emoteLonge(p, 'criada', m.jog[o.q], 1, h); return; }
      if (o.e === 'emote') { const p = m.jog[o.i]; if (p && p.remoto && SO.P.cfg.emotes.includes(o.id)) m.emoteLonge(p, o.id, m.jog[o.q], o.nv); return; }
      const s = Array.isArray(o.s) ? (m.ondas || []).flatMap(w => w.id === o.s[0] ? w.cels : []).find(c => c.r === o.s[1] && c.c === o.s[2]) : m.solidos[o.s]; if (!s || s.off) return;
      if (o.e === 'quebra' && s.rachado) m.quebrar(s, true); if (o.e === 'pisou' && s.pisou) s.pisou(null, true);
    }
    noticias() { const J = this.m.jog, t = J[this.i].tm || this.m.t; return this.rx.every((r, k) => k === this.i || r.sumiu || !J[k].vivo || J[k].chegou || r.t >= t); } // todos já contaram como estavam nessa hora?
    lugar() { // 1 + quantos foram melhor do que eu; quem cai ou chega no mesmo instante divide o lugar (fround: pela rede o horário vai com menos casas)
      const J = this.m.jog, p = J[this.i], h = q => Math.fround(q.tm), ou = J.filter(q => q !== p);
      if (this.m.corrida) return 1 + ou.filter(q => q.chegou && (!p.chegou || h(q) < h(p))).length;
      return p.vivo ? 1 : 1 + ou.filter(q => q.vivo || h(q) > h(p)).length;
    }
    campeao() { const J = this.m.jog, c = this.m.corrida ? J.filter(p => p.chegou).sort((a, b) => a.tm - b.tm)[0] : this.m.fim ? J.find(p => p.vivo) || J.slice().sort((a, b) => b.tm - a.tm)[0] : null; return c ? c.nome : ''; }
    fechar() { if (N.part !== this) return; if (N.sala) falar(`s/${N.sala.cod}/j`, { t: 'saiu', pid: this.pid }); N.part = null; if (N.sala && N.sala.fechada) { calar(`${BASE}s/${N.sala.cod}/b`); N.sala = null; } setTimeout(() => { batida(); presenca(); }, 50); }
  }
  const naSala0 = naSala; naSala = o => { // mensagens da partida valem de qualquer jogador; o resto é entre dono e convidado
    if (o.t === 'ev') { if (N.part) N.part.ouvirEv(o); return; }
    if (o.t === 'saiu') { const P = N.part; if (P && P.m && o.pid === P.pid) { const k = SO.P.cfg.gente.findIndex(g => g.id === o.de); if (k >= 0 && k !== P.i && !P.rx[k].sumiu) { P.rx[k].sumiu = true; if (!P.m.fim) P.tirar(P.m.jog[k]); } } return; }
    if (o.t === 'rtc') { if (o.para === N.id) sinal(o); return; }
    if (o.t === 'voz') { SO.voz.sinal(o); return; }
    if (o.t !== 'fecha' || o.de === N.sala.dono) SO.voz.viu(o);
    naSala0(o);
  };
})();

/* DOAR GEMAS: quem doa perde as gemas na hora e quem recebe ganha quando o jogo dela estiver aberto.
   O recado vai pelos servidores públicos do online (rede.js), com "guardar o último", então chega mesmo se a pessoa estiver fora do jogo.
   Para nunca contar duas vezes: cada doação tem um número; quem recebe anota os números que já pegou e responde "peguei".
   Quem doou repete o recado até ouvir a resposta. Sem resposta até o prazo (SO.DOAR.dias), quem recebe não pega mais
   e, um dia depois, as gemas voltam para quem doou.
   Guardado no progresso: S.doacoes (feitas), S.recebi (números já pegos) e S.presentes (para mostrar quem deu).
   Como tudo no jogo, não tem servidor próprio: quem entende de programação consegue mandar doação falsa. */
(function () {
  const S = SO.S, N = SO.rede, C = SO.DOAR, T = SO.temporada, DIA = 864e5, L = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const numOk = d => typeof d === 'string' && /^[a-z0-9]{12}$/.test(d), inteiro = q => Number.isSafeInteger(q) && q > 0;
  const ida = (para, de, d) => `u/${para}/${de}g${d}`, resposta = (para, de, d) => `u/${para}/${de}o${d}`;
  const CANCELADOS = ['presentevi01']; // envio automático desligado em 2/1/2027: ninguém manda nem recebe
  const espera = new Map(); let desde = 0;
  const D = SO.doar = {};
  const mudou = () => { if (SO.gemasMudaram) SO.gemasMudaram(); };
  const mandar = x => N.falar(ida(x.para, N.id, x.d), { t: 'gemas', d: x.d, q: x.q, f: x.f }, true);

  /* devolve o texto do problema, ou nada se deu certo */
  D.enviar = (para, n, q) => {
    const s = S(); if (!inteiro(q)) return 'Escreva quantas gemas você quer doar'; if (q > s.gemas) return `Você só tem ${s.gemas} gemas`;
    if (!/^[a-z0-9]{12}$/.test(para) || para === N.id) return 'Escolha outro jogador'; if (!N.conectada() || !T.certo()) return 'Sem conexão agora. Tente de novo.';
    const x = { d: Array.from(crypto.getRandomValues(new Uint8Array(12)), b => L[b % 36]).join(''), para, n, q, f: Math.floor(T.agora()) + C.dias * DIA, e: 'indo' };
    s.gemas -= q; (s.doacoes = s.doacoes || []).unshift(x); podar(); SO.gravar(); mandar(x); mudou();
  };
  const podar = () => { const s = S(); let k = 0; s.doacoes = (s.doacoes || []).filter(x => x.e === 'indo' || k++ < 10); }; // todas as que esperam e as 10 últimas resolvidas

  /* recados que chegam (rede.js já conferiu o remetente) */
  D.chegou = (o, topico) => {
    if (o.t === 'gemasok') { // a pessoa pegou
      if (!numOk(o.d) || topico !== resposta(N.id, o.de, o.d)) return; N.falar(topico, null, true); N.falar(ida(o.de, N.id, o.d), null, true);
      const x = (S().doacoes || []).find(x => x.d === o.d && x.para === o.de); if (!x || x.e !== 'indo') return; x.e = 'ok'; podar(); SO.gravar(); if (SO.estado === 'lobby') SO.aviso(`${o.n} recebeu ${SO.gemasTxt(x.q)}`, 'bom'); mudou(); return;
    }
    if (!numOk(o.d) || !inteiro(o.q) || o.q > C.maximo || !Number.isSafeInteger(o.f) || topico !== ida(N.id, o.de, o.d)) return; if (CANCELADOS.includes(o.d)) return N.falar(topico, null, true);
    if (espera.size < 200) espera.set(o.d, o); pegar();
  };
  const responder = (de, d) => { N.falar(resposta(de, N.id, d), { t: 'gemasok', d }, true); N.falar(ida(N.id, de, d), null, true); };
  function pegar() {
    if (!T.certo()) return; const s = S(), a = T.agora(), r = s.recebi = s.recebi || []; let novo = false; const resp = []; // só com a hora certa dá para saber se passou do prazo
    for (const [d, o] of espera) {
      espera.delete(d); if (r.some(x => x[0] === d)) { resp.push([o.de, d]); continue; }
      if (a > o.f) { N.falar(ida(N.id, o.de, d), null, true); continue; }
      if (o.f > a + (C.dias + 1) * DIA || r.length >= 1000 || N.bloqueado(o.de)) continue;
      r.push([d, o.de, o.f]); s.gemas += o.q; novo = true; resp.push([o.de, d]);
      const p = s.presentes = s.presentes || [], j = p.find(x => x.id === o.de); if (j) { j.q += o.q; j.n = o.n; } else p.push({ id: o.de, n: o.n, q: o.q });
    }
    if (novo) { SO.gravar(); mudou(); } resp.forEach(x => responder(...x)); // primeiro guarda, depois responde
  }
  D.entrou = () => {
    const s = S(), fora = (s.doacoes || []).filter(x => CANCELADOS.includes(x.d) && x.e === 'indo'); if (fora.length) { s.doacoes = s.doacoes.filter(x => !fora.includes(x)); SO.gravar(); fora.forEach(x => N.falar(ida(x.para, N.id, x.d), null, true)); }
    desde = desde || Date.now(); const a = T.agora(); (S().doacoes || []).filter(x => x.e === 'indo').forEach(mandar); (S().recebi || []).filter(x => x[2] + 2 * DIA > a).slice(-20).forEach(x => responder(x[1], x[0])); };

  /* lista de gente de verdade, para doar só pelo nome: amigos, quem está online, quem está na Classificação Global
     e quem este celular já viu em outras temporadas (a classificação recomeça vazia a cada virada) */
  const CH = 'stumbleOtto.gente', idOk = x => typeof x === 'string' && /^[a-z0-9]{12}$/.test(x); let vistos = {};
  try { const g = JSON.parse(localStorage.getItem(CH)); if (g && typeof g === 'object') vistos = g; } catch (e) { }
  D.gente = () => {
    const m = new Map(), R = SO.ranking, on = N.online(), por = (id, n, po) => { if (idOk(id) && id !== N.id && !N.bloqueado(id)) m.set(id, { id, n: N.nomeOk(n), po: po || 0, amigo: N.amigo(id), on: false }); };
    for (const id in vistos) por(id, vistos[id][0], 0); S().amigosR.forEach(a => por(a.id, a.n, 0)); for (const r of R.l.values()) por(r.de, r.n, r.po); for (const p of on) { por(p.id, p.n, p.po); if (m.has(p.id)) m.get(p.id).on = p.e; }
    return [...m.values()].sort((a, b) => (b.amigo - a.amigo) || (!!b.on - !!a.on) || a.n.localeCompare(b.n));
  };
  D.pronta = () => SO.ranking.completa > 0 && SO.ranking.completa === SO.ranking.t; // a classificação terminou de chegar?
  const anotar = () => { const a = Date.now(), antes = JSON.stringify(vistos); for (const r of SO.ranking.l.values()) vistos[r.de] = [r.n, r.h]; for (const p of N.online()) vistos[p.id] = [p.n, a - a % DIA]; vistos = Object.fromEntries(Object.entries(vistos).filter(x => x[1][1] > a - 90 * DIA).sort((x, y) => y[1][1] - x[1][1]).slice(0, 600)); const d = JSON.stringify(vistos); if (d !== antes) try { localStorage.setItem(CH, d); } catch (e) { } };

  /* código de presente: devolve { q } se valeu ou { erro } */
  D.codigo = async c => {
    c = String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c) return { erro: 'Escreva o código' };
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('stumble-otto:' + c)), h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), g = SO.CODIGOS.find(g => g.h === h), s = S(), u = s.codigos = s.codigos || [];
    if (!g) return { erro: 'Esse código não existe. Confira as letras.' }; if (u.includes(h)) return { erro: 'Você já usou esse código' };
    u.push(h); s.gemas += g.q; SO.gravar(); mudou(); return { q: g.q };
  };

  let volta = 0;
  setInterval(() => {
    if (!N.ligada || document.hidden) return; if (!N.conectada()) { desde = 0; return; } desde = desde || Date.now(); pegar(); if (!T.certo()) return;
    const s = S(), a = T.agora(); let m = false;
    if (s.recebi && s.recebi.some(x => x[2] + 2 * DIA < a)) { s.recebi = s.recebi.filter(x => x[2] + 2 * DIA >= a); m = true; } // passou do prazo: não seria aceita de novo mesmo
    if (Date.now() - desde > C.calma) for (const x of s.doacoes || []) if (x.e === 'indo' && a > x.f + DIA) { x.e = 'voltou'; s.gemas += x.q; m = true; N.falar(ida(x.para, N.id, x.d), null, true); if (SO.estado === 'lobby') SO.aviso(`${SO.gemasTxt(x.q)} voltaram: ${x.n} não abriu o jogo`); }
    if (m) { podar(); SO.gravar(); mudou(); }
    if (volta % 10 === 4) anotar(); if (++volta % 10 === 0) (s.doacoes || []).filter(x => x.e === 'indo').forEach(mandar);
  }, 3000);
})();

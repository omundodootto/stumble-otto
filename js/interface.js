/* INTERFACE: progresso salvo, lobby, loja, passe, amigos e editores. */
(function () {
  const $ = (q, e = document) => e.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const nm = SO.nomeDe, CH = 'stumbleOtto.v1';
  const ic = (d, c) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="${c || 'currentColor'}">${d}</svg>`;
  const I = SO.I = {
    gema: ic('<path d="M6 3h12l4 6-10 12L2 9z" fill="#35d6ff"/><path d="M6 3h12l4 6H2z" fill="#a6f0ff"/><path d="M8 9h8l-4 12z" fill="#12a8e0"/>'),
    trofeu: ic('<path d="M6 3h12v2h4v3c0 3-2 5-5 5.400C16 15 14.500 16 13 16.300V19h4v2H7v-2h4v-2.700C9.500 16 8 15 7 13.400 4 13 2 11 2 8V5h4zM4 7v1c0 1.600.8 2.800 2 3.200V7zm16 0h-2v4.200c1.200-.4 2-1.600 2-3.200z"/>', '#ffc81a'),
    coroa: ic('<path d="M2 7l5 4 5-7 5 7 5-4-2 12H4z"/><path d="M4 20h16v2H4z"/>', '#ff9d2e'),
    estrela: ic('<path d="M12 2l3 6.700 7.200.8-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z"/>', '#ffd633'),
    cheia: ic('<path d="M3 9V3h6v3H6v3zm12-6h6v6h-3V6h-3zM3 15h3v3h3v3H3zm15 0h3v6h-6v-3h3z"/>'),
    x: ic('<path d="M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z"/>')
  };
  /* ---------- progresso ---------- */
  const novo = () => ({ nome: '', gemas: SO.JOGADOR.gemas, trofeus: 0, coroas: 0, estrelas: 0, po: 0, coletado: 0, skins: [], emotes: [], niveis: {}, anims: [], eq: { skin: 'mrotto', emote: null, anim: 'acenar' }, skinsC: [], animsC: [], habs: [], mapas: [], amigos: [], convites: [], bloq: [], id: '', amigosR: [], bloqR: [], invisivel: false, som: true, ts: 0 });
  const arrumar = s => {
    s.convites = s.convites.filter(c => c.id); // convites antigos eram de jogadores do computador
    const e = SO.PASSE.estrelasPorNivel, v = s.porNivel || 100; if (v !== e) s.estrelas = Math.ceil(s.estrelas * e / v); s.porNivel = e; // o nível mudou de tamanho: as Estrelas acompanham, para ninguém perder nível
    return s;
  };
  let S = arrumar(novo()), nuvem = null, pronto = false, tSalva;
  try { const g = JSON.parse(localStorage.getItem(CH)); if (g) S = arrumar(Object.assign(novo(), g)); } catch (e) { }
  SO.esc = esc;
  SO.S = () => S;
  // no link público cada pessoa escolhe o seu; dentro do Claude, sem escolher, vale o nome de dados.js
  const meuNome = SO.meuNome = () => S.nome || (window.SO_VERSAO ? 'Jogador' : SO.JOGADOR.nome);
  const gravar = SO.gravar = () => { S.ts = Date.now(); try { localStorage.setItem(CH, JSON.stringify(S)); } catch (e) { } if (nuvem && pronto) { clearTimeout(tSalva); tSalva = setTimeout(() => nuvem.set({ dados: JSON.stringify(S), ts: S.ts }).catch(() => { }), 1200); } };
  (async () => { // dentro do Claude o progresso também fica guardado na sua conta
    try {
      const u = await window.claude?.use?.('user'), db = await window.claude?.use?.('db'); if (!u || !db) return; const id = await u.id(); if (!id) return;
      nuvem = db.doc('data/users/' + id + '/progresso'); const r = await nuvem.get(); if (r.metadata && r.metadata.fromCache && !r.exists) return;
      pronto = true; if (r.exists && r.data().ts > S.ts) { S = arrumar(Object.assign(novo(), JSON.parse(r.data().dados))); try { localStorage.setItem(CH, JSON.stringify(S)); } catch (e) { } if (SO.estado === 'lobby') { lobby(); SO.vestirLobby(); } } else if (S.ts) gravar(); SO.boasVindas();
    } catch (e) { }
  })();

  const todasSkins = () => SO.CAMISAS.concat(S.skinsC), todasAnims = () => SO.ANIMS.concat(S.animsC);
  SO.skinDe = id => todasSkins().find(s => s.id === id) || SO.SKINS[0]; SO.animDe = id => todasAnims().find(a => a.id === id) || SO.ANIMS[0];
  const minhasSkins = () => todasSkins().filter(s => s.r === 'inicial' || s.r === 'criada' || S.skins.includes(s.id)), minhasAnims = () => todasAnims().filter(a => a.r === 'inicial' || a.r === 'criada' || S.anims.includes(a.id)), meusEmotes = () => S.habs.concat(SO.EMOTES.filter(e => S.emotes.includes(e.id)));
  SO.meusEmotes = meusEmotes;
  /* coleção secreta (SO.COLECAO): abre quando a pessoa tem todas as camisas da Loja, compradas ou ganhas. S.colecao: 1 = aberta, falta avisar; 2 = já avisou */
  const daLoja = SO.SKINS.filter(s => s.r !== 'inicial'), faltam = () => daLoja.filter(s => !S.skins.includes(s.id)).length;
  const abriu = () => { if (!S.colecao && !faltam()) { S.colecao = 1; gravar(); } return !!S.colecao; };
  const visivel = s => abriu() || !SO.NOVAS.includes(s) || S.skins.includes(s.id); // camisa da coleção trancada só aparece para quem já ganhou
  const patente = SO.patente;
  SO.aviso = (t, c = '') => { const d = document.createElement('div'); d.textContent = t; d.className = c; $('#avisos').replaceChildren(d); setTimeout(() => d.remove(), 3200); };
  const aviso = SO.aviso;

  /* ---------- miniaturas e prévia ao vivo ---------- */
  const ret = { c: {}, fila: [] }; let R2, C2, K2, B2, alvoPrevia = null;
  function ini2() { R2 = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R2.setPixelRatio(1); R2.setSize(360, 360, false); C2 = new THREE.Scene(); SO.luzes(C2); K2 = new THREE.PerspectiveCamera(30, 1, .1, 30); B2 = new SO.Boneco(SO.SKINS[0]); B2.demo = true; C2.add(B2); }
  SO.cicloDe = id => ({ soco: 1.15, rasteira: 1.15, mochila: 1.8 })[id] || 1.1;
  const minhaSkin = () => SO.P ? SO.P.hum[0].skinD : SO.skinDe(S.eq.skin);
  function des2(skin, pose, t, longe) { const hb = pose && pose.hab || S.habs.find(h => h.id === pose); if (hb) { B2.hab = hb; pose = 'criada'; } if (hb || SO.EMOTES.some(e => e.id === pose)) { t = Math.min(t % SO.cicloDe(pose), SO.cicloDe(pose) - .2); B2.nome = meuNome(); } B2.vestir(skin); B2.rotation.y = .35; K2.position.set(0, 1.35, longe ? 6.6 : 4.9); K2.lookAt(0, longe ? 1.1 : .9, 0); typeof pose === 'string' ? B2.pose(pose, t) : B2.poseCriada(pose, t); R2.render(C2, K2); }
  const TP = { chute: .3, rasteira: .4, abraco: .3, banana: .2, raio: .2, mochila: .7, seissete: .25, fortwo: .3, takel: .15, floss: .2, dab: .5, salute: .6, hype: .2, default: .2, orange: .5, electro: .15 };
  const costas = { c: null };
  const chaveMini = k => k[0] === 'e' ? `${k}|${minhaSkin().id}|${meuNome()}` : k; // as habilidades mostram a sua skin e o seu nome
  function fotoLuva() { const g = new THREE.Group(), l = SO.objLuva(meuNome()); l.rotation.set(Math.PI / 2, Math.PI, 0); g.add(l); g.rotation.set(-.12, .12, -.12); g.position.y = .98; B2.visible = false; C2.add(g); K2.position.set(0, .95, 2.7); K2.lookAt(0, .87, 0); R2.render(C2, K2); C2.remove(g); B2.visible = true; }
  function fotoBanana() { const g = new THREE.Group(), a = SO.objBanana(), b = SO.objCasca(); a.position.set(.02, .98, -.1); a.rotation.set(.1, -.25, -.35); a.scale.setScalar(1.1); b.position.set(-.02, .3, .2); b.rotation.y = .5; b.scale.setScalar(.95); g.add(a, b); B2.visible = false; C2.add(g); K2.position.set(0, 1.9, 3.1); K2.lookAt(0, .92, 0); R2.render(C2, K2); C2.remove(g); B2.visible = true; }
  function fotoHab(h) { const g = SO.objCriada(h, true); g.position.set(0, .72, 0); g.corpo.scale.setScalar(1.25); g.corpo.rotation.set(.12, .45, 0); g.nome.position.y = .72; g.nome.scale.multiplyScalar(.75); B2.visible = false; C2.add(g); K2.position.set(0, 1.05, 3.6); K2.lookAt(0, .98, 0); R2.render(C2, K2); C2.remove(g); g.mats.forEach(m => m.dispose()); B2.visible = true; }
  function fazMini(k) {
    const g = chaveMini(k); if (ret.c[g]) return ret.c[g]; const [t, id] = k.split(':');
    if (!R2) ini2();
    if (S.habs.some(h => h.id === id)) fotoHab(S.habs.find(h => h.id === id)); else if (t === 's') SO.fotoSemGuardar(SO.skinDe(id), () => des2(SO.skinDe(id), 'parado', 0)); else if (k === 'e:soco') fotoLuva(); else if (k === 'e:banana') fotoBanana(); else if (t === 'e') des2(minhaSkin(), id, TP[id] || .2, true); else { const a = SO.animDe(id); des2(SO.SKINS[0], a.passos || id, TP[id] ?? .4, true); }
    const c = costas.c || (costas.c = document.createElement('canvas')); c.width = c.height = 180; c.getContext('2d').drawImage(R2.domElement, 0, 0, 180, 180); return ret.c[g] = c.toDataURL();
  }
  const mini = k => `<img data-m="${k}" alt="">`; SO.mini = mini;
  /* as fotos já feitas entram na hora; as que faltam são feitas aos poucos (até "novas" por vez) e só perto do que aparece na tela, para a lista grande não pesar no celular */
  function pintarMinis(novas) {
    const t0 = performance.now();
    for (const e of document.querySelectorAll('img[data-m]')) {
      const k = e.dataset.m;
      if (!ret.c[chaveMini(k)]) { if (novas < 1 || performance.now() - t0 > 7) continue; const q = e.parentElement.getBoundingClientRect(); if (!q.width || q.bottom < -300 || q.top > innerHeight + 300 || q.right < -300 || q.left > innerWidth + 300) continue; novas--; }
      e.src = fazMini(k); e.removeAttribute('data-m');
    }
  }
  SO.quadroUI = t => { // chamado a cada quadro
    pintarMinis(3);
    if (alvoPrevia && alvoPrevia.el.isConnected) { const q = alvoPrevia.f(); des2(q.skin, q.pose, t, q.longe); }
    atualTrilhos();
  };
  function previa(f) { if (!R2) ini2(); const el = $('.previa'); if (!el) return; el.append(R2.domElement); alvoPrevia = { el, f }; }

  /* ---------- barra de rolagem sempre visível ---------- */
  function atualTrilhos() {
    for (const r of document.querySelectorAll('#painel .rolar')) {
      let t = r._t; if (!t || !t.isConnected) { t = r._t = document.createElement('div'); t.className = 'trilho'; t.innerHTML = '<i></i>'; r.parentNode.append(t); let y0 = null, s0; const i = t.firstChild; t.addEventListener('pointerdown', e => { if (e.target !== i) { const b = t.getBoundingClientRect(); r.scrollTop = (e.clientY - b.top) / b.height * r.scrollHeight - r.clientHeight / 2; } y0 = e.clientY; s0 = r.scrollTop; t.setPointerCapture(e.pointerId); }); t.addEventListener('pointermove', e => { if (y0 !== null) r.scrollTop = s0 + (e.clientY - y0) / t.clientHeight * r.scrollHeight; }); t.addEventListener('pointerup', () => y0 = null); t.addEventListener('pointercancel', () => y0 = null); }
      const h = r.clientHeight - 12, f = Math.min(1, r.clientHeight / r.scrollHeight); t.style.top = r.offsetTop + 6 + 'px'; t.style.height = h + 'px'; const a = Math.max(34, h * f); t.firstChild.style.height = a + 'px'; t.firstChild.style.top = (h - a) * (r.scrollTop / Math.max(1, r.scrollHeight - r.clientHeight)) + 'px';
    }
  }

  /* ---------- lobby ---------- */
  function nivelPasse() { return Math.min(SO.PASSE.niveis, Math.floor(S.estrelas / SO.PASSE.estrelasPorNivel)); }
  /* prêmios do passe além das gemas: [lista em S, id, nome, miniatura] */
  const itensPasse = i => { const p = SO.PASSE.premios[i] || {}; return [p.skin && ['skins', p.skin, 'Skin ' + nm(SO.skinDe(p.skin)), 's:' + p.skin], p.anim && ['anims', p.anim, 'Comemoração ' + nm(SO.animDe(p.anim)), 'a:' + p.anim]].filter(Boolean); };
  const faltaPasse = i => itensPasse(i).filter(([l, id]) => !S[l].includes(id));
  // pode coletar: o próximo nível da fila, ou um já coletado que ganhou prêmio novo depois
  const podePasse = i => i <= S.coletado ? faltaPasse(i).length > 0 : i === S.coletado + 1 && nivelPasse() >= i;
  function pegarPasse(i) { // entrega um nível e devolve o texto do que foi ganho; nível antigo com prêmio novo não repete as gemas
    const g = i === S.coletado + 1 ? SO.PASSE.gemas(i) : 0, it = faltaPasse(i); if (g) { S.coletado = i; S.gemas += g; } for (const [l, id] of it) S[l].push(id);
    return [...it.map(x => x[2]), g && `+${g} gemas`].filter(Boolean).join(' e ') + (it.length ? '. Está em Personalizar' : '');
  }
  const P0 = Date.parse(SO.PASSE.inicio), PD = SO.PASSE.dias * 864e5;
  const passe = SO.passe = {
    numero: () => Math.max(1, Math.floor((SO.temporada.agora() - P0) / PD) + 1), fim: () => P0 + passe.numero() * PD,
    conferir() { // S.passeT = em qual passe a pessoa está
      if (!SO.temporada.certo()) return; const n = passe.numero(), de = S.passeT || (S.estrelas || S.coletado ? 1 : n); if (S.passeT === n || n < de) return; // nunca volta para trás
      if (n > de) { let q = 0; const nv = nivelPasse(); for (let i = 1; i <= nv; i++) if (podePasse(i)) { pegarPasse(i); q++; } if (S.estrelas) S.passeFim = { nv, q }; S.estrelas = S.coletado = 0; }
      S.passeT = n; gravar(); if (SO.estado === 'lobby') lobby();
    }
  };
  const temPasse = () => { for (let i = 1; i <= SO.PASSE.niveis; i++) if (podePasse(i)) return true; return false; };
  function lobby() {
    const p = patente(S.po), nv = nivelPasse(), pend = temPasse(), rec = S.convites.filter(c => c.de === 'recebido').length, pr = nv >= SO.PASSE.niveis ? 100 : S.estrelas % SO.PASSE.estrelasPorNivel / SO.PASSE.estrelasPorNivel * 100;
    $('#lobby').innerHTML = `<div class="topo"><button class="bt branco perfil" data-a="perfil">Stumble Otto<small>${esc(meuNome())}</small></button><button class="bt" data-a="personalizar">Personalizar</button><span class="esp"></span>
      <span class="conta" title="Gemas">${I.gema}<span class="gm">${S.gemas}</span></span><span class="conta" title="Troféu Normal">${I.trofeu}${S.trofeus}</span><span class="conta" title="Coroa Campeão">${I.coroa}${S.coroas}</span>
      <button class="bt branco so" data-a="cheia" aria-label="Tela cheia">${I.cheia}</button><button class="bt verde" data-a="amigos">Amigos${rec ? ` (${rec})` : ''}</button><button class="bt laranja" data-a="loja">Loja</button></div>
      <div><div class="lado e"><button class="bt" data-a="classico">Clássico</button><button class="bt vermelho" data-a="ranqueado">Ranqueado${SO.trilha && SO.trilha.pendentes().length ? ' (prêmio!)' : ''}</button><button class="bt verde" data-a="online">${SO.rede && SO.rede.sala ? `Voltar para a sala (${SO.rede.sala.jog.length})` : 'Jogar com Amigos'}</button><button class="bt amarelo" data-a="zerar">Zerar Block Dash</button></div><div class="lado d"><button class="bt laranja" data-a="eventos">Eventos</button><button class="bt verde" data-a="personalizado">Jogo Personalizado</button><button class="bt" data-a="doar">Doar Gemas</button><button class="bt amarelo btroleta" data-a="roleta"><span>Roleta do Otto</span>${SO.roleta && SO.roleta.pode() ? '<small>Grátis!</small>' : ''}</button></div></div>
      <div class="meio"><button class="btselo" data-a="ranking">${SO.selo(S.po, S.po + ' PO. Ver ranking')}</button></div>
      <div class="pe"><button class="bt amarelo passe" data-a="passe">Stumble Pass<span class="barra"><i style="width:${pr}%"></i></span><span>${pend ? 'Coletar!' : `Nível ${nv}`}</span></button>${SO.testando ? `<button class="bt vermelho grande" data-a="pararTeste">Parar</button>` : ''}</div>`;
    $('#lobby').className = SO.testando ? 'testando' : '';
  }
  SO.lobby = lobby;

  /* ---------- painéis ---------- */
  let atual = null, args = null;
  function painel(tit, corpo, o = {}) { $('#painel').hidden = false; $('#painel').innerHTML = `<section class="folha ${o.peq ? 'peq' : ''}" role="dialog" aria-label="${esc(tit)}"><header><h2>${esc(tit)}</h2>${o.gemas ? `<span class="conta">${I.gema}<span class="gm">${S.gemas}</span></span>` : ''}${o.semX ? '' : `<button class="bt branco so" data-a="${o.volta || 'fechar'}" aria-label="Fechar">${I.x}</button>`}</header>${o.abas || ''}<div class="rolar">${corpo}</div></section>`; pintarMinis(0); }
  function abrir(id, a) { const mesmo = atual === id, r = $('#painel .rolar'), y = mesmo && r ? r.scrollTop : 0; atual = id; args = a; alvoPrevia = null; TELAS[id](a); encher(); if (mesmo) $('#painel .rolar').scrollTop = y; }
  const fechar = SO.fecharPainel = () => { SO.pararHino(); atual = null; alvoPrevia = null; $('#painel').hidden = true; $('#painel').innerHTML = ''; lobby(); };
  const cartao = (k, nome, r, botoes, txt = '', sel) => `<div class="item ${sel ? 'sel' : ''}" style="--c:${SO.RARIDADES[r].cor}"><span class="foto">${mini(k)}<span class="r">${SO.RARIDADES[r].nome}</span></span><b>${esc(nome)}</b>${txt ? `<p>${txt}</p>` : ''}<div class="pp">${botoes}</div></div>`;
  const btEvoluir = id => { const n = SO.nivelDe(id); return n >= SO.NIVEIS.maximo ? '<button class="bt cinza" disabled>Máximo</button>' : `<button class="bt verde" data-a="evoluir" data-v="${id}">Evoluir ${I.gema}${SO.NIVEIS.precos[n - 1]}</button>`; };
  const txNivel = id => { const n = SO.nivelDe(id); return `<span class="nvl">Nível ${n}<i>${Array.from({ length: SO.NIVEIS.maximo }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i></span>`; };
  const regraNivel = 'Cada nível recarrega 25% mais rápido e deixa o golpe 25% mais forte. Na Mochila Pesada, a distância sobe 25%. O nível vale em todos os modos. As que você criar também evoluem, uma por uma: cada nível melhora 25% o que ela faz e a recarga não muda. Elas entram no Clássico, no Jogo Personalizado e nas salas livres ou de times.';
  const ORD = ['especial', 'mitica', 'lendaria', 'epica', 'incomum', 'rara', 'comum'];
  let abaLoja = 'skins', abaPers = 'skins';
  const abas = (l, at, ac) => `<div class="abas">${l.map(([i, n]) => `<button class="bt ${i === at ? 'sel' : ''}" data-a="${ac}" data-v="${i}">${n}</button>`).join('')}</div>`;
  const TIPOS = [['skins', 'Camisas'], ['novas', 'Novos times'], ['emotes', 'Emotes'], ['anims', 'Animações de Vitória']];
  const LISTA = { skins: SO.SKINS, emotes: SO.EMOTES, anims: SO.ANIMS }, PRE = { skins: 's:', emotes: 'e:', anims: 'a:' }, EQ = { skins: 'skin', emotes: 'emote', anims: 'anim' };
  const opMapas = sel => SO.MAPAS.concat(S.mapas).map(m => `<option value="${esc(m.id)}" ${m.id === sel ? 'selected' : ''}>${esc(nm(m))}</option>`).join('');
  const filaEsc = (tipo, sel, campo) => `<div class="fila">${(tipo === 's' ? todasSkins().filter(visivel) : todasAnims()).map(x => `<button class="item ${x.id === sel ? 'sel' : ''}" style="--c:${SO.RARIDADES[x.r].cor}" data-a="escolhe" data-c="${campo}" data-v="${x.id}"><span class="foto">${mini(tipo + ':' + x.id)}</span><b>${esc(nm(x))}</b></button>`).join('')}</div>`;
  /* Time contra Time: S.cfgT = { t: [meu time, adversário], n: jogadores por time } */
  const cfgT = () => S.cfgT = SO.rede.tmOk(S.cfgT) || { t: SO.TIMES.padrao.slice(), n: SO.TIMES.porTime };
  const camisasT = () => SO.CAMISAS.filter(s => s.r !== 'inicial' && visivel(s));
  const mudaT = (lado, id) => { const c = cfgT(); if (c.t[1 - lado] === id) c.t[1 - lado] = c.t[lado]; c.t[lado] = id; gravar(); return c; }; // mesma camisa dos dois lados: troca
  const opN = n => Array.from({ length: SO.TIMES.maximo }, (_, i) => `<option value="${i + 1}" ${i + 1 === n ? 'selected' : ''}>${i + 1} contra ${i + 1}</option>`).join('');
  const opT = id => camisasT().concat(camisasT().some(s => s.id === id) ? [] : [SO.skinDe(id)]).map(s => `<option value="${s.id}" ${s.id === id ? 'selected' : ''}>${esc(nm(s))}</option>`).join('');
  const filaT = (lado, id) => `<div class="fila">${camisasT().map(x => `<button class="item ${x.id === id ? 'sel' : ''}" style="--c:${SO.RARIDADES[x.r].cor}" data-a="escolheTime" data-c="${lado}" data-v="${x.id}"><span class="foto">${mini('s:' + x.id)}</span><b>${esc(nm(x))}</b></button>`).join('')}</div>`;
  const regraT = 'Ganha o time do último jogador de pé. Nas corridas, ganha o time de quem chegar primeiro.';
  const regraRT = `Time contra Time, ${SO.TIMES.noRanqueado} contra ${SO.TIMES.noRanqueado}: cada um do time que ganha leva +${SO.PO_TIMES[0]} PO e ${SO.RANQ_ESTRELAS_TIMES[0]} Estrelas, e do que perde, +${SO.PO_TIMES[1]} PO e ${SO.RANQ_ESTRELAS_TIMES[1]} Estrelas.`;
  let rolou = 0, prep = null, rasc = null, busca = '';

  const liberados = l => l.map(e => nm(SO.emoteDe(e))).join(', ').replace(/, ([^,]*)$/, ' e $1');
  const TELAS = {
    nome() { painel(S.nome ? 'Trocar nome' : 'Como você quer se chamar?', `<label class="campo">Seu nome no jogo<input id="meuNome" maxlength="14" spellcheck="false" value="${esc(S.nome)}" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Até 14 letras"></label><p class="dica" style="margin-bottom:12px">Ele aparece em cima do seu personagem. Você pode trocar quando quiser, tocando no seu nome no menu.</p><button class="bt laranja grande largo" data-a="salvarNome">${S.nome ? 'Salvar' : 'Jogar'}</button>`, { peq: 1 }); $('#meuNome').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ACOES.salvarNome(); }); },
    meuTime() { painel('Qual é seu time?', `<p class="dica" style="margin-bottom:10px">No Time contra Time do Ranqueado você joga com a camisa dele, mesmo sem ter comprado.${S.time ? '' : ' Dá para trocar depois, tocando no seu nome no menu.'}</p><label class="campo">Buscar<input id="buscaT" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Nome do time ou país"></label><div id="vivo"></div>`, S.time ? { volta: 'perfil' } : { semX: 1 }); },
    perfil() {
      const p = patente(S.po), prox = SO.PATENTES.find(q => q[1] > S.po);
      painel(meuNome(), `<div class="resumo"><div>Patente<b class="n">${p[0]}</b>${prox ? `Faltam ${prox[1] - S.po} PO para ${prox[0]}` : 'Patente máxima'}</div><div>Pontos Otto<b class="n">${S.po}</b></div><div>Troféus<b class="n">${S.trofeus}</b></div><div>Coroas<b class="n">${S.coroas}</b></div></div><button class="bt" data-a="nome" style="margin-right:8px">Trocar nome</button><button class="bt" data-a="meuTime" style="margin-right:8px">Time: ${S.time ? esc(nm(SO.skinDe(S.time))) : 'escolher'}</button><button class="bt ${S.som ? 'verde' : 'cinza'}" data-a="som">Som: ${S.som ? 'ligado' : 'desligado'}</button><button class="bt laranja largo" data-a="ranking" style="margin-top:12px">Classificação Global</button>${SO.CODIGOS.length ? '<button class="bt verde largo" data-a="codigo" style="margin-top:8px">Tenho um código</button>' : ''}`);
    },
    codigo() { painel('Código de presente', `<label class="campo">Código<input id="cPresente" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="Escreva as letras"></label><button class="bt laranja grande largo" data-a="usarCodigo">Ganhar</button>`, { peq: 1, gemas: 1, volta: 'perfil' }); $('#cPresente').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ACOES.usarCodigo(); }); },
    ranking() { painel('Classificação Global', '<div id="vivo"></div>'); },
    jogador(v) {
      const j = SO.ranking.jogador(v), sel = SO.selo; if (!j) return TELAS.ranking();
      const pt = j.r.bot && SO.ranking.partidas(j.n, 5), ult = pt && (pt.agora || pt.l.length) ? `<h3>Últimas partidas</h3>${pt.agora ? '<p class="dica" style="margin-bottom:8px"><i class="ao">Jogando agora</i></p>' : ''}${pt.l.map(x => `<div class="linha"><span class="n">${x[1]}º lugar<small>${x[0] < 1 ? 'Agora mesmo' : x[0] < 60 ? `Há ${x[0]} min` : x[0] < 1440 ? `Há ${x[0] / 60 | 0} h` : `Há ${x[0] / 1440 | 0} d`}</small></span><b>+${x[2]} PO</b></div>`).join('')}` : '';
      painel(j.n, `<p class="dica" style="margin-bottom:10px">${j.r.eu ? 'Você' : j.r.amigo ? 'Seu amigo' : j.r.bot ? 'Computador' : 'Jogador'}${j.r.eu ? (S.time ? `. Time: ${esc(nm(SO.skinDe(S.time)))}` : '') : j.r.bot ? `. Time: ${esc(nm(SO.skinDe(SO.timeBot(j.n))))}` : ''}</p><div class="resumo"><div>Melhor posição<b class="n">${j.mp ? `${j.mp}º${j.mp <= SO.TEMPORADA.posicoes ? ` (Top ${[1, 3, 10, 50, 100].find(x => j.mp <= x)})` : ''}` : 'Ainda não tem'}</b></div><div>Melhor patente<b class="n">${sel(j.mo)}</b>${j.mo} PO</div></div>
        <h3>Temporada atual</h3><div class="linha"><span class="n">${j.pos}º lugar agora</span>${sel(j.po)}<b>${j.po} PO</b></div>${ult}
        <h3>Temporadas passadas</h3>${j.t.map(t => `<div class="linha"><span class="n">Temporada ${t[0]}<small>${t[2] ? `Melhor posição: ${t[2]}º` : 'Sem posição anotada'}</small></span>${sel(t[1])}<b>${t[1]} PO</b></div>`).join('') || vaz('As classificações aparecem aqui quando uma temporada termina.')}${j.mp ? '' : '<p class="dica" style="margin-top:8px">A melhor posição começa a contar 12 horas depois do início da temporada, para quem já fez pontos.</p>'}`, { volta: 'voltarRanking' });
    },
    boasVindas() {
      const s = SO.skinDe(SO.PRESENTE_INICIAL);
      painel('Você ganhou um presente!', `<div class="dupla"><div><div class="previa" style="position:static"></div></div><div><p style="margin-bottom:12px">A camisa <b>${esc(nm(s))}</b> é sua para sempre. Ela fica guardada em Personalizar.</p><button class="bt laranja grande largo" data-a="vestirPresente">Vestir agora</button><button class="bt branco largo" style="margin-top:8px" data-a="fechar">Deixar para depois</button></div></div>`);
      previa(() => ({ skin: s, pose: 'parado' }));
    },
    colecaoAbriu() {
      painel('Você completou a Loja!', `<div class="dupla"><div><div class="previa" style="position:static"></div></div><div><p style="margin-bottom:12px">Você tem todas as camisas da Loja, então abriu <b>${SO.NOVAS.length} times e países novos</b>. Eles ficam na Loja, em Novos times.</p><button class="bt laranja grande largo" data-a="verNovas">Ver os novos times</button><button class="bt branco largo" style="margin-top:8px" data-a="fechar">Deixar para depois</button></div></div>`);
      previa(() => ({ skin: SO.NOVAS[Math.floor(performance.now() / 1200) % SO.NOVAS.length], pose: 'hype', longe: true }));
    },
    fimTemporada() { const f = S.tempFim; painel(`A temporada ${f.t} acabou`, `<p style="margin-bottom:10px">Você terminou com <b>${f.po} PO</b>, na patente <b>${patente(f.po)[0]}</b>.</p>${f.pr ? '<p style="margin-bottom:10px">Os prêmios que faltava coletar já foram entregues.</p>' : ''}<p class="dica" style="margin-bottom:12px">Começou a temporada ${S.temp}: todo mundo volta para 0 PO e os prêmios do Ranqueado são outros. Os jogadores do computador voltam um pouco mais fortes. Suas gemas, skins, troféus, coroas e estrelas continuam com você.</p><button class="bt laranja grande largo" data-a="novaTemporada">Vamos lá!</button>`, { peq: 1, volta: 'novaTemporada' }); },
    loja() {
      if (abaLoja === 'novas') {
        const ab = abriu(), n = daLoja.length, f = faltam();
        return painel('Loja', (ab ? '' : `<div class="trancada"><b>Coleção trancada</b><p>Tenha todas as ${n} camisas da Loja para abrir estes ${SO.NOVAS.length} times e países. Valem as compradas e as que você ganhar.</p><div class="barra"><i style="width:${(n - f) / n * 100}%"></i></div><p>Você tem ${n - f} de ${n}. ${f === 1 ? 'Falta 1 camisa' : `Faltam ${f} camisas`}.</p></div>`) +
          SO.COLECAO.map(([t, l]) => `<h3>${t}</h3><div class="grade ${ab ? '' : 'presa'}">${l.map(x => cartao('s:' + x.id, nm(x), x.r, S.skins.includes(x.id) ? '<button class="bt cinza" disabled>Comprado</button>' : ab ? `<button class="bt laranja" data-a="comprar" data-t="skins" data-v="${x.id}">${I.gema}${SO.PRECOS[x.r]}</button>` : `<button class="bt cinza" disabled>${I.gema}${SO.PRECOS[x.r]}</button>`)).join('')}</div>`).join(''), { gemas: 1, abas: abas(TIPOS, abaLoja, 'abaLoja') });
      }
      const L = LISTA[abaLoja]; const meu = { skins: S.skins, emotes: S.emotes, anims: S.anims }[abaLoja];
      painel('Loja', ORD.filter(r => L.some(x => x.r === r)).map(r => `<h3 style="color:${SO.RARIDADES[r].cor}">${SO.RARIDADES[r].nome}: ${SO.PRECOS[r]} gemas</h3><div class="grade">${L.filter(x => x.r === r).map(x => cartao(PRE[abaLoja] + x.id, nm(x), r, `${abaLoja !== 'skins' ? `<button class="bt branco" data-a="testar" data-t="${abaLoja}" data-v="${x.id}">Testar</button>` : SO.temHino(x.id) ? `<button class="bt branco" data-a="ouvir" data-v="${x.id}">Ouvir</button>` : ''}${meu.includes(x.id) ? `${abaLoja === 'emotes' ? btEvoluir(x.id) : '<button class="bt cinza" disabled>Comprado</button>'}` : `<button class="bt laranja" data-a="comprar" data-t="${abaLoja}" data-v="${x.id}">${I.gema}${SO.precoDe(x)}</button>`}`, abaLoja === 'emotes' ? x.txt + (meu.includes(x.id) ? txNivel(x.id) : '') : x.txt)).join('')}</div>`).join(''), { gemas: 1, abas: abas(TIPOS, abaLoja, 'abaLoja') });
    },
    personalizar() {
      const L = { skins: minhasSkins(), emotes: meusEmotes(), anims: minhasAnims() }[abaPers], eq = S.eq[EQ[abaPers]];
      painel('Personalizar', `<div class="dupla"><div><div class="previa"></div></div><div>${abaPers === 'emotes' ? `<button class="bt laranja largo" style="margin-bottom:12px" data-a="criarHab">Criar Habilidade ${I.gema}${SO.PRECO_HAB}</button>` : `<button class="bt laranja largo" style="margin-bottom:12px" data-a="${abaPers === 'skins' ? 'criarSkin' : 'criarAnim'}">${abaPers === 'skins' ? 'Criar Skin' : 'Criar Animação'} ${I.gema}${SO.PRECO_CRIAR}</button>`}${abaPers === 'emotes' && L.length ? `<p class="dica" style="margin-bottom:10px">${regraNivel}</p>` : ''}${L.length ? `<div class="grade">${L.map(x => cartao(PRE[abaPers] + x.id, nm(x), x.r, (x.id === eq ? `<button class="bt cinza" disabled>Equipado</button>` : `<button class="bt" data-a="equipar" data-v="${x.id}">Equipar</button>`) + (abaPers === 'emotes' ? btEvoluir(x.id) : ''), abaPers !== 'emotes' ? '' : (x.r === 'criada' ? SO.habTxt(x) : '') + txNivel(x.id), x.id === eq)).join('')}</div>` : '<p class="dica">Você ainda não comprou nenhum emote. Eles ficam na Loja. Depois de comprar, dá para evoluir até o nível ${SO.NIVEIS.maximo}.</p>'}</div></div>`, { gemas: 1, abas: abas([['skins', 'Skins'], ['emotes', 'Emotes'], ['anims', 'Animações']], abaPers, 'abaPers') });
      previa(() => { const a = SO.animDe(S.eq.anim); return { skin: SO.skinDe(S.eq.skin), pose: abaPers === 'skins' ? 'parado' : abaPers === 'anims' ? a.passos || a.id : S.eq.emote || 'parado', longe: abaPers !== 'skins' }; });
    },
    fimPasse() { const f = S.passeFim; painel('O Stumble Pass recomeçou', `<p style="margin-bottom:10px">Você chegou ao <b>nível ${f.nv}</b> do passe que terminou.</p>${f.q ? '<p style="margin-bottom:10px">Os prêmios que faltava coletar já foram entregues.</p>' : ''}<p class="dica" style="margin-bottom:12px">Estrelas e níveis voltaram a zero para todo mundo. Suas gemas, skins e comemorações continuam com você.</p><button class="bt laranja grande largo" data-a="novoPasse">Vamos lá!</button>`, { peq: 1, volta: 'novoPasse' }); },
    passe() {
      passe.conferir();
      const nv = nivelPasse(), E = SO.PASSE.estrelasPorNivel; let h = `${SO.temporada.certo() ? `<p class="prazo">Reinicia em <b>${SO.temporada.falta(passe.fim())}</b></p>` : ''}<p class="dica" style="margin-bottom:10px">Cada nível pede ${E} Estrelas. Você ganha Estrelas no Top 10 dos Eventos e em toda partida do Ranqueado. No reinício, Estrelas e níveis voltam a zero, e o que você ganhou continua seu. Total: <b>${S.estrelas}</b></p>`;
      for (let i = 1; i <= SO.PASSE.niveis; i++) {
        const it = itensPasse(i), falta = faltaPasse(i), pode = podePasse(i), tem = S.coletado >= i && !falta.length, f = Math.max(0, Math.min(E, S.estrelas - (i - 1) * E)), ja = S.coletado < i ? it.filter(([l, id]) => S[l].includes(id)) : [];
        h += `<div class="nivel ${it.length ? 'especial' : ''}"><b class="n">${i}</b><div>${it.length ? `<span class="foto">${it.map(x => mini(x[3])).join('')}</span>` : ''}<div class="txt">${[...it.map(x => `<b>${esc(x[2])}</b>`), `${SO.PASSE.gemas(i)} gemas`].join(' + ')}${ja.length ? `<small>Você já tem: ${ja.map(x => esc(x[2])).join(' e ')}</small>` : ''}<div class="barra"><i style="width:${f / E * 100}%"></i></div></div></div>${tem ? '<button class="bt cinza" disabled>Coletado</button>' : nv >= i || pode ? `<button class="bt amarelo" data-a="coletar" data-v="${i}" ${pode ? '' : 'disabled'}>Coletar</button>` : `<span>${f}/${E}</span>`}</div>`;
      }
      painel('Stumble Pass', h, { gemas: 1 });
      let a = 1; while (a < SO.PASSE.niveis && !podePasse(a) && a <= nv) a++; if (a > 1) $('#painel .rolar').scrollTop = document.querySelectorAll('#painel .nivel')[a - 1].offsetTop - 104; // abre no nível em que a pessoa está
    },
    amigos() {
      if (!window.SO_VERSAO) return painel('Amigos', '<p class="dica">Para jogar com amigos de verdade, abra o jogo pelo link da internet: <b>omundodootto.github.io/stumble-otto</b></p>', { peq: 1 });
      painel('Amigos', `<button class="bt laranja largo" data-a="mandarJogo" style="margin-bottom:12px">Mandar o jogo para um amigo</button><label class="campo">Buscar por nome<input id="busca" value="${esc(busca)}" maxlength="20" autocomplete="off" placeholder="Nome do seu amigo"></label><div id="vivo"></div>`);
    },
    doar() {
      if (!window.SO_VERSAO) return TELAS.amigos();
      doarId = null; doarNome = '';
      painel('Doar Gemas', `<div class="doacao"><label class="campo">Nome da pessoa<input id="dNome" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" placeholder="Nome no jogo"></label><label class="campo">Quantas gemas?<input id="qGemas" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" enterkeyhint="done" placeholder="Você tem ${S.gemas}"></label></div><p class="dica" id="sobra" style="margin-bottom:10px">${sobra('')}</p><button class="bt laranja grande largo" data-a="confirmarDoar" disabled>Confirmar</button><div id="vivo" style="margin-top:14px"></div>`, { gemas: 1 });
      $('#dNome').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('#qGemas').focus(); });
      $('#qGemas').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !$('[data-a=confirmarDoar]').disabled) ACOES.confirmarDoar(); });
    },
    presentes(l) { painel('Você ganhou gemas!', `${l.map(p => `<div class="linha">${I.gema}<span class="n"><b>${esc(p.n)}</b> te deu</span><b>${SO.gemasTxt(p.q)}</b></div>`).join('')}<button class="bt laranja grande largo" data-a="fechar" style="margin-top:8px">Oba!</button>`, { peq: 1, gemas: 1 }); },
    online() {
      if (!window.SO_VERSAO) return TELAS.amigos();
      painel('Jogar com Amigos', `<p style="margin-bottom:12px">Cada um joga no seu celular, na mesma partida.</p><div class="pilha"><button class="bt laranja grande largo" data-a="criarSala">Criar sala e convidar</button><button class="bt grande largo" data-a="amigos">Ver quem está online</button></div><h3>Tem um código?</h3><div class="codigo"><input id="codSala" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código da sala" placeholder="5 letras"><button class="bt verde" data-a="entrarCodigo">Entrar</button></div>`, { peq: 1 });
      $('#codSala').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ACOES.entrarCodigo(); });
    },
    sala() {
      const s = SO.rede.sala; if (!s) return TELAS.online();
      painel(`Sala ${s.cod}`, `${s.sou ? `<button class="bt laranja grande largo" data-a="mandarSala">Convidar pelo WhatsApp</button><p class="dica" style="margin:8px 0 12px">Quem tocar no link entra direto aqui. Depois de mandar, volte para o jogo.</p>` : ''}<div id="vivo"></div>${s.sou ? `<h3>Partida</h3><label class="campo">Modo<select id="salaModo"><option value="">Livre, qualquer mapa</option><option value="3" ${s.tm ? 'selected' : ''}>Time contra Time</option><option value="1" ${s.rq === 1 ? 'selected' : ''}>Ranqueado, vale PO</option><option value="2" ${s.rq === 2 ? 'selected' : ''}>Evento, vale Estrelas</option></select></label>${s.tm ? `<div class="doacao" style="grid-template-columns:1fr 1fr"><label class="campo">Time 1<select id="salaT0">${opT(s.tm.t[0])}</select></label><label class="campo">Time 2<select id="salaT1">${opT(s.tm.t[1])}</select></label></div><label class="campo">Jogadores<select id="salaTN">${opN(s.tm.n)}</select></label>` : ''}${s.rq ? '' : `<label class="campo">Mapa<select id="salaMapa">${opMapas(s.mapa.id)}</select></label><label class="marca"><input type="checkbox" id="salaBots" ${s.bots ? 'checked' : ''}> Completar com jogadores do computador</label>`}` : ''}<button class="bt cinza largo" data-a="sairSala" style="margin-top:14px">${s.sou ? 'Fechar a sala' : 'Sair da sala'}</button>`);
    },
    classico() { painel('Clássico', `<p class="dica" style="margin-bottom:12px">Tudo liberado nesta partida: skins, emotes e animações. Bots mais fáceis. Vencer dá +1 Troféu Normal.</p><div class="pilha"><button class="bt grande largo" data-a="mapas">Escolher Mapa</button><button class="bt verde grande largo" data-a="criarMapa">Criar Mapa (Grátis)</button><button class="bt laranja grande largo" data-a="emDois">Jogar em Dois</button><button class="bt vermelho grande largo" data-a="times">Time contra Time</button></div>`, { peq: 1 }); },
    times() {
      const c = cfgT(), y = [...document.querySelectorAll('#painel .fila')].map(f => f.scrollLeft), ja = !!$('#tN');
      painel('Time contra Time', `<p class="dica" style="margin-bottom:12px">As camisas são emprestadas de graça durante a partida. ${regraT}</p><h3>Seu time: ${esc(nm(SO.skinDe(c.t[0])))}</h3>${filaT(0, c.t[0])}<h3>Adversário: ${esc(nm(SO.skinDe(c.t[1])))}</h3>${filaT(1, c.t[1])}<label class="campo" style="margin-top:8px">Jogadores<select id="tN">${opN(c.n)}</select></label><div class="pilha"><button class="bt laranja grande largo" data-a="salaTimes">Jogar com amigos</button><button class="bt grande largo" data-a="mapasTimes">Jogar contra o computador</button></div>`, { volta: 'classico' });
      document.querySelectorAll('#painel .fila').forEach((f, i) => { const s = $('.sel', f); f.scrollLeft = ja ? y[i] : s ? s.offsetLeft - 60 : 0; if (s && (s.offsetLeft < f.scrollLeft || s.offsetLeft + 104 > f.scrollLeft + f.clientWidth)) f.scrollLeft = s.offsetLeft - 60; });
    },
    zerar() { // sozinho, só os blocos: escolhe o Block Dash e vê o recorde de cada um
      const Z = SO.ZERAR, c = m => { const r = SO.recordeZerar(m.id); return `<button class="item" data-a="jogarZerar" data-v="${esc(m.id)}" style="--c:linear-gradient(${SO.TEMAS[m.tema].ceu[0]},${SO.TEMAS[m.tema].ceu[1]})"><span class="foto">${desenhoMapa(m)}</span><b>${esc(nm(m))}</b><p>${r.t ? `Recorde: ${SO.relogio(r.t)}` : 'Sem recorde ainda'}${r.v ? `<br>Zerado ${r.v} ${r.v === 1 ? 'vez' : 'vezes'}` : ''}</p></button>`; };
      painel('Zerar Block Dash', `<p style="margin-bottom:12px">Só você e os blocos: ninguém te acerta e a partida só acaba se você cair. Aos ${SO.relogio(Z.contagem)} começa a contagem regressiva. Chegou aos ${SO.relogio(Z.fim)}, você zerou e ganha <b>${SO.gemasTxt(Z.gemas)}</b>!</p><h3>Escolha o mapa</h3><div class="grade">${SO.ranqMapas().map(c).join('')}</div>`, { gemas: 1 });
    },
    mapas(o) {
      const c = m => `<button class="item" data-a="mapa" data-v="${esc(m.id)}" style="--c:linear-gradient(${SO.TEMAS[m.tema].ceu[0]},${SO.TEMAS[m.tema].ceu[1]})"><span class="foto">${desenhoMapa(m)}</span><b>${esc(nm(m))}</b><p>${esc(m.txt || '')}</p></button>`;
      painel(o && o.times ? 'Time contra Time: escolha o mapa' : o && o.dois ? 'Jogar em Dois: escolha o mapa' : 'Escolher Mapa', `${S.mapas.length ? `<h3>Meus mapas</h3><div class="grade">${S.mapas.map(c).join('')}</div>` : ''}<h3>Mapas clássicos</h3><div class="grade">${SO.MAPAS.filter(m => !m.otto).map(c).join('')}</div><h3>Mapas do Otto</h3><div class="grade">${SO.MAPAS.filter(m => m.otto).map(c).join('')}</div><h3>Em breve</h3><p class="dica">Mapas de times: ${SO.MAPAS_EM_BREVE.map(m => SO.VERSAO_PARA_VENDA ? m[1] : m[0]).join(', ')}.</p>`, { volta: o && o.times ? 'times' : 'classico' });
    },
    criarMapa() { painel('Criar Mapa (Grátis)', `<label class="campo">Nome do mapa<input id="mNome" maxlength="24" value="Mapa: ${esc(meuNome())}"></label><label class="campo">Descreva a fase<textarea id="mTxt" rows="4" maxlength="300" placeholder="Ex.: um vulcão difícil com martelos, portas rachadas e pedras rolando"></textarea></label><p class="dica" style="margin-bottom:12px">Palavras que funcionam: gelo, lava, espaço, selva, templo, doce, martelo, canhão, laser, barra giratória, cata-vento, ventilador, ponte, pedrinhas, estádio, quarto, plataforma, escada, buraco, porta rachada, trampolim, tinta, tronco, blocos, mel, bombas, fácil, difícil, curto, longo.</p><button class="bt verde grande largo" data-a="gerarMapa">Criar e jogar</button>`, { peq: 1, volta: 'classico' }); },
    preparar() { const m = mapaDe(prep.mapa); painel(nm(m), `<h3>Skin${prep.dois ? ' do Jogador 1' : ''}</h3>${filaEsc('s', prep.skin, 'skin')}${prep.dois ? `<h3>Skin do Jogador 2</h3>${filaEsc('s', prep.skin2, 'skin2')}` : ''}<h3>Animação de Vitória</h3>${filaEsc('a', prep.anim, 'anim')}<p class="dica" style="margin:4px 0 12px">Todos os ${SO.EMOTES.length} emotes já estão liberados na partida.${prep.dois ? ' No teclado: jogador 1 usa WASD, Espaço e E; jogador 2 usa as setas, Enter e Shift.' : ''}</p><button class="bt laranja grande largo" data-a="jogarPrep">Jogar</button>`, { volta: prep.modo === 'personalizado' ? 'personalizado' : 'mapas' }); document.querySelectorAll('#painel .fila').forEach((f, i) => { const s = $('.sel', f); if (s) f.scrollLeft = s.offsetLeft - 60; }); },
    ranqueado() {
      const p = patente(S.po), prox = SO.PATENTES.find(q => q[1] > S.po), T = SO.temporada, cert = T.certo(), lugar = cert ? SO.ranking.lista().findIndex(r => r.eu) + 1 : 0;
      const nome = x => [x.p.estrelas && `${I.estrela}<b>${x.p.estrelas} Estrelas</b>`, x.p.gemas && `${I.gema}<b>${x.p.gemas} Gemas</b>`, ...SO.trilha.skins(x).map(k => `<b>Skin ${esc(nm(SO.skinDe(k)))}</b>`), x.p.anim && `<b>Comemoração ${esc(nm(SO.animDe(x.p.anim)))}</b>`, x.p.emote && `<b>Emote ${esc(nm(SO.EMOTES.find(e => e.id === x.p.emote)))}</b>`].filter(Boolean).join(' + ');
      const foto = x => [...SO.trilha.skins(x).map(k => mini('s:' + k)), x.p.anim && mini('a:' + x.p.anim), x.p.emote && mini('e:' + x.p.emote)].filter(Boolean).join('') || I.estrela, ja = x => [...SO.trilha.skins(x).filter(k => S.skins.includes(k)).map(k => 'skin ' + esc(nm(SO.skinDe(k)))), S.anims.includes(x.p.anim) && 'comemoração', S.emotes.includes(x.p.emote) && 'emote'].filter(Boolean).join(' e ');
      const pr = SO.trilha.lista(), item = x => { const tem = SO.trilha.tem(x.po), ok = S.po >= x.po; return `<div class="premio ${tem ? 'tem' : ok ? 'ok' : ''}"><span class="foto">${foto(x)}</span><div><small>${x.chegada ? 'Ao chegar: ' : ''}${x.po} PO</small><span>${nome(x)}</span>${!tem && ja(x) ? `<small>Você já tem: ${ja(x)}</small>` : ''}</div>${tem ? '<button class="bt cinza" disabled>Coletado</button>' : ok ? `<button class="bt amarelo" data-a="pegarPremio" data-v="${x.po}">Coletar</button>` : `<small>Faltam ${x.po - S.po}</small>`}</div>`; };
      const trilha = SO.PATENTES.map((q, i) => { const ate = SO.PATENTES[i + 1], eu = q === p; return `<div class="degrau"><h3>${SO.selo(q[1])} <small>${ate ? `${q[1]} a ${ate[1] - 1} PO` : `${q[1]} PO ou mais`}${eu ? '. Você está aqui' : ''}</small></h3>${pr.filter(x => x.po >= q[1] && (!ate || x.po < ate[1])).map(item).join('')}</div>`; }).join('');
      painel('Ranqueado', `<div class="resumo"><div>Sua patente<b class="n pt">${SO.seloCara(S.po)}${p[0]}</b>${S.po} PO<div class="barra rk"><i style="width:${prox ? (S.po - p[1]) / (prox[1] - p[1]) * 100 : 100}%"></i></div>${prox ? `Faltam ${prox[1] - S.po} PO para ${prox[0]}` : 'Patente máxima'}</div><div>Ranking global<b class="n">${lugar ? lugar + 'º' : '…'}</b><button class="bt" data-a="ranking">Ver ranking</button></div></div>
        <button class="bt vermelho grande largo" data-a="jogarRanq">Jogar</button><button class="bt verde largo" data-a="salaRanq" style="margin-top:8px">${SO.rede.sala ? `Voltar para a sala (${SO.rede.sala.jog.length})` : 'Jogar com amigos'}</button><p class="dica" style="margin:8px 0 14px">${SO.PO.map((v, i) => `${i + 1}º: +${v}`).join(' · ')} PO. Estrelas do Stumble Pass: ${SO.RANQ_ESTRELAS.map((v, i) => `${i + 1}º: +${v}`).join(' · ')}. ${liberados(SO.RANQ_EMOTES)} já vêm liberados nesta temporada. Na próxima, o ${liberados([SO.RANQ_FIXA])} fica e entra: ${liberados([SO.ranqEmotes(T.numero() + 1)[1]])}. Cada partida sorteia um mapa: ${SO.ranqMapas().map(m => esc(nm(m))).join(', ')} ou ${regraRT} A arena é maior e tem lasers nas bordas.${cert ? ` A temporada termina em <b>${T.falta()}</b>.` : ''}</p>
        <h3>Prêmios da temporada</h3>${trilha}<p class="dica">As Estrelas e as Gemas podem ser ganhas de novo em cada temporada. Skins, comemorações e emotes são seus para sempre. Na próxima temporada os prêmios mudam e os jogadores do computador ficam um pouco mais fortes.</p>`);
    },
    eventos() { painel('Eventos', `<p style="margin-bottom:10px">Você contra ${SO.EVENTO_BOTS} jogadores do computador em um Block Dash ampliado. O Top 10 ganha Estrelas para o Stumble Pass, e o campeão leva a Coroa.</p>${[1, 5, 10].map(i => `<div class="linha"><span class="n">${i}º lugar</span>${I.estrela}<b>${SO.ESTRELAS[i - 1]}</b>${i === 1 ? I.coroa + '<b>1</b>' : ''}</div>`).join('')}<button class="bt laranja grande largo" data-a="jogarEvento">Jogar</button><button class="bt verde largo" data-a="salaEvento" style="margin-top:8px">${SO.rede.sala ? `Voltar para a sala (${SO.rede.sala.jog.length})` : 'Jogar com amigos'}</button><p class="dica" style="margin-top:8px">Habilidades liberadas para todos: ${liberados(SO.EVENTO_EMOTES)}.</p>`, { peq: 1 }); },
    personalizado() { const c = S.cfgP || (S.cfgP = { mapa: 'block', bots: 7, vel: 1, tempo: 300, dois: false }); painel('Jogo Personalizado', `<label class="campo">Mapa<select id="pMapa">${opMapas(c.mapa)}</select></label><label class="campo">Bots: <span id="vBots">${c.bots}</span><input id="pBots" type="range" min="1" max="31" value="${c.bots}"></label><label class="campo">Velocidade<select id="pVel">${[[.75, 'Lenta'], [1, 'Normal'], [1.3, 'Rápida'], [1.7, 'Insana']].map(([v, n]) => `<option value="${v}" ${v === c.vel ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="campo">Tempo<select id="pTempo">${[60, 120, 180, 300].map(v => `<option value="${v}" ${v === c.tempo ? 'selected' : ''}>${v / 60}:00</option>`).join('')}</select></label><label class="campo">Jogadores neste aparelho<select id="pDois"><option value="">1 jogador</option><option value="1" ${c.dois ? 'selected' : ''}>2 jogadores (tela dividida)</option></select></label><button class="bt verde grande largo" data-a="continuarPers">Escolher skins</button>`, { peq: 1 }); },
    criarSkin() {
      const d = rasc; const op = [['liso', 'Lisa'], ['degrade', 'Degradê'], ['v', 'Listras em pé'], ['h', 'Listras deitadas'], ['faixa', 'Faixa no centro'], ['diagonal', 'Faixa diagonal'], ['peito', 'Faixas no peito']];
      const cor = (r, v, i) => `<label class="campo">${r}<input type="color" data-cor="${i}" value="${v}"></label>`;
      painel('Criar Skin', `<div class="dupla"><div><div class="previa"></div></div><div><label class="campo">Nome<input id="sNome" maxlength="20" value="${esc(d.nome)}"></label><label class="campo">Desenho<select id="sDes">${op.map(([v, n]) => `<option value="${v}" ${v === d.d ? 'selected' : ''}>${n}</option>`).join('')}</select></label><div class="cores">${cor('Cor 1', d.c[0], 0)}${cor('Cor 2', d.c[1], 1)}${cor('Cor 3', d.c[2], 2)}${cor('Mangas', d.g, 'g')}${cor('Short', d.s, 's')}${cor('Meias', d.m, 'm')}</div><p class="dica" style="margin-bottom:10px">Se ficar igual à camisa de um time da Loja, a skin não é criada e as ${SO.PRECO_CRIAR} gemas voltam.</p><button class="bt laranja grande largo" data-a="salvarSkin">Criar ${I.gema}${SO.PRECO_CRIAR}</button></div></div>`, { gemas: 1, volta: 'personalizar' });
      previa(() => ({ skin: rasc, pose: 'parado' }));
    },
    criarHab() {
      const d = rasc, K = SO.CRIAR_HAB, sel = (r, k, l) => `<label class="campo">${r}<select data-hab="${k}">${l.map((o, i) => `<option value="${i}" ${i === d[k] ? 'selected' : ''}>${o.nome}</option>`).join('')}</select></label>`;
      painel('Criar Habilidade', `<div class="dupla"><div><div class="previa"></div></div><div><label class="campo">Nome<input id="hNome" maxlength="14" autocomplete="off" value="${esc(d.n)}"></label>
        <label class="campo">Escreva o que ela faz, se quiser<textarea id="hTxt" rows="2" maxlength="160" placeholder="Ex.: uma estrela azul que congela de longe">${esc(d.txt || '')}</textarea></label><button class="bt verde largo" data-a="lerHab" style="margin-bottom:8px">Montar com o meu texto</button><p class="dica" id="hLido" style="margin-bottom:10px">${d.lido || 'O jogo procura palavras que conhece. Depois confira as opções aqui embaixo.'}</p>
        ${sel('O que faz', 'e', K.efeitos)}${sel('Jeito', 'j', K.jeitos)}${sel('Animação', 'a', K.poses)}${sel('Objeto', 'o', K.objetos)}<div class="campo">Cor<div class="bolinhas">${K.cores.map(([c]) => `<button data-a="corHab" data-v="${c}" class="${c === d.c ? 'sel' : ''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div></div>
        <p id="hRes" style="margin:10px 0"><b>${SO.habTxt(d)}</b></p><button class="bt laranja grande largo" data-a="salvarHab">Criar ${I.gema}${SO.PRECO_HAB}</button></div></div>`, { gemas: 1, volta: 'personalizar' });
      previa(() => ({ skin: SO.skinDe(S.eq.skin), pose: { hab: { n: rasc.n || 'Minha', e: rasc.e, j: rasc.j, a: rasc.a, o: rasc.o, c: rasc.c } }, longe: 1 }));
    },
    criarAnim() {
      const d = rasc, sel = (r, k) => `<label class="campo">${r}<select data-mov="${k}">${SO.MOVS[k].map((n, i) => `<option value="${i}" ${i === d[k] ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`, rg = (r, k, a, b) => `<label class="campo">${r}<input type="range" data-mov="${k}" min="${a}" max="${b}" value="${d[k]}"></label>`;
      painel('Criar Animação', `<div class="dupla"><div><div class="previa"></div></div><div><label class="campo">Nome<input id="aNome" maxlength="20" value="${esc(d.nome)}"></label>${sel('Braços', 'bracos')}${sel('Pernas', 'pernas')}${sel('Corpo', 'corpo')}${rg('Velocidade', 'vel', 1, 6)}${rg('Pulinho', 'pulo', 0, 4)}<button class="bt laranja grande largo" data-a="salvarAnim">Criar ${I.gema}${SO.PRECO_CRIAR}</button></div></div>`, { gemas: 1, volta: 'personalizar' });
      previa(() => ({ skin: SO.skinDe(S.eq.skin), pose: rasc, longe: 1 }));
    }
  };
  /* partes de Amigos e da sala que mudam sozinhas: só redesenha quando algo mudou, para não atrapalhar o toque nem o teclado */
  const ln = (n, b, sub = '', po) => `<div class="linha">${po == null ? '' : SO.seloCara(po)}<span class="n">${esc(n)}${sub ? `<small>${sub}</small>` : ''}</span>${b}</div>`, bt = (a, v, t, c = '', n = '') => `<button class="bt ${c}" data-a="${a}" data-v="${esc(v)}" data-n="${esc(n)}">${t}</button>`, vaz = t => `<p class="dica">${t}</p>`;
  const ONDE = { lobby: 'No menu', sala: 'Em uma sala', jogo: 'Jogando' };
  SO.gemasTxt = q => `${q} gema${q === 1 ? '' : 's'}`;
  const lerQtd = t => /^\d{1,5}$/.test(t) ? +t : 0, codigo = id => id.slice(-4).toUpperCase();
  const sobra = t => { const q = lerQtd(t); return !t.trim() ? 'Depois de confirmar não dá para desfazer.' : !q ? 'Use só números, a partir de 1.' : q > S.gemas ? `Você só tem ${SO.gemasTxt(S.gemas)}.` : `Você vai ficar com ${SO.gemasTxt(S.gemas - q)}. Depois de confirmar não dá para desfazer.`; };
  let doarId = null, doarNome = ''; // pessoa tocada na lista e nome escrito
  const simples = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); // maiúscula e acento não importam
  const praDoar = () => { // nomes repetidos ganham um código para não errar de pessoa
    const l = SO.doar.gente(), c = {}; for (const p of l) { const k = p.k = simples(p.n); c[k] = (c[k] || 0) + 1; }
    for (const p of l) p.sub = `${p.amigo ? 'Seu amigo. ' : ''}${p.on ? ONDE[p.on] : 'Fora do jogo'}. ${patente(p.po)[0]}${c[p.k] > 1 ? `. Código ${codigo(p.id)}` : ''}`; return l;
  };
  let escT = null, palpT = null, buscaT = ''; // "Qual é seu time?": camisa marcada e busca
  const todosT = SO.CAMISAS.filter(s => s.r !== 'inicial').sort((a, b) => nm(a).localeCompare(nm(b), 'pt'));
  const VIVO = {
    meuTime() {
      const q = simples(buscaT), l = todosT.filter(x => simples(nm(x)).includes(q)).sort((a, b) => !q && (b.id === palpT) - (a.id === palpT));
      return `<div class="confirma"><button class="bt laranja grande largo" data-a="salvarTime" ${escT ? '' : 'disabled'}>${escT ? `Sou ${esc(nm(SO.skinDe(escT)))}` : 'Toque no seu time'}</button></div><div class="grade">${l.map(x => `<button class="item ${x.id === escT ? 'sel' : ''}" style="--c:${SO.RARIDADES[x.r].cor}" data-a="marcaTime" data-v="${x.id}"><span class="foto">${mini('s:' + x.id)}</span><b>${esc(nm(x))}</b></button>`).join('') || vaz('Nenhum time com esse nome.')}</div>`;
    },
    doar() {
      const N = SO.rede; if (!N.conectada() || !SO.temporada.certo()) return vaz('Conectando… Se demorar, confira a sua internet.'); const q = simples(doarNome), todos = praDoar(), a = SO.temporada.agora();
      const l = todos.filter(p => !q || p.k.includes(q)).sort((x, y) => (y.k === q) - (x.k === q)).slice(0, 20), iguais = todos.filter(p => p.k === q).length > 1;
      const est = x => x.e === 'ok' ? 'Entregue' : x.e === 'voltou' ? 'Não foi pega. As gemas voltaram para você' : a > x.f ? 'O prazo acabou. As gemas já vão voltar para você' : `Esperando a pessoa abrir o jogo. Se não abrir em ${Math.ceil((x.f - a) / 864e5)} dia${x.f - a > 864e5 ? 's' : ''}, as gemas voltam`;
      return `<h3>${q ? 'Jogadores com esse nome' : 'Ou toque em um jogador'}</h3>` + (iguais && !doarId ? vaz('Tem mais de uma pessoa com esse nome. Toque na certa. O código aparece nesta tela, no celular da pessoa.') : '') +
        (l.map(p => `<button class="linha ${p.id === doarId ? 'eu' : ''}" data-a="doarPara" data-v="${p.id}">${SO.seloCara(p.po)}<span class="n">${esc(p.n)}<small>${p.sub}</small></span></button>`).join('') || vaz(!SO.doar.pronta() ? 'Procurando jogadores…' : q ? 'Ninguém com esse nome. A pessoa precisa ter aberto o jogo pelo link pelo menos uma vez.' : 'Ninguém apareceu ainda.')) +
        ((S.doacoes || []).length ? `<h3>Suas doações</h3>${S.doacoes.map(x => ln(x.n, `<b>${SO.gemasTxt(x.q)}</b>`, est(x))).join('')}` : '') + `<p class="dica" style="margin-top:10px">Seu código: <b>${codigo(N.id)}</b></p>`;
    },
    ranking() {
      const ha = m => m < 1 ? 'agora mesmo' : m < 60 ? `há ${m} min` : `há ${m / 60 | 0} h`, deBot = n => { const p = SO.ranking.partidas(n, 1), u = p.l[0], h = SO.ranking.hoje(n); return p.agora ? `<i class="ao">Jogando agora</i>${u && u[0] < 60 ? `. Última: ${u[1]}º, +${u[2]} PO` : ''}` : u && u[0] < 360 ? `Jogou ${ha(u[0])}: ${u[1]}º, +${u[2]} PO` : 'Computador' + (h ? `. +${h} PO em 24 h` : ''); };
      const T = SO.temporada; if (!T.certo()) return vaz('Conferindo a temporada…'); const l = SO.ranking.lista(), eu = l.findIndex(r => r.eu), max = SO.TEMPORADA.posicoes, on = !window.SO_VERSAO ? 'Para ver seus amigos aqui, abra o jogo pelo link da internet.' : SO.rede.conectada() ? 'Aparece só o nome do jogo de cada pessoa.' : 'Sem conexão agora. Mostrando os últimos pontos que chegaram.';
      const gente = l.filter(r => r.eu || r.amigo).concat(l.filter(r => !r.eu && !r.amigo && !r.bot).slice(0, 5)).slice(0, 20).sort((a, b) => l.indexOf(a) - l.indexOf(b));
      const linha = (r, i) => `<button class="linha ${r.eu ? 'eu' : ''}" data-a="jogador" data-v="${esc(r.v)}"><b class="n" style="flex:0 0 38px">${i + 1}º</b><span class="n">${esc(r.n)}<small>${r.eu ? 'Você' : r.amigo ? 'Seu amigo' : r.bot ? deBot(r.n) : 'Jogador'}</small></span><span class="pt">${SO.seloCara(r.po)}${patente(r.po)[0]}</span><b>${r.po} PO</b></button>`;
      const nt = SO.ranking.noticias(), acontece = nt.l.length || nt.agora ? `<h3>Acontecendo agora</h3><div class="novas"><p><i class="ao">${nt.agora === 1 ? '1 jogador' : nt.agora ? nt.agora + ' jogadores' : 'Nenhum jogador'} do computador jogando agora</i></p>${nt.l.map(x => `<p>${SO.seloCara(x.po)}<span><b>${esc(x.n)}</b> ${x.lugar === 1 ? 'venceu' : `ficou em ${x.lugar}º`} e ganhou +${x.pts} PO${x.sobe ? `. <b>Subiu para ${patente(x.po)[0]}!</b>` : ''}${x.passou ? '. <b>Passou você!</b>' : ''} <small>${ha(x.ha)}</small></span></p>`).join('')}</div>` : '';
      return `<div class="resumo"><div>Temporada ${T.numero()}<b class="n">Termina em ${T.falta()}</b></div><div>Sua posição<b class="n">${eu + 1}º</b></div></div><p class="dica" style="margin-bottom:10px">Ganhe Pontos Otto (PO) no Ranqueado. A cada ${SO.TEMPORADA.dias} dias todos voltam a zero. Os jogadores do computador jogam o dia todo, ganham pontos a cada partida e podem passar você. Toque em um jogador para ver o histórico. ${on}</p>${acontece}${gente.length > 1 || eu >= max ? `<h3>${gente.length > 1 ? 'Você e outros jogadores' : 'Você'}</h3>${gente.map(r => linha(r, l.indexOf(r))).join('')}<h3>Top ${max}</h3>` : ''}${l.slice(0, max).map(linha).join('')}`;
    },
    amigos() {
      const N = SO.rede, q = busca.trim().toLowerCase(), on = N.online(), bate = n => !q || n.toLowerCase().includes(q), blo = p => bt('bloquear', p.id, 'Bloquear', 'vermelho', p.n);
      if (!N.conectada()) return vaz('Conectando… Se demorar, confira a sua internet.');
      const ped = S.convites.filter(c => c.de === 'recebido'), env = S.convites.filter(c => c.de === 'enviado'), fora = S.amigosR.filter(a => !on.some(p => p.id === a.id) && bate(a.n)), lista = on.filter(p => bate(p.n)), bots = q ? SO.NOMES_BOTS.filter(n => bate(n) && !S.bloq.includes(n)).slice(0, 5) : [];
      const ch = p => bt('chamar', p.id, 'Convidar', 'verde', p.n);
      return (ped.length ? `<h3>Convites Pendentes (${ped.length})</h3>${ped.map(c => ln(c.n, bt('aceitar', c.id, 'Aceitar', 'verde') + bt('recusar', c.id, 'Recusar', 'cinza') + blo(c), 'Quer ser seu amigo')).join('')}` : '') +
        `<h3>Online agora (${lista.length})</h3>${lista.map(p => ln(p.n, ch(p) + (N.amigo(p.id) ? '' : S.convites.some(c => c.id === p.id) ? '' : bt('pedirAmigo', p.id, '+ Amigo', '', p.n)) + blo(p), (N.amigo(p.id) ? 'Seu amigo. ' : '') + patente(p.po)[0] + '. ' + ONDE[p.e], p.po)).join('') || vaz(q ? `Ninguém com esse nome está online agora. Peça para a pessoa abrir o jogo ou mande o link para ela.` : 'Ninguém online além de você. Mande o link para um amigo abrir o jogo.')}` +
        `<h3>Amigos (${S.amigosR.length})</h3>${S.amigosR.filter(a => bate(a.n)).map(a => ln(a.n, bt('desfazer', a.id, 'Remover', 'cinza') + blo(a), fora.includes(a) ? 'Fora do jogo' : 'Online')).join('') || vaz('Toque em "+ Amigo" em quem estiver online.')}` +
        (env.length ? `<h3>Pedidos enviados</h3>${env.map(c => ln(c.n, bt('recusar', c.id, 'Cancelar', 'cinza'))).join('')}` : '') +
        (bots.length || S.amigos.length ? `<h3>Jogadores do computador</h3>${S.amigos.filter(bate).map(n => ln(n, bt('tirarBot', n, 'Remover', 'cinza'))).join('')}${bots.filter(n => !S.amigos.includes(n)).map(n => ln(n, bt('bloquearBot', n, 'Bloquear', 'vermelho'))).join('')}` : '') +
        `<h3>Bloqueados (${S.bloqR.length + S.bloq.length})</h3>${S.bloqR.map(b => ln(b.n, bt('desbloquear', b.id, 'Desbloquear', 'cinza'))).join('')}${S.bloq.map(n => ln(n, bt('desbloquearBot', n, 'Desbloquear', 'cinza'), 'Computador')).join('')}${S.bloqR.length + S.bloq.length ? '' : vaz('Quem você bloquear não consegue te convidar.')}` +
        `<h3>Privacidade</h3><button class="bt ${S.invisivel ? 'cinza' : 'verde'}" data-a="visivel">Aparecer na lista online: ${S.invisivel ? 'não' : 'sim'}</button><p class="dica" style="margin-top:8px">Os outros veem só o seu nome do jogo. Não use seu nome completo.</p>`;
    },
    sala() {
      const N = SO.rede, s = N.sala; if (!s) return ''; const a = Date.now();
      if (!N.conectada()) return vaz('Conectando… Se demorar, confira a sua internet.');
      if (!s.sou && !s.dono) return vaz(a - s.h0 < 9000 ? 'Procurando a sala…' : 'Ninguém respondeu ainda. Confira o código e peça para quem criou a sala deixar o jogo aberto.');
      const pessoa = p => `<span>${SO.seloCara(p.po)}<i>${esc(p.n)}${p.id === N.id ? ' (você)' : ''}<small>${p.id !== N.id && a - p.v > 9000 ? 'Saiu por um instante' : p.id === s.dono ? 'Dono da sala' : p.j ? 'Jogando' : 'Pronto'}. ${patente(p.po)[0]}${p.tc ? `. ${esc(nm(SO.skinDe(p.tc)))}` : ''}</small></i></span>`, tam = s.tm && N.tamTime(s.jog, s.tm.n);
      const lista = !s.tm ? `<div class="gente">${s.jog.map(pessoa).join('')}</div>` : `<div class="lados">${s.tm.t.map((t, k) => { const l = s.jog.filter(p => (p.lado || 0) === k), falta = s.bots ? tam - l.length : 0; return `<div>${mini('s:' + t)}<b class="n">${esc(nm(SO.skinDe(t)))}</b><div class="gente">${l.map(pessoa).join('')}</div>${falta ? `<p class="dica">+ ${falta} do computador</p>` : ''}</div>`; }).join('')}</div><button class="bt largo" data-a="trocarLado" style="margin-bottom:10px">Trocar de time</button>`;
      const pode = s.sou && N.presentes().length > 1;
      const rq = s.rq === 2 ? `<p class="dica" style="margin-bottom:10px"><b>Evento:</b> todos da sala contra ${SO.EVENTO_BOTS} jogadores do computador. O Top 10 ganha Estrelas e o campeão leva a Coroa. ${liberados(SO.EVENTO_EMOTES)} liberados para todos. Quem sai antes de cair não ganha prêmio.</p>` : s.rq ? `<p class="dica" style="margin-bottom:10px"><b>Ranqueado:</b> cada um ganha PO pelo seu lugar: ${SO.PO.map((v, i) => `${i + 1}º +${v}`).join(', ')}.${s.jog.length > SO.RANQ_VAGAS ? ` Do ${SO.RANQ_VAGAS}º para baixo, +${SO.PO[3]}.` : ''} ${s.jog.length < SO.RANQ_VAGAS ? `Computador no nível ${SO.PATENTES[N.nivelSala(s.jog)][0]}. ` : ''}Estrelas: ${SO.RANQ_ESTRELAS.map((v, i) => `${i + 1}º +${v}`).join(', ')}. Também pode sortear ${regraRT} Nos times, amigos ficam juntos e se revezam: uma partida com o time de cada um. ${liberados(SO.RANQ_EMOTES)} liberados para todos. Quem sai antes de cair não ganha PO.</p>` : '';
      let h = rq + (s.tm ? `<p class="dica" style="margin-bottom:10px"><b>Time contra Time:</b> todos ganham a camisa do time emprestada. ${regraT}</p>` : '') + `<h3>Na sala (${s.jog.length} de ${SO.REDE.maxJogadores})</h3>${lista}${SO.voz.html()}`;
      if (s.sou) {
        const on = N.online().filter(p => !s.jog.some(j => j.id === p.id)); h += `<button class="bt verde grande largo" data-a="comecarSala" ${pode ? '' : 'disabled'}>${pode ? 'Começar' : 'Esperando alguém entrar'}</button>`;
        if (on.length) h += `<h3>Convidar quem está online</h3>${on.slice(0, 30).map(p => ln(p.n, bt('chamar', p.id, 'Convidar', 'verde', p.n), (N.amigo(p.id) ? 'Seu amigo. ' : '') + patente(p.po)[0] + '. ' + ONDE[p.e], p.po)).join('')}`;
      } else h += `${s.rq ? '' : `<p class="dica">Mapa: <b>${esc(nm(s.mapa))}</b>${s.bots ? ', com jogadores do computador' : ''}.</p>`}<p class="dica"><b>${a - s.visto > 9000 ? `Esperando ${esc(s.donoNome)} voltar para o jogo…` : `Esperando ${esc(s.donoNome)} começar…`}</b></p>`;
      return h;
    }
  };
  function encher() { const v = $('#vivo'); if (!v || !VIVO[atual]) return; const h = VIVO[atual](); if (v._h !== h) { v._h = h; v.innerHTML = h; pintarMinis(0); } }
  Object.assign(SO, { TELAS, VIVO, painel, abrir, previa }); // para telas em outros arquivos (roleta.js)
  SO.encher = encher; SO.fimTemporada = () => { if (SO.estado === 'lobby' && S.nome && !atual && $('#painel').hidden) abrir(S.tempFim ? 'fimTemporada' : 'fimPasse'); };
  /* presente de boas-vindas: uma vez por jogador, também para quem já jogava. No Claude espera o progresso da conta chegar, para não gravar por cima dele */
  SO.boasVindas = () => {
    const id = SO.PRESENTE_INICIAL; if (!id || S.boasVindas || (window.SO_VERSAO ? !S.nome || !S.time : !pronto)) return;
    const novo = !S.skins.includes(id); S.boasVindas = id; if (novo) S.skins.push(id); gravar(); if (!novo) return;
    if (SO.estado === 'lobby' && !atual && !salaLink) { abrir('boasVindas'); $('#avisos').replaceChildren(); } else aviso(`Presente! Você ganhou a camisa ${nm(SO.skinDe(id))}`, 'bom');
  };
  SO.redeMudou = () => { if (SO.estado !== 'lobby') return; if (atual === 'sala' && !SO.rede.sala) return fechar(); encher(); const k = SO.rede.sala ? SO.rede.sala.jog.length : -1, p = S.convites.length; if (k + ':' + p !== SO.redeMudou.k) { SO.redeMudou.k = k + ':' + p; lobby(); } };
  SO.mostrarConvite = () => { const e = $('#convite'), c = SO.rede.convite; if (!c || SO.estado !== 'lobby' || Date.now() > c.ate) { e.hidden = true; return; } e.innerHTML = `<b>${esc(c.n)} te chamou para jogar${c.rq === 2 ? ' o Evento' : c.rq ? ' o Ranqueado' : ''}!</b><div><button class="bt branco" data-a="conviteNao">Agora não</button><button class="bt verde" data-a="conviteSim">Entrar</button></div>`; e.hidden = false; };
  SO.gemasMudaram = () => { document.querySelectorAll('.gm').forEach(e => e.textContent = S.gemas); encher(); SO.verPresentes(); };
  SO.verPresentes = () => { let l = S.presentes; const ja = atual === 'presentes'; if (!l || !l.length || SO.estado !== 'lobby' || SO.testando || !S.nome || (!ja && (atual || !$('#painel').hidden))) return; if (ja) { l = l.slice(); for (const p of args) { const j = l.find(x => x.id === p.id); if (j) j.q += p.q; else l.push(p); } } S.presentes = []; gravar(); SO.som('moeda'); lobby(); abrir('presentes', l); }; // espera acabar a partida ou fechar o menu
  const verColecao = () => { if (!abriu() || S.colecao !== 1 || SO.estado !== 'lobby' || SO.testando || !S.nome || atual || !$('#painel').hidden) return; S.colecao = 2; gravar(); SO.som('moeda'); abrir('colecaoAbriu'); }; // espera o menu ficar livre
  setInterval(() => { if (SO.rede && SO.rede.convite) SO.mostrarConvite(); encher(); SO.verPresentes(); verColecao(); }, 3000);
  /* link com ?sala=CODIGO: guarda o código e entra assim que a pessoa tiver um nome */
  let salaLink = new URL(location.href).searchParams.get('sala'); if (salaLink) { const u = new URL(location.href); u.searchParams.delete('sala'); history.replaceState(null, '', u); }
  const entrarPeloLink = SO.entrarPeloLink = () => { if (!salaLink || !S.nome || !S.time || !window.SO_VERSAO) return; const c = salaLink; salaLink = null; if (SO.rede.entrarSala(c)) abrir('sala'); else aviso('Esse link de sala não é válido', 'ruim'); };
  const mapaDe = SO.mapaDe = id => SO.MAPAS.concat(S.mapas).find(m => m.id === id) || SO.MAPAS[0];
  function desenhoMapa(m) { // foto nos mapas com cenário 3D (testes/fotos.js); nos outros, ilustração simples com as cores do tema
    if (m.real) return `<img src="img/mapas/${m.id}.jpg${window.SO_VERSAO ? '?v=' + window.SO_VERSAO : ''}" alt="" loading="lazy">`;
    const t = SO.TEMAS[m.tema], n = [...m.id].reduce((a, c) => a * 7 + c.charCodeAt(0) & 1023, 3), cb = (x, y, s, c) => `<path d="M${x} ${y}l${s} ${s / 2}l${-s} ${s / 2}l${-s} ${-s / 2}z" fill="#fff"/><path d="M${x} ${y}l${s} ${s / 2}l${-s} ${s / 2}l${-s} ${-s / 2}z" fill="${c}" opacity=".75"/><path d="M${x - s} ${y + s / 2}l${s} ${s / 2}v${s}l${-s} ${-s / 2}z" fill="${c}"/><path d="M${x + s} ${y + s / 2}l${-s} ${s / 2}v${s}l${s} ${-s / 2}z" fill="${c}"/><path d="M${x + s} ${y + s / 2}l${-s} ${s / 2}v${s}l${s} ${-s / 2}z" opacity=".22"/>`;
    const e = { bloco: cb(50, 42, 22, t.blocos[0]) + cb(100, 34, 26, t.blocos[1]) + cb(76, 64, 20, t.blocos[2]), arena: `<ellipse cx="75" cy="76" rx="58" ry="24" fill="${t.chao[1]}"/><ellipse cx="75" cy="70" rx="58" ry="24" fill="${t.chao[0]}"/>` + (m.sub === 'laser' ? '<path d="M20 62L130 78" stroke="#ff2448" stroke-width="6"/><circle cx="75" cy="68" r="9" fill="#30344d"/>' : m.sub === 'mel' ? `<path d="M75 52l14 6v9l-14 6-14-6v-9z" fill="${t.blocos[2]}"/>` : '<circle cx="75" cy="52" r="17" fill="#23252d"/><path d="M84 38l9-12" stroke="#ff9f1c" stroke-width="5"/>'), corrida: `<path d="M30 112L62 26h28l32 86z" fill="${t.chao[0]}"/><path d="M62 26h28l3 9H59z" fill="#fff"/>` + cb(54 + n % 16, 74, 13, t.blocos[n % t.blocos.length]) + cb(82 + n % 12, 44, 10, t.blocos[(n + 1) % t.blocos.length]) }[m.tipo];
    return `<svg viewBox="0 0 150 118" width="100%" height="118" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${e}</svg>`;
  }
  const dist = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  SO.copiaTime = s => SO.CAMISAS.find(t => { // mesmo desenho e mesmas cores de um time da loja
    if (t.d === 'degrade' || t.d !== s.d) return false; const igual = (a, b) => dist(a, b) < 75;
    if (s.d === 'liso') return igual(s.c[0], t.c[0]) && igual(s.s, t.s) && igual(s.g, t.g);
    const ts = [...new Set(t.c)], ss = s.c.slice(0, t.c.length); return ts.every(c => ss.some(k => igual(c, k))) && ss.every(c => ts.some(k => igual(c, k)));
  });
  const semGemas = () => aviso('Você não tem gemas suficientes para isso', 'ruim');

  const ACOES = SO.ACOES = {
    nome: () => abrir('nome'),
    salvarNome() { const n = $('#meuNome').value.replace(/\s+/g, ' ').trim(); if (!n) return aviso('Escreva um nome primeiro', 'ruim'); S.nome = n; gravar(); fechar(); aviso(`Bom jogo, ${n}!`, 'bom'); SO.rede.ligar(); SO.ranking.mandar(); SO.rede.presenca(); if (window.SO_VERSAO && !S.time) return ACOES.meuTime(); SO.boasVindas(); entrarPeloLink(); },
    meuTime() { const p = SO.MEU_TIME.nomes, k = simples(S.nome); buscaT = ''; escT = S.time || (Object.hasOwn(p, k) ? p[k] : null); palpT = escT; abrir('meuTime'); $('#painel .rolar').scrollTop = 0; },
    marcaTime(d) { escT = d.v; encher(); },
    salvarTime() { if (!todosT.some(x => x.id === escT)) return; S.time = escT; mudaT(0, escT); gravar(); fechar(); aviso(`Seu time é ${nm(SO.skinDe(escT))}`, 'bom'); SO.boasVindas(); entrarPeloLink(); },
    verNovas() { abaLoja = 'novas'; abrir('loja'); $('#painel .rolar').scrollTop = 0; },
    vestirPresente() { S.eq.skin = SO.PRESENTE_INICIAL; gravar(); SO.vestirLobby(); fechar(); },
    fechar, perfil: () => abrir('perfil'), ranking: () => abrir('ranking'), jogador(d) { rolou = $('#painel .rolar').scrollTop; abrir('jogador', d.v); }, voltarRanking() { abrir('ranking'); $('#painel .rolar').scrollTop = rolou; }, novoPasse() { S.passeFim = null; gravar(); fechar(); }, novaTemporada() { S.tempFim = null; gravar(); fechar(); }, personalizar: () => abrir('personalizar'), loja: () => abrir('loja'), amigos: () => abrir('amigos'), passe: () => abrir('passe'), classico: () => abrir('classico'), ranqueado: () => abrir('ranqueado'), eventos: () => abrir('eventos'), personalizado: () => abrir('personalizado'),
    som() { S.som = !S.som; gravar(); abrir('perfil'); },
    cheia() { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const f = e.requestFullscreen || e.webkitRequestFullscreen; const nao = () => aviso('Este aparelho não deixa abrir em tela cheia por aqui'); if (f) { const p = f.call(e); if (p && p.catch) p.catch(nao); } else nao(); } },
    abaLoja(d) { abaLoja = d.v; abrir('loja'); $('#painel .rolar').scrollTop = 0; }, abaPers(d) { abaPers = d.v; abrir('personalizar'); $('#painel .rolar').scrollTop = 0; },
    comprar(d) { const x = (d.t === 'skins' ? SO.CAMISAS : LISTA[d.t]).find(x => x.id === d.v), p = SO.precoDe(x); if (SO.NOVAS.includes(x) && !abriu()) return; if (S.gemas < p) return semGemas(); if (S[d.t].includes(x.id)) return; S.gemas -= p; S[d.t].push(x.id); S.eq[EQ[d.t]] = x.id; gravar(); SO.vestirLobby(); SO.som('moeda'); aviso(nm(x) + ' é seu e já está equipado', 'bom'); if (abriu() && S.colecao === 1) { S.colecao = 2; gravar(); return abrir('colecaoAbriu'); } abrir('loja'); },
    evoluir(d) { const e = SO.evoluir(d.v); if (e === 'gemas') return semGemas(); if (e) return; SO.som('vitoria'); aviso(`${nm(SO.emoteDe(d.v))} subiu para o nível ${SO.nivelDe(d.v)}!`, 'bom'); abrir(atual); },
    equipar(d) { S.eq[EQ[abaPers]] = d.v; gravar(); SO.vestirLobby(); abrir('personalizar'); },
    ouvir(d) { if (!S.som) return aviso('O som está desligado. Ligue tocando no seu nome.'); SO.hino(d.v); },
    testar(d) { SO.testando = { id: d.v, emote: d.t === 'emotes' }; fechar(); }, pararTeste() { SO.testando = null; lobby(); abrir('loja'); },
    pegarPremio(d) { const x = SO.trilha.pendentes().find(x => x.po === +d.v); if (!x) return; SO.trilha.dar(x); gravar(); SO.som('moeda'); aviso('Prêmio coletado! ' + [x.p.estrelas && `+${x.p.estrelas} Estrelas`, x.p.gemas && `+${x.p.gemas} Gemas`, (x.p.skin || x.p.anim || x.p.emote) && 'O item está em Personalizar'].filter(Boolean).join('. '), 'bom'); abrir('ranqueado'); },
    coletar(d) {
      const i = +d.v; if (!podePasse(i)) return; const ganhou = pegarPasse(i);
      if (abriu() && S.colecao === 1) { S.colecao = 2; gravar(); SO.som('moeda'); return abrir('colecaoAbriu'); }
      const y = $('#painel .rolar').scrollTop; gravar(); SO.som('moeda'); aviso(ganhou, 'bom'); abrir('passe'); $('#painel .rolar').scrollTop = y;
    },
    doar: () => abrir('doar'), doarPara(d) { const p = praDoar().find(p => p.id === d.v); if (!p) return; doarId = p.id; doarNome = $('#dNome').value = p.n; encher(); $('#painel .rolar').scrollTop = 0; if (!$('#qGemas').value) $('#qGemas').focus(); },
    codigo: () => abrir('codigo'), async usarCodigo() { const r = await SO.doar.codigo($('#cPresente').value); if (r.erro) return aviso(r.erro, 'ruim'); SO.som('moeda'); aviso(`Você ganhou ${SO.gemasTxt(r.q)}!`, 'bom'); abrir('perfil'); },
    confirmarDoar() {
      const q = lerQtd($('#qGemas').value), k = simples(doarNome), ruim = t => aviso(t, 'ruim'); if (!k) return ruim('Escreva o nome da pessoa'); if (!SO.rede.conectada()) return ruim('Sem conexão agora. Tente de novo.');
      const todos = praDoar(), l = todos.filter(p => p.k === k); let p = l.find(p => p.id === doarId);
      if (!p) {
        if (!SO.doar.pronta()) return ruim('Ainda procurando os jogadores. Espere uns segundos.');
        if (l.length && k === simples(meuNome())) return ruim('Esse também é o seu nome. Toque na pessoa certa.'); if (l.length > 1) { $('#vivo').scrollIntoView(); $('#qGemas').blur(); } if (l.length > 1) return ruim(`Tem mais de uma pessoa com o nome ${l[0].n}. Toque na certa.`); p = l[0];
        if (!p) return ruim(k === simples(meuNome()) ? 'Esse é o seu nome' : SO.ranking.lista().some(r => r.bot && simples(r.n) === k) ? 'Esse é um jogador do computador. Ele não recebe gemas.' : todos.some(p => p.k.includes(k)) ? 'Não achei esse nome. Toque em um da lista.' : 'Não achei ninguém com esse nome. Nenhuma gema saiu.');
      }
      const e = SO.doar.enviar(p.id, p.n, q); if (e) return ruim(e); SO.som('moeda'); aviso(`Você doou ${SO.gemasTxt(q)} para ${p.n}`, 'bom'); abrir('doar');
    },
    online() { if (SO.rede.sala) return abrir('sala'); abrir('online'); }, sala: () => abrir('sala'),
    criarSala() { SO.rede.criarSala(); abrir('sala'); }, salaRanq() { if (!window.SO_VERSAO) return abrir('amigos'); if (!SO.rede.sala) SO.rede.criarSala(1); abrir('sala'); }, salaEvento() { if (!window.SO_VERSAO) return abrir('amigos'); if (!SO.rede.sala) SO.rede.criarSala(2); abrir('sala'); }, sairSala() { SO.rede.sairSala(); if (atual) fechar(); },
    entrarCodigo() { if (SO.rede.entrarSala($('#codSala').value)) abrir('sala'); else aviso('O código tem 5 letras', 'ruim'); },
    mandarSala: () => SO.compartilhar('Entra na minha sala do Stumble Otto!', SO.rede.link()), comecarSala: () => SO.rede.comecar(),
    chamar(d, el) { const nova = !SO.rede.sala; if (!SO.rede.chamar(d.v)) return aviso('Sem conexão. Tente de novo.', 'ruim'); aviso(`Convite enviado para ${d.n}`, 'bom'); if (nova) abrir('sala'); else { el.disabled = true; el.textContent = 'Enviado'; } },
    conviteSim() { const c = SO.rede.responder(true); if (c && SO.rede.entrarSala(c)) abrir('sala'); }, conviteNao: () => SO.rede.responder(false),
    pedirAmigo(d) { SO.rede.pedirAmizade(d.v, d.n); aviso(`Pedido enviado para ${d.n}`, 'bom'); encher(); }, aceitar(d) { SO.rede.aceitarAmizade(d.v); encher(); lobby(); }, recusar(d) { S.convites = S.convites.filter(c => c.id !== d.v); gravar(); encher(); lobby(); }, desfazer(d) { S.amigosR = S.amigosR.filter(a => a.id !== d.v); gravar(); encher(); },
    bloquear(d) { S.amigosR = S.amigosR.filter(a => a.id !== d.v); S.convites = S.convites.filter(c => c.id !== d.v); S.bloqR.push({ id: d.v, n: d.n }); gravar(); encher(); lobby(); }, desbloquear(d) { S.bloqR = S.bloqR.filter(b => b.id !== d.v); gravar(); encher(); },
    tirarBot(d) { S.amigos = S.amigos.filter(n => n !== d.v); gravar(); encher(); }, bloquearBot(d) { S.amigos = S.amigos.filter(n => n !== d.v); S.bloq.push(d.v); gravar(); encher(); }, desbloquearBot(d) { S.bloq = S.bloq.filter(n => n !== d.v); gravar(); encher(); },
    visivel() { S.invisivel = !S.invisivel; gravar(); SO.rede.presenca(); encher(); },
    zerar: () => abrir('zerar'), jogarZerar: d => SO.iniciar({ modo: 'zerar', mapa: mapaDe(d.v), n: 1, skin: S.eq.skin, anim: S.eq.anim, emotes: [] }),
    mapas() { abrir('mapas', { dois: prep && prep.dois }); },
    emDois() { prep = { modo: 'classico', dois: true }; abrir('mapas', { dois: true }); }, criarMapa: () => abrir('criarMapa'),
    times: () => abrir('times'), mapasTimes: () => abrir('mapas', { times: 1 }), escolheTime(d) { mudaT(+d.c, d.v); abrir('times'); }, trocarLado: () => SO.rede.trocarLado(),
    salaTimes() { if (!window.SO_VERSAO) return abrir('amigos'); const s = SO.rede.sala; if (!s) SO.rede.criarSala(0, cfgT()); else if (s.sou) SO.rede.configurar(null, undefined, 0, cfgT()); abrir('sala'); },
    mapa(d) { if (args && args.times) { const c = cfgT(); return SO.iniciar({ modo: 'classico', mapa: mapaDe(d.v), times: c.t.slice(), n: c.n * 2, skin: c.t[0], anim: S.eq.anim, emotes: SO.EMOTES.map(e => e.id), facil: true }); } prepara({ modo: 'classico', dois: !!(args && args.dois), mapa: d.v }); },
    gerarMapa() { const n = $('#mNome').value.trim() || 'Meu mapa', t = $('#mTxt').value.trim(); if (t.length < 3) return aviso('Escreva como é a fase', 'ruim'); const m = SO.mapaPorDescricao(n, t); S.mapas.unshift(m); S.mapas = S.mapas.slice(0, 20); gravar(); prepara({ modo: 'classico', mapa: m.id }); },
    escolhe(d, el) { prep[d.c] = d.v; const f = el.closest('.fila'); $('.sel', f)?.classList.remove('sel'); el.classList.add('sel'); },
    jogarPrep() { const c = prep; SO.iniciar({ modo: c.modo, mapa: mapaDe(c.mapa), dois: c.dois, n: c.bots ? c.bots + (c.dois ? 2 : 1) : undefined, vel: c.vel, tempo: c.tempo, skin: c.skin, skin2: c.skin2, anim: c.anim, emotes: SO.EMOTES.map(e => e.id), facil: true }); },
    continuarPers() { const c = S.cfgP = { mapa: $('#pMapa').value, bots: +$('#pBots').value, vel: +$('#pVel').value, tempo: +$('#pTempo').value, dois: !!$('#pDois').value }; gravar(); prepara(Object.assign({ modo: 'personalizado' }, c)); },
    jogarRanq() { const m = SO.sortearRanq(); SO.iniciar({ modo: 'ranqueado', mapa: m, times: m.emTimes ? [S.time || cfgT().t[0], null] : undefined, n: m.emTimes ? SO.TIMES.noRanqueado * 2 : SO.RANQ_VAGAS, skin: S.eq.skin, anim: S.eq.anim, emotes: SO.RANQ_EMOTES }); },
    jogarEvento: () => SO.iniciar({ modo: 'evento', mapa: SO.MAPAS[0], n: 1 + SO.EVENTO_BOTS, skin: S.eq.skin, anim: S.eq.anim, emotes: SO.EVENTO_EMOTES }),
    criarSkin() { if (S.gemas < SO.PRECO_CRIAR) return semGemas(); rasc = { nome: 'Minha skin', d: 'faixa', c: ['#7a3cff', '#ffe14d', '#ffffff'], g: '#ffe14d', s: '#2b1470', m: '#ffffff', r: 'criada' }; abrir('criarSkin'); },
    criarAnim() { if (S.gemas < SO.PRECO_CRIAR) return semGemas(); rasc = { nome: 'Minha dança', bracos: 0, pernas: 1, corpo: 1, vel: 3, pulo: 1 }; abrir('criarAnim'); },
    salvarSkin() {
      if (S.gemas < SO.PRECO_CRIAR) return semGemas(); S.gemas -= SO.PRECO_CRIAR; const t = SO.copiaTime(rasc);
      if (t) { S.gemas += SO.PRECO_CRIAR; gravar(); return aviso(`Essa skin copia ${nm(t)}, da Loja. Suas ${SO.PRECO_CRIAR} gemas foram devolvidas.`, 'ruim'); }
      const s = JSON.parse(JSON.stringify(rasc)); s.id = 'c' + Date.now(); s.nome = $('#sNome').value.trim() || 'Minha skin'; S.skinsC.push(s); S.eq.skin = s.id; gravar(); SO.vestirLobby(); SO.som('moeda'); aviso('Skin criada e equipada', 'bom'); abaPers = 'skins'; abrir('personalizar');
    },
    criarHab() { if (S.habs.length >= SO.CRIAR_HAB.maximo) return aviso(`Você já criou ${SO.CRIAR_HAB.maximo} habilidades, que é o máximo`, 'ruim'); if (S.gemas < SO.PRECO_HAB) return semGemas(); rasc = { n: '', txt: '', e: 2, j: 2, a: 0, o: 1, c: '#35c8ff' }; abrir('criarHab'); },
    corHab(d) { rasc.c = d.v; abrir('criarHab'); },
    lerHab() {
      const t = $('#hTxt').value.trim(); if (t.length < 3) return aviso('Escreva o que a habilidade faz', 'ruim'); const r = SO.lerHab(t), K = SO.CRIAR_HAB; for (const k of r.achou) rasc[k] = r[k];
      rasc.lido = (r.roubado ? 'Eliminar direto, voar ou ficar invisível não vale, porque fica roubado. ' : '') + (r.achou.includes('e') ? `Entendi: <b>${K.efeitos[rasc.e].nome}</b>. Confira o resto aqui embaixo.` : r.achou.length ? 'Entendi só uma parte. Escolha aqui embaixo o que ela faz.' : 'Não conheço essas palavras. Escolha nas opções aqui embaixo.'); abrir('criarHab');
    },
    salvarHab() {
      if (S.habs.length >= SO.CRIAR_HAB.maximo) return; if (S.gemas < SO.PRECO_HAB) return semGemas(); const n = SO.rede.nomeOk($('#hNome').value, '?'); if (!$('#hNome').value.trim()) return aviso('Dê um nome para a habilidade', 'ruim'); if (n === '?') return aviso('Escolha outro nome', 'ruim');
      const { e, j, a, o, c } = rasc, h = { id: 'h' + Date.now(), nome: n, r: 'criada', n, e, j, a, o, c }; S.gemas -= SO.PRECO_HAB; S.habs.push(h); S.eq.emote = h.id; gravar(); SO.som('vitoria'); aviso(`${n} foi criada e equipada`, 'bom'); abaPers = 'emotes'; abrir('personalizar');
    },
    salvarAnim() { if (S.gemas < SO.PRECO_CRIAR) return semGemas(); S.gemas -= SO.PRECO_CRIAR; const { bracos, pernas, corpo, vel, pulo } = rasc, a = { id: 'd' + Date.now(), nome: $('#aNome').value.trim() || 'Minha dança', r: 'criada', passos: { bracos, pernas, corpo, vel, pulo } }; S.animsC.push(a); S.eq.anim = a.id; gravar(); SO.vestirLobby(); SO.som('moeda'); aviso('Animação criada e equipada', 'bom'); abaPers = 'anims'; abrir('personalizar'); }
  };
  function prepara(o) { prep = Object.assign({ skin: S.eq.skin, skin2: 'brasil', anim: S.eq.anim }, o); abrir('preparar'); if (!o.dois) prep.dois = false; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = ACOES[b.dataset.a]; if (f) { SO.som('toque'); if (b.dataset.a === 'classico') prep = null; f(b.dataset, b); } });
  document.addEventListener('input', e => {
    const t = e.target; if (t.id === 'buscaT') { buscaT = t.value; encher(); } if (t.id === 'busca') { busca = t.value; encher(); } if (t.id === 'dNome') { doarNome = t.value; doarId = null; encher(); } if (t.id === 'qGemas') { const q = lerQtd(t.value); $('#sobra').textContent = sobra(t.value); $('[data-a=confirmarDoar]').disabled = !q || q > S.gemas; } if (t.id === 'salaModo') { SO.rede.configurar(null, undefined, t.value === '3' ? 0 : +t.value, t.value === '3' ? cfgT() : null); abrir('sala'); }
    if (t.id === 'salaT0' || t.id === 'salaT1') { SO.rede.configurar(null, undefined, 0, mudaT(t.id === 'salaT1' ? 1 : 0, t.value)); abrir('sala'); } if (t.id === 'tN' || t.id === 'salaTN') { cfgT().n = +t.value; gravar(); if (t.id === 'salaTN') SO.rede.configurar(null, undefined, 0, S.cfgT); } if (t.id === 'salaMapa') SO.rede.configurar(t.value); if (t.id === 'salaBots') SO.rede.configurar(null, t.checked);
    if (t.id === 'pBots') $('#vBots').textContent = t.value; if (t.id === 'sDes') rasc.d = t.value; if (t.id === 'sNome' || t.id === 'aNome') rasc.nome = t.value;
    if (t.id === 'hNome') rasc.n = t.value; if (t.id === 'hTxt') rasc.txt = t.value; if (t.dataset.hab) { rasc[t.dataset.hab] = +t.value; $('#hRes').innerHTML = `<b>${SO.habTxt(rasc)}</b>`; }
    if (t.dataset.cor) { const k = t.dataset.cor; if (isNaN(k)) rasc[k] = t.value; else rasc.c[+k] = t.value; } if (t.dataset.mov) rasc[t.dataset.mov] = +t.value;
  });
})();

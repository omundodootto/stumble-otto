/* VOZ: conversa ao vivo entre AMIGOS que estão na mesma sala de Jogar com Amigos.
   O som vai direto de um celular para o outro (WebRTC), sem gravar e sem passar pelos servidores de mensagens.
   Só liga quando os dois são amigos no jogo. A sala é pública, então cada jogador tem uma chave secreta: a parte pública
   fica guardada junto do amigo (amigosR[].vk) e, sem a secreta, ninguém entra na conversa fingindo ser ele.
   O microfone sempre começa desligado. */
(function () {
  const S = SO.S, N = SO.rede, esc = SO.esc, cod = new TextEncoder(), dec = new TextDecoder(), $$ = q => document.querySelectorAll(q);
  const V = SO.voz = { mic: false, gente: new Map(), pares: new Map() }, sub = window.crypto && crypto.subtle, EC = { name: 'ECDH', namedCurve: 'P-256' };
  V.pode = !!(window.SO_VERSAO && sub && window.RTCPeerConnection && window.RTCRtpTransceiver && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const chaveOk = V.chaveOk = c => typeof c === 'string' && /^[A-Za-z0-9+/=]{88}$/.test(c) ? c : undefined;
  const acaso = () => b64(crypto.getRandomValues(new Uint8Array(6)));
  let secreta = null, faixa = null, pedindo = false, tSolta, inst = ''; const chaves = new Map(), tentei = new Map();
  const amigo = id => S().amigosR.find(a => a.id === id), somOn = () => S().vozSom !== false;

  /* ---------- chave de cada jogador ---------- */
  if (V.pode) (async () => {
    const s = S();
    if (!s.voz) { const k = await sub.generateKey(EC, true, ['deriveKey']); s.voz = { p: b64(await sub.exportKey('raw', k.publicKey)), s: b64(await sub.exportKey('pkcs8', k.privateKey)) }; SO.gravar(); }
    secreta = await sub.importKey('pkcs8', de64(s.voz.s), EC, false, ['deriveKey']);
  })().catch(() => { V.pode = false; });
  V.minha = () => secreta ? S().voz.p : undefined; // vai no pedido de amizade
  V.meu = () => secreta ? { vz: [S().voz.p, V.mic ? 1 : 0, inst] } : {}; // vai nos sinais da sala
  const segredo = async vk => { if (!chaves.has(vk)) chaves.set(vk, await sub.deriveKey({ name: 'ECDH', public: await sub.importKey('raw', de64(vk), EC, false, []) }, secreta, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])); return chaves.get(vk); };
  const selo = (de, para) => cod.encode([N.sala.cod, de, para].join('|')); // amarra o recado à sala e às duas pessoas
  async function mandar(id, o) {
    const a = amigo(id); if (!a || !a.vk || !N.sala) return; const iv = crypto.getRandomValues(new Uint8Array(12));
    const x = b64(iv) + '.' + b64(await sub.encrypt({ name: 'AES-GCM', iv, additionalData: selo(N.id, id) }, await segredo(a.vk), cod.encode(JSON.stringify(o)))); if (N.sala) N.falar(`s/${N.sala.cod}/j`, { t: 'voz', para: id, x });
  }

  /* ---------- ligação com um amigo ---------- */
  const enxuto = t => t.split('\r\n').filter(l => !/^a=candidate:.* tcp /i.test(l) && !(/^a=extmap/.test(l) && !/ssrc-audio-level/.test(l))).join('\r\n'); // o recado precisa caber no limite da rede
  class Par {
    constructor(id, chama, r) {
      Object.assign(this, { id, chama, r, nasc: Date.now(), ok: false, fala: 0, inst: (V.gente.get(id) || {}).inst }); V.pares.set(id, this);
      const pc = this.pc = new RTCPeerConnection({ iceServers: [{ urls: SO.REDE.achar }] }), el = this.el = document.createElement('audio');
      el.autoplay = true; el.setAttribute('playsinline', ''); el.muted = !somOn(); document.body.append(el);
      pc.ontrack = e => { this.ouve = e.receiver; el.srcObject = new MediaStream([e.track]); tocar(); };
      pc.onconnectionstatechange = () => { const c = pc.connectionState; if (c === 'connected') { this.ok = true; tentei.delete(id); tocar(); mudou(); } if (c === 'failed' || c === 'closed') this.fechar(); };
      if (chama) this.canal(pc.addTransceiver('audio', { direction: 'sendrecv' }));
    }
    canal(tr) {
      this.tr = tr; tr.direction = 'sendrecv';
      try { const l = RTCRtpReceiver.getCapabilities('audio').codecs.filter(c => /opus/i.test(c.mimeType)); if (l.length) tr.setCodecPreferences(l); } catch (e) { }
      return tr.sender.replaceTrack(faixa);
    }
    async descrever() {
      const pc = this.pc; await pc.setLocalDescription(this.chama ? await pc.createOffer() : await pc.createAnswer());
      await new Promise(f => { if (pc.iceGatheringState === 'complete') return f(); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') f(); }); setTimeout(f, 2500); });
      if (V.pares.get(this.id) === this) await mandar(this.id, { type: pc.localDescription.type, sdp: enxuto(pc.localDescription.sdp), r: this.r, h: Date.now() });
    }
    fechar() { if (V.pares.get(this.id) === this) V.pares.delete(this.id); try { this.pc.close(); } catch (e) { } this.el.srcObject = null; this.el.remove(); mudou(); }
  }
  const tocar = () => { for (const p of V.pares.values()) if (p.el.srcObject && p.el.paused) p.el.play().catch(() => { }); };
  addEventListener('pointerup', tocar); addEventListener('touchend', tocar); // o iPhone só libera o som depois de um toque
  const ultimo = new Map(); // hora do último recado de cada amigo: o repetido não vale
  V.sinal = async o => {
    const a = amigo(o.de); if (!secreta || !N.sala || o.para !== N.id || !a || !a.vk || N.bloqueado(o.de) || typeof o.x !== 'string') return; let p;
    try {
      const [iv, c] = o.x.split('.'), d = JSON.parse(dec.decode(await sub.decrypt({ name: 'AES-GCM', iv: de64(iv), additionalData: selo(o.de, N.id) }, await segredo(a.vk), de64(c))));
      if (!N.sala || !(d.h > (ultimo.get(o.de) || 0))) return; ultimo.set(o.de, d.h); p = V.pares.get(o.de);
      if (d.type === 'offer' && o.de < N.id) { if (p) p.fechar(); p = new Par(o.de, false, d.r); await p.pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); await p.canal(p.pc.getTransceivers()[0]); await p.descrever(); }
      else if (d.type === 'answer' && p && p.chama && p.r === d.r) await p.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp });
    } catch (e) { if (p && !p.ok) p.fechar(); }
  };

  /* ---------- quem está na sala ---------- */
  V.viu = o => { // todo sinal da sala passa por aqui
    if (o.t === 'sai' || o.t === 'fecha') { const p = V.pares.get(o.de); V.gente.delete(o.de); if (p && !N.part) p.fechar(); return; }
    if (o.t !== 'entra' && o.t !== 'sala') return; const z = Array.isArray(o.vz) ? o.vz : [], vk = chaveOk(z[0]), a = amigo(o.de), era = V.gente.get(o.de);
    if (!era && V.gente.size > 30) return; if (a && vk && !a.vk) { a.vk = vk; SO.gravar(); } // amizade de antes da voz: guarda a chave na primeira vez
    if (era && era.vk && a && a.vk === era.vk && vk !== era.vk) return; // alguém usando o nome do meu amigo: fica valendo o verdadeiro
    V.gente.set(o.de, { vk, mic: !!z[1], inst: typeof z[2] === 'string' ? z[2].slice(0, 12) : '', v: Date.now() }); if (!era || era.mic !== !!z[1]) mudou();
  };
  V.cuidar = () => {
    const s = N.sala, a = Date.now(); if (!s) { if (inst) encerrar(); return; } if (!secreta) return;
    for (const p of [...V.pares.values()]) { const f = amigo(p.id), g = V.gente.get(p.id); if (!f || !f.vk || N.bloqueado(p.id) || (!p.ok && a - p.nasc > 20000) || (g && p.inst && g.inst !== p.inst)) p.fechar(); }
    if (s.fechada) return;
    for (const [id, g] of V.gente) { // quem tem o id menor chama; se não der, espera cada vez mais
      const f = amigo(id), t = tentei.get(id) || { h: 0, n: 0 }; if (a - g.v > 9000 || !f || !f.vk || f.vk !== g.vk || N.bloqueado(id) || !(N.id < id) || V.pares.has(id) || a - t.h < Math.min(60000, 5000 * 2 ** t.n)) continue;
      tentei.set(id, { h: a, n: t.n + 1 }); const p = new Par(id, true, acaso()); p.descrever().catch(() => p.fechar());
    }
  };
  function encerrar() { for (const p of [...V.pares.values()]) p.fechar(); V.gente.clear(); tentei.clear(); ultimo.clear(); inst = ''; V.mic = false; soltar(); mudou(); }
  V.entrou = () => { encerrar(); inst = acaso(); };

  /* ---------- microfone e som ---------- */
  function soltar() { clearTimeout(tSolta); if (faixa) { faixa.onended = null; faixa.stop(); faixa = null; } for (const p of V.pares.values()) if (p.tr) p.tr.sender.replaceTrack(null).catch(() => { }); }
  V.trocarMic = async () => {
    if (pedindo || !N.sala) return;
    if (V.mic) { V.mic = false; faixa.enabled = false; clearTimeout(tSolta); tSolta = setTimeout(soltar, 30000); return avisar(); } // silêncio na hora; depois devolve o microfone ao aparelho
    clearTimeout(tSolta);
    if (!faixa || faixa.readyState !== 'live') {
      pedindo = true; const aqui = inst;
      try {
        const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), f = m.getAudioTracks()[0];
        if (!N.sala || inst !== aqui) { f.stop(); return; } faixa = f; f.onended = () => { if (faixa !== f) return; V.mic = false; soltar(); SO.aviso('O microfone foi desligado pelo celular', 'ruim'); avisar(); };
        for (const p of V.pares.values()) if (p.tr) p.tr.sender.replaceTrack(f).catch(() => p.fechar());
      } catch (e) { return SO.aviso(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere o microfone para este site nos ajustes do navegador.' : e.name === 'NotFoundError' ? 'Nenhum microfone encontrado' : 'Não deu para ligar o microfone. Tente de novo.', 'ruim'); } finally { pedindo = false; }
    }
    faixa.enabled = true; V.mic = true; tentei.clear(); avisar();
  };
  V.trocarSom = () => { S().vozSom = !somOn(); SO.gravar(); for (const p of V.pares.values()) p.el.muted = !somOn(); tocar(); mudou(); };
  const avisar = () => { N.batida(); mudou(); };

  /* ---------- tela ---------- */
  const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`, MIC = '<rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', CX = '<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>', NAO = '<path d="M3 3l18 18"/>';
  const botao = (acao, on, txt, curto) => { const d = acao === 'vozMic' ? MIC + (on ? '' : NAO) : CX + (on ? '<path d="M16.500 8.500a5 5 0 0 1 0 7M19 5.500a9 9 0 0 1 0 13"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'); return `<button class="bt ${on ? 'verde' : 'cinza'}" data-a="${acao}" aria-pressed="${on}" aria-label="${txt} ${on ? 'ligado' : 'desligado'}">${svg(d)}${curto ? '' : `<span>${txt}<small>${on ? 'Ligado' : 'Desligado'}</small></span>`}</button>`; };
  const botoes = c => botao('vozMic', V.mic, 'Microfone', c) + botao('vozSom', somOn(), 'Som', c);
  V.hud = () => V.pode && N.sala ? `<div class="vozhud">${botoes(true)}</div>` : '<span style="width:62px"></span>';
  V.estado = id => { // só para amigos
    const f = amigo(id), g = V.gente.get(id), p = V.pares.get(id); if (!g || Date.now() - g.v > 9000) return p && p.ok ? 'Ligado na conversa' : 'Esperando voltar';
    if (!g.vk) return 'Precisa fechar e abrir o jogo'; if (f.vk !== g.vk) return 'Sem voz: não parece ser o mesmo aparelho'; if (p && p.ok) return g.mic ? 'Microfone ligado' : 'Microfone desligado';
    return (tentei.get(id) || { n: 0 }).n > 1 ? 'Voz não conectou, tentando de novo' : 'Conectando a voz…';
  };
  V.html = () => {
    const s = N.sala; if (!window.SO_VERSAO || !s) return ''; if (!V.pode) return '<h3>Conversa por voz</h3><p class="dica">Este navegador não tem conversa por voz.</p>';
    const ou = s.jog.filter(p => p.id !== N.id), linha = p => {
      if (amigo(p.id)) return `<span data-fala="${esc(p.id)}"><i>${esc(p.n)}<small>${V.estado(p.id)}</small></i></span>`;
      const c = S().convites.find(c => c.id === p.id); return `<span><i>${esc(p.n)}<small>${c && c.de === 'enviado' ? 'Pedido de amizade enviado' : 'Sem voz: ainda não é seu amigo'}</small></i>${c && c.de === 'enviado' ? '' : `<button class="bt verde" data-a="${c ? 'aceitar' : 'pedirAmigo'}" data-v="${esc(p.id)}" data-n="${esc(p.n)}">${c ? 'Aceitar' : '+ Amigo'}</button>`}</span>`;
    };
    return `<h3>Conversa por voz</h3><div class="voz">${botoes()}</div>${ou.length ? `<div class="gente">${ou.map(linha).join('')}</div>` : ''}<p class="dica" style="margin-bottom:12px">Só seus amigos nesta sala ouvem você, também durante a partida.</p>`;
  };
  const mudou = () => { const h = document.querySelector('.vozhud'); if (h) h.innerHTML = botoes(true); N.mudou(); };
  setInterval(() => { // brilho em volta do nome de quem está falando
    if (!V.pares.size || document.hidden) return; for (const e of $$('[data-fala]')) { const p = V.pares.get(e.dataset.fala), f = p && p.ok && p.ouve && p.ouve.getSynchronizationSources ? p.ouve.getSynchronizationSources()[0] : null; if (f && f.audioLevel > .01) p.fala = Date.now(); e.classList.toggle('falando', !!p && Date.now() - p.fala < 600); } // fica aceso entre uma palavra e outra
  }, 130);
  SO.ACOES.vozMic = V.trocarMic; SO.ACOES.vozSom = V.trocarSom;
})();

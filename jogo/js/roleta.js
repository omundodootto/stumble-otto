/* ROLETA DO OTTO: um giro grátis por dia, por jogador. Camisas, prêmio repetido e duração em SO.ROLETA (dados.js).
   O dia vira à meia-noite de Brasília, pela hora do site (SO.temporada), para mudar o relógio do celular não dar outro giro.
   O sorteio e o prêmio são guardados antes de a roleta rodar: fechar o jogo no meio não perde o prêmio nem dá outro giro.
   Guardado no progresso: S.roleta = { dia, id, novo, visto }. Com visto = false, o prêmio aparece assim que o menu estiver livre. */
(function () {
  const S = SO.S, C = SO.ROLETA, T = SO.temporada, DIA = 864e5, FUSO = 3 * 36e5, $ = q => document.querySelector(q), nm = id => SO.esc(SO.nomeDe(SO.skinDe(id)));
  const F = C.camisas.filter(([id, p]) => p > 0 && SO.SKINS.some(s => s.id === id)), soma = F.reduce((a, x) => a + x[1], 0), iguais = F.every(x => x[1] === F[0][1]);
  let g0 = 0; for (const x of F) { x.ini = g0; g0 += x[1] / soma * 360; x.fim = g0; } // cada fatia tem o tamanho da chance dela
  const hoje = () => Math.floor((T.agora() - FUSO) / DIA);
  const salvo = () => { try { return JSON.parse(localStorage.getItem('stumbleOtto.v1')).roleta; } catch (e) { } }; // o jogo pode estar aberto em outra aba
  const ultimo = () => Math.max((S().roleta || {}).dia || 0, (salvo() || {}).dia || 0);
  const falta = () => { const m = Math.max(1, Math.ceil((DIA - (T.agora() - FUSO) % DIA) / 6e4)), h = m / 60 | 0; return h ? `${h}h ${m % 60}min` : `${m} min`; };
  const R = SO.roleta = { pode: () => T.certo() && F.length > 0 && hoje() > ultimo() };
  R.sortear = () => { let n = Math.random() * soma; return F.find(x => (n -= x[1]) < 0) || F[F.length - 1]; };
  let girando = false, angulo = 0;

  const ponto = (g, r) => `${50 + r * Math.sin(g * Math.PI / 180)} ${50 - r * Math.cos(g * Math.PI / 180)}`;
  const cor = i => F.length % 2 && i === F.length - 1 ? '#ffc81a' : i % 2 ? '#ff7a1a' : '#1478ff';
  const roda = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${F.length === 1 ? `<circle cx="50" cy="50" r="48" fill="${cor(1)}"/>` : F.map((x, i) => `<path d="M50 50L${ponto(x.ini, 48)}A48 48 0 ${x.fim - x.ini > 180 ? 1 : 0} 1 ${ponto(x.fim, 48)}z" fill="${cor(i)}" stroke="#fff" stroke-width=".8"/>`).join('')}<circle cx="50" cy="50" r="48.400" fill="none" stroke="#10265c" stroke-width="3"/></svg>` +
    F.map(x => `<div class="fatia" style="--f:${Math.min(24, (x.fim - x.ini) * .68)}%;transform:rotate(${(x.ini + x.fim) / 2}deg)"><b>${nm(x[0])}</b>${SO.mini('s:' + x[0])}</div>`).join('');

  SO.TELAS.roleta = () => {
    SO.painel('Roleta do Otto', `<div class="roleta"><div class="roda"><div class="gira" style="transform:rotate(${angulo}deg)">${roda()}</div><i class="seta"></i><span class="miolo">Otto</span></div><div><p style="margin-bottom:12px">Gire de graça uma vez por dia e ganhe a camisa em que a roleta parar.</p><div id="vivo"></div><p class="dica" style="margin-top:12px">${iguais ? `As ${F.length} camisas têm a mesma chance.` : 'Quanto maior a fatia, maior a chance.'} Se você já tiver a camisa, ganha ${SO.gemasTxt(C.repetida)}.</p>${iguais ? '' : `<div class="chances">${F.slice().sort((a, b) => b[1] - a[1]).map(x => `<span>${nm(x[0])} <b>${Math.round(x[1] / soma * 100)}%</b></span>`).join('')}</div>`}</div></div>`);
  };
  SO.VIVO.roleta = () => girando ? '<button class="bt cinza grande largo" disabled>Girando…</button>' : !T.certo() ? '<p class="dica">Conectando… Se demorar, confira a sua internet.</p>' :
    R.pode() ? '<button class="bt laranja grande largo" data-a="girar">Girar</button>' : `<button class="bt cinza grande largo" disabled>Você já girou hoje</button><p style="margin-top:8px">Próximo giro em <b>${falta()}</b></p>`;

  SO.TELAS.roletaPremio = r => {
    const s = SO.skinDe(r.id);
    SO.painel(r.novo ? 'Você ganhou!' : 'Camisa repetida!', `<div class="dupla"><div><div class="previa" style="position:static"></div></div><div><p style="margin-bottom:12px">${r.novo ? `A camisa <b>${nm(r.id)}</b> é sua para sempre. Ela fica guardada em Personalizar.` : `Você já tinha a camisa <b>${nm(r.id)}</b>, então ganhou <b>${SO.gemasTxt(r.q)}</b>.`}</p>${r.novo ? '<button class="bt laranja grande largo" data-a="vestirRoleta">Vestir agora</button><button class="bt branco largo" style="margin-top:8px" data-a="fechar">Deixar para depois</button>' : '<button class="bt laranja grande largo" data-a="fechar">Oba!</button>'}<p class="dica" style="margin-top:12px">${R.pode() ? 'Você já tem outro giro grátis!' : 'Volte amanhã para girar de novo.'}</p></div></div>`);
    SO.previa(() => ({ skin: s, pose: r.novo ? 'hype' : 'parado', longe: r.novo }));
  };
  const mostrar = () => { const r = S().roleta; r.visto = true; SO.gravar(); SO.som('moeda'); SO.lobby(); SO.abrir('roletaPremio', r); };

  function tiques() { // um clique a cada fatia que passa pela seta
    const e = $('.gira'); if (!girando || !e) return; const m = new DOMMatrix(getComputedStyle(e).transform), a = (360 - Math.atan2(m.b, m.a) * 180 / Math.PI) % 360, i = F.findIndex(x => a >= x.ini && a < x.fim);
    if (i !== tiques.i) { tiques.i = i; SO.som('tique'); } requestAnimationFrame(tiques);
  }
  SO.ACOES.roleta = () => SO.abrir('roleta');
  SO.ACOES.girar = () => {
    if (girando) return; if (!R.pode()) return SO.encher(); const s = S();
    const x = R.sortear(), id = x[0], novo = !s.skins.includes(id);
    if (novo) s.skins.push(id); else s.gemas += C.repetida;
    s.roleta = { dia: hoje(), id, novo, q: novo ? 0 : C.repetida, visto: false }; SO.gravar(); // guarda antes de rodar
    girando = true; SO.encher();
    const seg = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : C.segundos, alvo = 360 - (x.ini + (x.fim - x.ini) * (.15 + Math.random() * .7));
    angulo += (seg > 1 ? C.voltas : 1) * 360 + ((alvo - angulo) % 360 + 360) % 360;
    const e = $('.gira'); e.style.transition = `transform ${seg}s cubic-bezier(.12,.72,.1,1)`; e.getBoundingClientRect(); e.style.transform = `rotate(${angulo}deg)`; tiques();
    setTimeout(() => { girando = false; angulo %= 360; if ($('.gira') && SO.estado === 'lobby') mostrar(); }, seg * 1000 + 700);
  };
  SO.ACOES.vestirRoleta = () => { S().eq.skin = S().roleta.id; SO.gravar(); SO.vestirLobby(); SO.fecharPainel(); };

  let antes = null;
  setInterval(() => { // prêmio que ficou sem aparecer e aviso de giro novo no botão do menu
    if (SO.estado !== 'lobby' || SO.testando || document.hidden) return; const r = S().roleta;
    if (r && !r.visto && !girando && $('#painel').hidden && !$('#carregando')) return mostrar();
    const p = R.pode(); if (p !== antes) { antes = p; SO.lobby(); }
  }, 1000);
})();

/* PATENTE: a cara do Mr. Otto na cor de cada patente. As cores ficam em SO.PATENTES (dados.js): [nome, pontos, cor de cima, cor de baixo].
   Use SO.selo(pontos) para o selo com nome e SO.seloCara(pontos) só para a carinha; os dois devolvem HTML. */
(function () {
  const caras = {};
  SO.patente = po => SO.PATENTES.filter(p => (po || 0) >= p[1]).pop();
  SO.nivelPatente = po => SO.PATENTES.indexOf(SO.patente(po));
  /* pontos de um jogador do computador: quem está na Classificação Global usa os pontos de lá; os outros têm sempre os mesmos */
  SO.poBot = nome => { const r = SO.ranking && SO.ranking.bots().find(b => b.n === nome); if (r) return r.po; const i = SO.NOMES_BOTS.indexOf(nome); return i < 0 ? 0 : Math.round(9400 * Math.pow(.93, i) + (i * 37) % 60); };
  function desenhar(p) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), luz = h => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .6 + parseInt(h.slice(5, 7), 16) * .1, escura = luz(p[2]) < 70; c.width = c.height = 96;
    const corpo = () => { g.beginPath(); g.moveTo(16, 96); g.lineTo(16, 42); g.arc(48, 40, 32, Math.PI, 0); g.lineTo(80, 96); g.closePath(); };
    const q = g.createLinearGradient(0, 8, 0, 96); q.addColorStop(0, p[2]); q.addColorStop(.58, p[2]); q.addColorStop(.78, p[3]); q.addColorStop(1, p[3]);
    g.beginPath(); g.roundRect(3, 66, 20, 40, 10); g.roundRect(73, 66, 20, 40, 10); g.fillStyle = p[2]; g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.fill();
    corpo(); g.stroke(); g.fillStyle = q; g.fill();
    g.save(); corpo(); g.clip(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(34, 20, 13, 7, -.5, 0, 7); g.fill(); g.restore();
    for (const x of [35, 61]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 40, 10.5, 13, 0, 0, 7); g.fill(); g.fillStyle = '#14161c'; g.beginPath(); g.ellipse(x + (x < 48 ? 1.5 : -1.5), 41, 6, 8, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3, 37, 2.4, 0, 7); g.fill(); }
    g.strokeStyle = escura ? '#fff' : '#3a1712'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.arc(48, 55, 9, .25, Math.PI - .25); g.stroke(); return c;
  }
  const cara = SO.caraPatente = po => { const p = SO.patente(po); return caras[p[0]] || (caras[p[0]] = desenhar(p)); }; // tela pronta, para desenhar em cima do jogador
  SO.seloCara = po => { const c = cara(po); return `<img class="cara" src="${c.url || (c.url = c.toDataURL())}" alt="${SO.patente(po)[0]}">`; };
  SO.selo = (po, extra = '') => `<span class="selo">${SO.seloCara(po).replace(/alt="[^"]*"/, 'alt=""')}${SO.patente(po)[0]}${extra ? `<small>${extra}</small>` : ''}</span>`;
})();

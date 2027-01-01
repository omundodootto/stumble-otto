/* ATUALIZAR: na página da internet, troca sozinho para a versão nova e mostra o botão de mandar o link.
   Só funciona na versão montada por publicar/montar.js, que grava window.SO_VERSAO. Dentro do Claude não faz nada. */
(function () {
  const minha = window.SO_VERSAO; if (!minha) return;
  const url = new URL(location.href), pedida = url.searchParams.get('v');
  if (pedida) { url.searchParams.delete('v'); history.replaceState(null, '', url); } // deixa o endereço limpo para compartilhar
  let nova = null, tentou = pedida, ultima = 0;
  async function conferir() {
    if (document.hidden || Date.now() - ultima < 15000) return; ultima = Date.now();
    try {
      const r = await fetch('versao.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      const v = (await r.json()).v; if (!v || v === minha) { nova = null; return; }
      if (v === tentou) { tentou = null; return; } // acabou de recarregar e o servidor ainda manda a antiga: espera a próxima conferida
      nova = v; trocar();
    } catch (e) { } // sem internet: continua jogando
  }
  function trocar() { // nunca no meio de uma partida nem com um menu aberto
    if (!nova || SO.rede.sala || SO.estado !== 'lobby' || !document.querySelector('#painel').hidden) return;
    const v = nova; nova = null; SO.aviso('Atualizando o jogo…', 'bom');
    setTimeout(() => {
      if (SO.rede.sala || SO.estado !== 'lobby' || !document.querySelector('#painel').hidden) { nova = v; return; }
      const u = new URL(location.href); u.searchParams.set('v', v); location.replace(u);
    }, 900);
  }
  let antes = SO.estado;
  setInterval(() => { if (antes !== 'lobby' && SO.estado === 'lobby') conferir(); antes = SO.estado; trocar(); }, 2000); // ao sair de uma partida confere na hora
  setInterval(conferir, 60000); conferir();
  document.addEventListener('visibilitychange', conferir); addEventListener('pageshow', conferir);

  SO.ACOES.mandarJogo = () => SO.compartilhar('Joga Stumble Otto comigo!', location.origin + location.pathname);
  SO.compartilhar = async (text, link) => {
    try { if (navigator.share) return await navigator.share({ title: 'Stumble Otto', text, url: link }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(link); SO.aviso('Link copiado. Agora é só colar na conversa.', 'bom'); } catch (e) { SO.aviso(link); }
  };
})();

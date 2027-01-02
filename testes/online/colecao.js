/* Coleção Novos times: trancada, abre ao completar a Loja, compra, Clássico e como outro jogador vê a camisa. Fotos c1.png a c6.png na pasta atual.
   ANTIGO=http://... (opcional): endereço de uma versão antiga do jogo, para conferir o que ela mostra. */
const {chromium,devices}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),erros=[];
 const abre=async(salvo,tela='iPhone 13 landscape',url='http://localhost:9000/')=>{const c=await br.newContext({...devices[tela],defaultBrowserType:undefined});await c.addInitScript(s=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];if(!localStorage.getItem('stumbleOtto.v1'))localStorage.setItem('stumbleOtto.v1',JSON.stringify(s))},{boasVindas:'criciuma',gemas:500,ts:5,...salvo});const p=await(await comTime(c)).newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>erros.push(e.message));await p.goto(url);await p.waitForFunction(()=>!document.querySelector('#carregando'));return p};
 const fotos=p=>p.evaluate(async()=>{const r=document.querySelector('#painel .rolar'),y=r.scrollTop,t0=Date.now();while(Date.now()-t0<60000){const e=document.querySelector('#painel img[data-m]');if(!e)break;e.parentElement.scrollIntoView();await new Promise(requestAnimationFrame)}r.scrollTop=y;if(document.querySelector('#painel img[data-m]'))throw Error('fotos não terminaram')}); // só são feitas perto da tela: rola a lista toda
 const so=process.argv[2]; // sem número: tudo; 1 = Loja, 2 = online
 if(so!=='2'){
 const A=await abre({nome:'Novo',skins:['criciuma']}),info=await A.evaluate(()=>({loja:SO.SKINS.filter(s=>s.r!=='inicial').map(s=>s.id),novas:SO.NOVAS.map(s=>s.id),ids:SO.CAMISAS.map(s=>s.id),nomes:SO.CAMISAS.map(s=>s.nome),r:SO.NOVAS.every(s=>SO.PRECOS[s.r]&&[...s.c,s.g,s.s,s.m].every(c=>/^#[0-9a-f]{6}$/.test(c)))}));
 ok(info.novas.length===150&&info.r,'150 camisas novas com cor e raridade certas');ok(new Set(info.ids).size===info.ids.length&&new Set(info.nomes).size===info.nomes.length,'nenhum id ou nome repetido');
 const vista=async p=>{await p.tap('[data-a=loja]');await p.tap('[data-a=abaLoja][data-v=novas]')};
 await vista(A);ok(/Você tem 1 de 39\. Faltam 38 camisas/.test(await A.textContent('.trancada')),'trancada mostra quanto falta');ok(!(await A.$('.presa [data-a=comprar]')),'trancada não vende');await fotos(A);await A.screenshot({path:'c1.png'});
 await A.evaluate(()=>SO.ACOES.comprar({t:'skins',v:'avai'}));ok(!(await A.evaluate(()=>SO.S().skins.includes('avai'))),'compra forçada é recusada');
 const falta1=info.loja.filter(x=>x!=='ceara');
 const B=await abre({nome:'Quase',skins:falta1},'iPhone 13');await vista(B);ok(/Falta 1 camisa\./.test(await B.textContent('.trancada')),'singular certo');await fotos(B);await B.screenshot({path:'c2.png'});
 await B.evaluate(()=>{SO.fecharPainel();SO.ACOES.mapas({v:'x'})});await B.evaluate(()=>{SO.fecharPainel();SO.ACOES.loja();SO.ACOES.abaLoja({v:'skins'})});await B.tap('[data-v=ceara][data-a=comprar]');await B.waitForSelector('[data-a=verNovas]');await B.waitForTimeout(600);await B.screenshot({path:'c3.png'});ok(1,'comprar a última abre a coleção');
 await B.tap('[data-a=verNovas]');ok(!(await B.$('.trancada')),'destrancada');await fotos(B);const g=await B.evaluate(()=>SO.S().gemas);await B.tap('[data-v=caboverde][data-a=comprar]');ok(await B.evaluate(g=>SO.S().gemas===g-60&&SO.S().eq.skin==='caboverde'&&SO.S().colecao===2,g),'Cabo Verde custa 60 e veste');
 await B.reload();await B.waitForFunction(()=>!document.querySelector('#carregando'));await B.waitForTimeout(4000);ok(!(await B.$('[data-a=verNovas]'))&&await B.evaluate(()=>SO.skinDe(SO.S().eq.skin).id==='caboverde'),'guardado, e a festa não repete');
 await B.evaluate(()=>{SO.S().skins=['caboverde'];SO.ACOES.verNovas()});ok(!(await B.$('.trancada')),'depois de aberta continua aberta');
 const C=await abre({nome:'Ganhou',skins:info.loja});await C.waitForSelector('[data-a=verNovas]');ok(1,'quem já tinha todas é avisado ao abrir o jogo');await C.tap('[data-a=verNovas]');await fotos(C);
 for(let i=0;i<3;i++){await C.evaluate(i=>document.querySelectorAll('#painel h3')[i].scrollIntoView(),i);await C.screenshot({path:`c${4+i}.png`})}
 // folha com todas, para conferir as cores
 const M=await br.newPage({viewport:{width:1320,height:2580}});await M.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(10,132px);font:12px sans-serif;text-align:center;background:#9ab">'+(await C.$$eval('#painel .item',l=>l.map(x=>`<div><img width=125 src="${x.querySelector('img').src}"><br>${x.querySelector('b').textContent}</div>`))).join(''));await M.screenshot({path:'folha.png'});
 const fila=p=>p.evaluate(()=>{SO.fecharPainel();SO.ACOES.mapa({v:'block'});return document.querySelectorAll('#painel .fila')[0].children.length});ok(await fila(A)===40&&await fila(C)===190,'Clássico: 40 camisas, e 190 para quem abriu a coleção');
 for(const p of [A,B,C,M])await p.context().close();
 }
 if(so!=='1'){
 // online: dono com a coleção, convidado sem
 const sala=async(nome,skin,url)=>{const D=await abre({nome,skins:[skin],colecao:2,eq:{skin,emote:null,anim:'acenar'}});await D.waitForFunction(()=>SO.rede.conectada());await D.evaluate(()=>SO.ACOES.criarSala());const u=await D.evaluate(()=>SO.rede.sala.cod);
  const E=await abre({nome:'Visita'},undefined,(url||'http://localhost:9000/')+'?sala='+u);await D.waitForFunction(()=>SO.rede.sala.jog.length===2);await D.waitForTimeout(1500);await D.evaluate(()=>SO.rede.comecar());await E.waitForFunction(()=>SO.P&&SO.P.mundo);return E.evaluate(()=>{const k=SO.P.mundo.jog[0].skinD;return{id:k.id,d:k.d,c:k.c,s:k.s}}).finally(()=>Promise.all([D,E].map(p=>p.context().close())))};
 let v=await sala('Cro','croacia');ok(v.id==='croacia'&&v.d==='xadrez','o outro jogador vê a Croácia certa');
 if(process.env.ANTIGO){v=await sala('Nor','noruega',process.env.ANTIGO);ok(v.id==='outro'&&v.c[1]==='#1a2250','jogo antigo vê as cores da Noruega: '+JSON.stringify(v));}
 }
 ok(!erros.length,'sem erros '+erros);await br.close();
})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

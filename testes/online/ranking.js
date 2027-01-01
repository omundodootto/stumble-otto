const {chromium}=require('playwright');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};const DIA=864e5;
(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let site=0;const erros=[];
 const abre=async(nome,des=0,salvo)=>{const c=await br.newContext({viewport:{width:640,height:340},hasTouch:true,isMobile:true});
  await c.route('**/versao.json*',async r=>{const a=new Date(Date.now()+site).toUTCString();r.fulfill({json:{v:await p.evaluate(()=>window.SO_VERSAO)},headers:{date:a}})});
  await c.addInitScript(([des,salvo])=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];if(des){const d=Date.now;Date.now=()=>d()+des}if(salvo&&!localStorage.getItem('stumbleOtto.v1'))localStorage.setItem('stumbleOtto.v1',JSON.stringify(salvo))},[des,salvo]);
  const p=await c.newPage();p.on('pageerror',e=>erros.push(nome+': '+e.message));await p.goto('http://localhost:9000/');if(!salvo){await p.fill('#meuNome',nome);await p.tap('[data-a=salvarNome]')}await p.waitForFunction(()=>SO.ranking.t&&SO.rede.conectada());return p};
 const ganhar=(p,po,j)=>p.evaluate(([po,j])=>{SO.S().po=po;SO.S().part=j;SO.gravar();SO.ranking.mandar()},[po,j]);const ve=(p,n)=>p.evaluate(n=>(SO.ranking.lista().find(r=>r.n===n&&!r.bot)||{}).po,n);
 const V=await abre('Vi',9*DIA);ok(await V.evaluate(()=>SO.S().temp)===await V.evaluate(()=>SO.temporada.numero()),'relógio do Vi 9 dias adiantado não atrapalha');const n0=await V.evaluate(()=>SO.temporada.numero());
 await ganhar(V,350,5);await V.waitForTimeout(500);await V.context().close();
 const J=await abre('Cadotto',0,{nome:'Cadotto',po:n0===1?170:0,gemas:77,trofeus:3,skins:['gremio'],ts:1});ok(await J.evaluate(()=>SO.S().po)===(n0===1?170:0),'progresso antigo mantido na primeira temporada');
 await J.waitForFunction(()=>SO.ranking.l.size>0,null,{timeout:8000});ok(await ve(J,'Vi')===350,'Julio vê o Vi, que está fora do jogo');
 await J.tap('.patente');await J.waitForSelector('#vivo .eu');await J.screenshot({path:'r1.png'});
 const B=await abre('Bia');await B.waitForFunction(()=>SO.ranking.l.size>1,null,{timeout:8000});ok(await ve(B,'Cadotto')===(n0===1?170:0)&&await ve(B,'Vi')===350,'outra pessoa vê os dois');
 await ganhar(J,270,4);await B.waitForFunction(()=>SO.ranking.lista().some(r=>r.n==='Cadotto'&&r.po===270));ok(1,'pontos novos chegam na hora');
 await B.evaluate(()=>{const o={de:'zzzzzzzzzzzz',n:'Hacker',po:39999,j:1,h:Date.now()};SO.rede.falar(`r/${SO.ranking.t}/zzzzzzzzzzzz`,o,true);SO.rede.falar(`r/${SO.ranking.t}/yyyyyyyyyyyy`,{...o,de:'yyyyyyyyyyyy',po:-5},true);SO.rede.falar(`r/${SO.ranking.t}/xxxxxxxxxxxx`,{...o,de:'xxxxxxxxxxxx',po:100,h:Date.now()+9e9},true)});await J.waitForTimeout(700);ok(await ve(J,'Hacker')===undefined,'pontos impossíveis são ignorados');
 // servidor perde o bilhete do Vi: outro celular devolve
 const vi=await J.evaluate(()=>[...SO.ranking.l.values()].find(r=>r.n==='Vi').de);await J.evaluate(id=>SO.rede.falar(`r/${SO.ranking.t}/${id}`,null,true),vi);await J.reload();await J.waitForFunction(()=>SO.ranking.t&&SO.rede.conectada());ok(await ve(J,'Vi')===350,'cópia guardada no celular');await J.waitForTimeout(9500);
 const D=await abre('Duda');await D.waitForTimeout(1500);ok(await ve(D,'Vi')===350,'bilhete perdido foi devolvido ao servidor');
 const ig=p=>p.evaluate(()=>JSON.stringify(SO.ranking.lista().filter(r=>r.bot)));ok(await ig(J)===await ig(D),'computador com os mesmos pontos em todos');
 // trilha de prêmios
 ok(await D.evaluate(()=>SO.ranking.lista().length)>=101,'lista tem 100 posições');
 const antes=await J.evaluate(()=>SO.S().estrelas);await J.evaluate(()=>{const f=document.querySelector('[data-a=fechar]');f&&f.click();SO.ACOES.ranqueado()});ok(await J.locator('[data-a=pegarPremio]').count()===2,'270 PO libera 2 prêmios');await J.waitForTimeout(400);await J.screenshot({path:'t1.png'});
 await J.evaluate(()=>{document.querySelector('.premio').scrollIntoView()});await J.screenshot({path:'t2.png'});await J.tap('[data-a=pegarPremio][data-v="100"]');ok(await J.evaluate(()=>SO.S().estrelas)===antes+20&&await J.locator('[data-a=pegarPremio]').count()===1,'coleta 20 estrelas uma vez só');
 // virada: uma com a página aberta, outra que volta 3 temporadas depois
 site=3*7*DIA;await J.reload();await J.waitForSelector('[data-a=novaTemporada]');const s=await J.evaluate(()=>SO.S());await J.screenshot({path:'r2.png'});ok(s.po===0&&s.temp===n0+3&&s.gemas===77&&s.trofeus===3&&s.skins[0]==='gremio'&&s.tempFim.po===270&&s.estrelas===antes+20&&s.anims.includes('salute')&&!s.premios.length,'voltou depois de 3 temporadas: zera só os PO e entrega o prêmio esquecido');
 await J.tap('.folha .laranja[data-a=novaTemporada]');await J.waitForTimeout(3500);ok(await J.isHidden('#painel'),'aviso some e não volta');ok(await ve(J,'Vi')===undefined&&await J.evaluate(()=>SO.ranking.l.size)===0,'ranking novo começa limpo');
 await ganhar(D,100,1);await D.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'))});await D.waitForFunction(n=>SO.S().temp===n&&SO.S().po===0,n0+3,{timeout:8000});ok(1,'quem estava com o jogo aberto também vira');
 await J.waitForFunction(()=>SO.ranking.lista().some(r=>r.n==='Duda'));ok(1,'os dois se veem na temporada nova');
 await J.evaluate(()=>{SO.ACOES.jogarRanq()});await J.waitForFunction(()=>document.querySelector('.fim')||SO.estado==='vitoria',null,{timeout:90000});const po=await J.evaluate(()=>SO.S().po);await D.waitForFunction(po=>SO.ranking.lista().some(r=>r.n==='Cadotto'&&r.po===po),po,{timeout:5000});ok(po>0,'partida ranqueada de verdade aparece para o outro: '+po);
 const lenda=await D.evaluate(()=>{const s=SO.S();s.po=7500;s.part=80;const e=s.estrelas;SO.trilha.pendentes().forEach(SO.trilha.dar);return[s.estrelas-e,s.skins.join(),s.anims.join()]});ok(lenda[0]===495&&lenda[1].includes('realmadrid')&&lenda[1].includes('atleticogo')&&new Set(lenda[1].split(',')).size===7&&lenda[2]==='salute,dab,hype,default','todos os prêmios até Lenda Otto: '+lenda.join(' | '));await D.evaluate(()=>{SO.fecharPainel();SO.ACOES.ranqueado()});await D.waitForTimeout(600);await D.evaluate(()=>document.querySelectorAll('.degrau')[2].scrollIntoView());await D.setViewportSize({width:390,height:760});await D.waitForTimeout(500);await D.screenshot({path:'t3.png'});
 console.log(erros);ok(!erros.length,'sem erros');await br.close();
})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

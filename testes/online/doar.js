const {chromium}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};const DIA=864e5,PARTE=process.argv[2]||'12345';
(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const erros=[];let site=0;
 let codigos=[];const ctx=async()=>{const c=await br.newContext({viewport:{width:640,height:340},hasTouch:true,isMobile:true});await c.route('**/js/dados.js*',async r=>{const q=await r.fetch();r.fulfill({response:q,body:await q.text()+`;SO.CODIGOS=${JSON.stringify(codigos)};`})});await c.route('**/versao.json*',async r=>{const v=(await(await r.fetch()).json()).v;r.fulfill({json:{v},headers:{date:new Date(Date.now()+site).toUTCString()}})});await c.addInitScript(()=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/']});return c};
 const pag=async(c,nome)=>{const p=await(await comTime(c)).newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>erros.push(e.message));await p.goto('http://localhost:9000/');if(nome){await p.fill('#meuNome',nome);await p.tap('[data-a=salvarNome]');await p.evaluate(()=>document.querySelector('[data-a=vestirPresente]')&&SO.fecharPainel())}await p.waitForFunction(()=>SO.rede.conectada()&&SO.temporada.certo());return p};
 const gm=p=>p.evaluate(()=>SO.S().gemas),doa=(p,id,q)=>p.evaluate(([id,q])=>SO.doar.enviar(id,'Vi',q),[id,q]);
 const cJ=await ctx(),cV=await ctx();let J=await pag(cJ,'Cadotto'),V=await pag(cV,'Vi');await J.evaluate(()=>{SO.S().gemas=100;SO.gravar();SO.lobby()});await V.screenshot({path:'d0.png'});
 if(PARTE.includes('1')){const r=await J.evaluate(async()=>{SO.ACOES.perfil();const b=!!document.querySelector('[data-a=codigo]');SO.fecharPainel();return[b,(await SO.doar.codigo('QUALQUER')).erro,SO.S().gemas]});ok(!r[0]&&r[1]&&r[2]===100,'sem códigos: botão some e nada é dado')}
 const idV=await V.evaluate(()=>SO.rede.id),idJ=await J.evaluate(()=>SO.rede.id);
 await J.evaluate(id=>{SO.S().amigosR.push({id,n:'Vi'});SO.gravar()},idV);
 if(PARTE.includes('1')){ // pela tela, com os dois dentro
 await J.screenshot({path:'d1.png'});await J.tap('[data-a=doar]');await J.tap(`[data-a=doarPara][data-v="${idV}"]`);ok(await J.inputValue('#dNome')==='Vi','tocar na lista escreve o nome');ok(await J.isDisabled('[data-a=confirmarDoar]'),'sem valor não confirma');
 for(const v of ['0','-5','1.5','101','abc']){await J.fill('#qGemas',v);ok(await J.isDisabled('[data-a=confirmarDoar]'),'valor recusado: '+v)}
 await J.fill('#qGemas','30');await J.screenshot({path:'d2.png'});await J.tap('[data-a=confirmarDoar]');ok(await gm(J)===70,'quem doou perdeu na hora');
 await V.waitForSelector('text=Você ganhou gemas!');await V.screenshot({path:'d3.png'});ok(await gm(V)===40&&await V.isVisible('text=Cadotto'),'quem recebeu ganhou e viu de quem');
 await J.waitForFunction(()=>SO.S().doacoes[0].e==='ok');await J.screenshot({path:'d4.png'});ok(1,'aparece como entregue');await V.evaluate(()=>SO.fecharPainel());
 ok(!!await doa(J,idV,71)&&!!await doa(J,idV,-3)&&!!await doa(J,idV,1.5)&&!!await doa(J,idJ,1)&&await gm(J)===70,'não doa mais do que tem, negativo, quebrado nem para si');
 // mesma doação repetida muitas vezes e depois de recarregar
 const d=await J.evaluate(()=>SO.S().doacoes[0]);const rep=()=>J.evaluate(([d,idV])=>{for(let i=0;i<5;i++)SO.rede.falar(`u/${idV}/${SO.rede.id}g${d.d}`,{t:'gemas',d:d.d,q:d.q,f:d.f},true)},[d,idV]);await rep();await V.waitForTimeout(700);await V.reload();await V.waitForFunction(()=>SO.rede.conectada()&&SO.temporada.certo());await rep();await V.waitForTimeout(3500);ok(await gm(V)===40,'recado repetido não conta duas vezes');
 await J.evaluate(()=>{SO.fecharPainel()});}
 let j0=await gm(J),v0=await gm(V);
 if(PARTE.includes('2')){ // Vi fora do jogo, quem doou também sai; duas doações somam
 await V.close();await doa(J,idV,5);await doa(J,idV,7);await J.waitForTimeout(500);ok(await gm(J)===j0-12&&await J.evaluate(()=>SO.S().doacoes.filter(x=>x.e==='indo').length)===2,'duas doações esperando');await J.evaluate(()=>SO.ACOES.doar());await J.setViewportSize({width:390,height:760});await J.screenshot({path:'d5.png'});await J.close();
 V=await pag(cV);await V.waitForSelector('text=12 gemas');ok(await gm(V)===v0+12,'recebeu ao abrir, com quem doou fora do jogo');
 J=await pag(cJ);await J.waitForFunction(()=>SO.S().doacoes.every(x=>x.e==='ok'));ok(await gm(J)===j0-12,'quem doou fica sabendo depois');
 // servidor perde o recado
 await V.close();await doa(J,idV,8);await J.waitForTimeout(300);await J.evaluate(id=>{const d=SO.S().doacoes[0].d;SO.rede.falar(`u/${id}/${SO.rede.id}g${d}`,null,true)},idV);V=await pag(cV);ok(await gm(V)===v0+12,'recado sumiu do servidor');await J.reload();await V.waitForFunction(n=>SO.S().gemas===n,v0+20);ok(1,'quem doou manda de novo e chega');
 // prazo
 await J.waitForFunction(()=>SO.S().doacoes.every(x=>x.e==='ok'));await V.close();await doa(J,idV,20);await J.waitForTimeout(300);ok(await gm(J)===j0-40,'20 esperando');await J.close();
 site=7.5*DIA;V=await pag(cV);await V.waitForTimeout(3500);ok(await gm(V)===v0+20,'depois do prazo não pega mais');await V.close();
 J=await pag(cJ);await J.evaluate(()=>{SO.DOAR.calma=3000});await J.waitForTimeout(7000);ok(await gm(J)===j0-40,'ainda no dia de folga');await J.close();
 site=8.1*DIA;J=await pag(cJ);await J.evaluate(()=>{SO.DOAR.calma=3000});await J.waitForFunction(n=>SO.S().gemas===n,j0-20);await J.waitForTimeout(3500);ok(await gm(J)===j0-20,'gemas voltaram uma vez só');
 V=await pag(cV);await V.waitForTimeout(3500);ok(await gm(J)+await gm(V)===110,'total de gemas no mundo não muda');}
 if(PARTE.includes('3')){ v0=await gm(V); // durante uma partida e bloqueado
 await V.evaluate(()=>{SO.fecharPainel();SO.ACOES.jogarRanq()});await doa(J,idV,1);await V.waitForFunction(n=>SO.S().gemas===n,v0+1);ok(await V.isHidden('#painel'),'no meio da partida não abre aviso');await V.evaluate(()=>SO.ACOES.sairPartida());await V.waitForSelector('text=1 gema',{timeout:8000});ok(1,'avisa ao voltar para o menu');
 await V.evaluate(id=>{SO.S().bloqR.push({id,n:'x'});SO.gravar()},idJ);await doa(J,idV,2);await V.waitForTimeout(1500);ok(await gm(V)===v0+1,'bloqueado não consegue doar');}
 if(PARTE.includes('4')){ // só pelo nome, sem ser amigo
  const nova=async n=>{const p=await pag(await ctx(),n);const id=await p.evaluate(()=>SO.rede.id);await p.waitForTimeout(400);await p.context().close();return id},tenta=async(n,q='1')=>{await J.fill('#dNome',n);await J.fill('#qGemas',q);const g=await gm(J);await J.tap('[data-a=confirmarDoar]');await J.waitForTimeout(150);return[g-await gm(J),await J.textContent('#avisos')]};
  const cZ=await ctx();let Z=await pag(cZ,'Zé Ação');await Z.close();const a1=await nova('Xará'),a2=await nova('xara');await J.evaluate(()=>{SO.S().gemas=50;SO.gravar();SO.ACOES.doar()});await J.waitForFunction(()=>SO.doar.pronta()&&SO.doar.gente().length>=3);
  let r=await tenta('Ninguem Mesmo');ok(r[0]===0&&/Não achei/.test(r[1]),'nome errado: '+r);r=await tenta('');ok(r[0]===0,'sem nome: '+r);r=await tenta('cadotto');ok(r[0]===0,'próprio nome: '+r);r=await tenta(await J.evaluate(()=>SO.ranking.lista().find(r=>r.bot).n.slice(0,14)));ok(r[0]===0&&/computador/.test(r[1]),'computador: '+r);
  r=await tenta('XARA');ok(r[0]===0&&/mais de uma/.test(r[1]),'nomes iguais: '+r);await J.screenshot({path:'n1.png'});await J.tap(`[data-a=doarPara][data-v="${a2}"]`);await J.tap('[data-a=confirmarDoar]');ok(await J.evaluate(()=>SO.S().doacoes[0].para)===a2,'foi para a pessoa tocada');
  r=await tenta('ze  acao','9');ok(r[0]===9,'sem acento, fora do jogo e sem ser amigo: '+r);Z=await pag(cZ);await Z.waitForSelector('text=9 gemas');ok(await gm(Z)===19,'recebeu ao abrir');
  await J.waitForFunction(()=>(localStorage.getItem('stumbleOtto.gente')||'').includes('Xará'),null,{timeout:35000});await J.evaluate(()=>SO.ranking.l.clear());ok(await J.evaluate(id=>SO.doar.gente().some(p=>p.id===id),a1),'temporada nova: ainda acha quem já viu');await J.setViewportSize({width:390,height:760});await J.evaluate(()=>SO.ACOES.doar());await J.waitForTimeout(300);await J.screenshot({path:'n2.png'})}
 if(PARTE.includes('5')){ // código de presente e envio automático cancelado
  const h=require('crypto').createHash('sha256').update('stumble-otto:TESTE5').digest('hex');codigos=[{h,q:500}];const cA=await ctx();let A=await pag(cA,'Am5');const g0=await gm(A),usa=async c=>{await A.evaluate(()=>SO.ACOES.codigo());await A.fill('#cPresente',c);await A.tap('[data-a=usarCodigo]');await A.waitForTimeout(250);return A.textContent('#avisos')};
  let r=await usa('ERRADO');ok(await gm(A)===g0&&/não existe/.test(r),'código errado: '+r);await A.screenshot({path:'c1.png'});r=await usa(' teste5 ');ok(await gm(A)===g0+500,'código certo: '+r);r=await usa('TESTE5');ok(await gm(A)===g0+500&&/já usou/.test(r),'segunda vez: '+r);
  const r2=await A.evaluate(async()=>{SO.S().codigos=[];const g=SO.S().gemas;await Promise.all([SO.doar.codigo('TESTE5'),SO.doar.codigo('TESTE5')]);return SO.S().gemas-g});ok(r2===500,'dois toques juntos valem um');
  await A.reload();await A.waitForFunction(()=>SO.rede.conectada()&&SO.temporada.certo());r=await usa('TESTE5');ok(await gm(A)===g0+1000&&/já usou/.test(r),'recarregar não libera de novo');await A.evaluate(()=>SO.ACOES.perfil());await A.waitForTimeout(3300);await A.screenshot({path:'c2.png'});
  const P=await pag(await ctx(),'Dono5'),idA=await A.evaluate(()=>SO.rede.id);await P.evaluate(id=>{const f=Date.now()+5*864e5;SO.S().doacoes=[{d:'presentevi01',para:id,n:'Am5',q:500,f,e:'indo',gratis:1}];SO.gravar();SO.rede.falar(`u/${id}/${SO.rede.id}gpresentevi01`,{t:'gemas',d:'presentevi01',q:500,f},true)},idA);await A.waitForTimeout(1000);await P.reload();await P.waitForFunction(()=>SO.rede.conectada()&&!SO.S().doacoes.length);ok(await gm(A)===g0+1000,'presente automático cancelado dos dois lados');
  const gP=await gm(P);await A.evaluate(()=>SO.ACOES.doar());await A.waitForFunction(()=>SO.doar.pronta());await A.fill('#dNome','dono5');await A.fill('#qGemas','500');await A.tap('[data-a=confirmarDoar]');await P.waitForFunction(n=>SO.S().gemas===n,gP+500);ok(await gm(A)===g0+500,'doa as 500 que ganhou')}
 console.log(erros);ok(!erros.length,'sem erros');await br.close();
})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

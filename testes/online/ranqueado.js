// Ranqueado com amigos: convite, mesmos bots, pontos de cada um uma vez só, saída no meio e conexão que cai
const {chromium}=require('playwright');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const abre=async(nome,po,url='http://localhost:9000/')=>{const c=await br.newContext({viewport:{width:640,height:340},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];const A=WebSocket.prototype.send;window.mudo=false;WebSocket.prototype.send=function(x){if(!window.mudo)A.call(this,x)}});const p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));await p.goto(url);await p.fill('#meuNome',nome);await p.evaluate(()=>SO.ACOES.salvarNome());await p.waitForFunction(()=>SO.temporada.certo());await p.evaluate(po=>{SO.temporada.conferir();SO.S().po=po;SO.gravar();SO.rede.presenca();SO.fecharPainel()},po);return p};
 const [J,V,B]=await Promise.all([abre('Cadotto',0),abre('Vi',2000),abre('Bia',100)]),T=[J,V,B];
 await J.tap('[data-a=ranqueado]');await J.tap('[data-a=salaRanq]');await J.waitForSelector('#vivo [data-a=chamar][data-n=Vi]',{timeout:9000});
 for(const[n,p]of[['Vi',V],['Bia',B]]){await J.evaluate(n=>document.querySelector(`#vivo [data-a=chamar][data-n=${n}]`).click(),n);await p.waitForSelector('#convite:not([hidden])',{timeout:5000});ok(/Ranqueado/.test(await p.textContent('#convite')),'convite diz que é Ranqueado: '+n);await p.evaluate(()=>SO.ACOES.conviteSim())}
 await J.waitForFunction(()=>SO.rede.sala.jog.length==3);await V.waitForFunction(()=>SO.rede.sala.rq&&SO.rede.sala.jog.length==3);await J.screenshot({path:'q1.png'});await V.screenshot({path:'q2.png'});
 const comeca=async(l)=>{await J.waitForFunction(n=>SO.rede.presentes().length==n&&SO.rede.presentes().every(p=>!p.j),l.length,{timeout:12000});await J.evaluate(()=>SO.rede.comecar());await Promise.all(l.map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>1.5,null,{timeout:25000})))};
 const po=p=>p.evaluate(()=>SO.S().po),fim=p=>p.waitForFunction(()=>SO.estado=='vitoria'||document.querySelector('.fim'),null,{timeout:90000});
 const cair=p=>p.evaluate(()=>{const q=SO.P.hum[0];q.y=-3,q.x=-4});
 // todos parados no ar: nada cai sozinho até o teste mandar
 const segura=p=>p.evaluate(()=>{const m=SO.P.mundo,ps=m.passo.bind(m);m.passo=d=>{for(const q of m.jog)if(!q.remoto&&q.vivo&&q.x>0){q.y=6;q.vy=0;if(q.x>0){q.x0=q.x0||q.x;q.z0=q.z0||q.z;q.x=q.x0;q.z=q.z0}q.stun=0}ps(d)};m.cfg.emoteBots=false});
 const sai=p=>p.evaluate(()=>SO.ACOES[SO.estado=='vitoria'?'sairVitoria':'sairPartida']());
 await comeca(T);const f=await Promise.all(T.map(p=>p.evaluate(()=>({m:SO.P.cfg.modo,j:SO.P.mundo.jog.map(q=>[q.nome,q.po,q.forca]),e:[...document.querySelectorAll('.emo')].map(e=>e.getAttribute('aria-label')),o:SO.P.mundo.cfg.emotes,a:[SO.P.cfg.mapa.id,SO.P.mundo.W,SO.P.mundo.L,SO.P.mundo.turbo].join()}))));ok(f.every(x=>x.a==f[0].a)&&/^block/.test(f[0].a),'mesmo mapa e arena para todos: '+f[0].a);
 ok(f.every(x=>x.m=='ranqueado'&&JSON.stringify(x.j)==JSON.stringify(f[0].j))&&f[0].j.length==4,'mesmos quatro jogadores em todos '+JSON.stringify(f[0].j));ok(f.every(x=>x.e.length==2&&x.o.join()=='soco,rasteira'),'dois botões: '+f[0].e);
 await J.screenshot({path:'q3.png'});await J.evaluate(()=>{const m=SO.P.mundo,f=m.emote.bind(m);m.emote=(p,id)=>{if(p===SO.P.hum[0])window.usei=id;return f(p,id)}});await J.tap('[data-u=rasteira]');ok(await J.evaluate(()=>window.usei)=='rasteira','botão da Rasteira funciona');
 await Promise.all(T.map(segura));await J.waitForTimeout(800);
 const a0=await Promise.all(T.map(po));await cair(B);await B.waitForSelector('.fim');await B.waitForTimeout(300);await cair(V);await V.waitForSelector('.fim');
 // quem caiu e toca em Sair logo também recebe; o bot cai por último
 await J.evaluate(()=>{const q=SO.P.mundo.jog[3];if(!q.remoto)q.y=-3,q.x=-4});await fim(J);await J.waitForTimeout(500);await J.screenshot({path:'q4.png'});
 const a1=await Promise.all(T.map(po)),g=a1.map((v,i)=>v-a0[i]);ok(g.join()=='100,20,1','pontos pelo lugar de cada um: '+g);const es=await Promise.all(T.map(p=>p.evaluate(()=>SO.S().estrelas)));ok(es.join()=='5,0,0','5 Estrelas só para quem venceu: '+es);
 for(const p of T){await sai(p);await p.evaluate(()=>{try{SO.ACOES.sairPartida()}catch(e){}})}ok((await Promise.all(T.map(po))).join()==a1.join(),'pontos só uma vez');
 // segunda partida: Bia sai viva, Vi cai e sai na hora, e a partida segue para o Cadotto
 await comeca(T);await Promise.all(T.map(segura));const b0=await Promise.all(T.map(po));await sai(B);await J.waitForFunction(()=>!SO.P.mundo.jog[2].vivo);ok(await po(B)==b0[2],'quem sai vivo não ganha PO');
 await cair(V);await V.waitForFunction(()=>SO.P.hum[0].tm);await sai(V);ok(await po(V)-b0[1]==20,'quem já caiu e sai na hora leva o seu lugar: +'+(await po(V)-b0[1]));
 await J.waitForTimeout(1500);ok(await J.evaluate(()=>SO.P&&!SO.P.acabou&&SO.P.mundo.vivos==2),'a partida continua para quem ficou');await J.evaluate(()=>{SO.P.mundo.jog[3].y=-3,SO.P.mundo.jog[3].x=-4});await fim(J);ok(await po(J)-b0[0]==100,'quem ficou ganha normalmente');await sai(J);
 // terceira: Vi fica sem internet; para ele não vale e os outros seguem
 await comeca(T);await Promise.all(T.map(segura));const c0=await Promise.all(T.map(po));await V.evaluate(()=>{window.mudo=true;for(const d of [...SO.rede.direto.values()])d.fechar()});
 await J.waitForFunction(()=>!SO.P.mundo.jog[1].vivo,null,{timeout:15000});ok(1,'sem internet: sai da partida dos outros');await V.evaluate(()=>{const P=SO.P,t=setInterval(()=>{if(SO.P!==P)return clearInterval(t);P.mundo.jog.forEach((q,k)=>{if(k!=1&&!q.remoto)q.y=-3,q.x=-4})},200)}); // o bot só é do Vi depois que os outros somem para ele
 await fim(V);await V.screenshot({path:'q5.png'});ok(await po(V)==c0[1]&&/sem prêmio/.test(await V.textContent('.fim')),'quem perdeu a internet não ganha o 1º lugar');
 await cair(B);await B.waitForSelector('.fim');await J.evaluate(()=>{SO.P.mundo.jog[3].y=-3,SO.P.mundo.jog[3].x=-4});await fim(J);const c1=await Promise.all([J,B].map(po));ok(c1[0]-c0[0]==100&&c1[1]-c0[2]==20,'os outros recebem normal: '+[c1[0]-c0[0],c1[1]-c0[2]]);
 ok(T.every(p=>!p.erros.length),'sem erros '+T.map(p=>p.erros));await br.close()})().catch(e=>{console.log('FALHOU',e.stack);process.exit(1)});

// Evento com amigos: convite, mesmos 10 bots, quatro habilidades e prêmio de cada um uma vez só
const {chromium}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const abre=async(nome,po,url='http://localhost:9000/')=>{const c=await br.newContext({viewport:{width:480,height:270},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];const A=WebSocket.prototype.send;window.mudo=false;WebSocket.prototype.send=function(x){if(!window.mudo)A.call(this,x)}});const p=await(await comTime(c)).newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));await p.goto(url);await p.fill('#meuNome',nome);await p.evaluate(()=>SO.ACOES.salvarNome());await p.waitForFunction(()=>SO.temporada.certo());await p.evaluate(po=>{SO.temporada.conferir();SO.S().po=po;SO.gravar();SO.rede.presenca();SO.fecharPainel()},po);return p};
 const [J,V,B]=await Promise.all([abre('Cadotto',0),abre('Vi',2000),abre('Bia',100)]),T=[J,V,B];
 await J.tap('[data-a=eventos]');await J.screenshot({path:'v0.png'});await J.evaluate(()=>SO.ACOES.salaEvento());await J.waitForSelector('#vivo [data-a=chamar][data-n=Vi]',{timeout:9000});
 for(const[n,p]of[['Vi',V],['Bia',B]]){await J.evaluate(n=>document.querySelector(`#vivo [data-a=chamar][data-n=${n}]`).click(),n);await p.waitForSelector('#convite:not([hidden])',{timeout:5000});ok(/Evento/.test(await p.textContent('#convite')),'convite diz que é Evento: '+n);await p.evaluate(()=>SO.ACOES.conviteSim())}
 await V.waitForFunction(()=>SO.rede.sala.rq===2&&SO.rede.sala.jog.length==3);await V.screenshot({path:'v1.png'});
 const comeca=async(l)=>{await J.waitForFunction(n=>SO.rede.presentes().length==n&&SO.rede.presentes().every(p=>!p.j),l.length,{timeout:12000});await J.evaluate(()=>SO.rede.comecar());await Promise.all(l.map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>1.5,null,{timeout:25000})))};
 const po=p=>p.evaluate(()=>SO.S().po),fim=p=>p.waitForFunction(()=>SO.estado=='vitoria'||document.querySelector('.fim'),null,{timeout:90000});
 const cair=p=>p.evaluate(()=>{const q=SO.P.hum[0];q.x=-1});
 // todos parados no ar: nada cai sozinho até o teste mandar
 const segura=p=>p.evaluate(()=>{const m=SO.P.mundo,ps=m.passo.bind(m);m.passo=d=>{for(const q of m.jog)if(!q.remoto&&q.vivo&&!q.solta){q.y=6;q.vy=0;if(q.x>0){q.x0=q.x0||q.x;q.z0=q.z0||q.z;q.x=q.x0;q.z=q.z0}q.stun=0}ps(d)};m.cfg.emoteBots=false});
 const sai=p=>p.evaluate(()=>SO.ACOES[SO.estado=='vitoria'?'sairVitoria':'sairPartida']());
 const tem=p=>p.evaluate(()=>[SO.S().estrelas,SO.S().coroas,SO.S().po].join());
 await comeca(T);const f=await Promise.all(T.map(p=>p.evaluate(()=>({m:SO.P.cfg.modo,l:SO.P.mundo.W,j:SO.P.mundo.jog.map(q=>[q.nome,q.po,q.forca]),e:[...document.querySelectorAll('.emo')].map(e=>e.dataset.u),o:SO.P.mundo.cfg.emotes}))));
 ok(f.every(x=>x.m=='evento'&&x.l==20&&JSON.stringify(x.j)==JSON.stringify(f[0].j))&&f[0].j.length==13&&new Set(f[0].j.map(x=>x[0])).size==13,'3 amigos e os mesmos 10 bots em todos');ok(f.every(x=>x.e.join()==x.o.join()&&x.e.join()=='soco,rasteira,chute,banana'),'quatro habilidades: '+f[0].e);
 /* no mesmo instante do relógio da partida */const [er,ej]=await Promise.all([V,J].map(p=>p.evaluate(()=>new Promise(r=>{const m=SO.P.mundo,f=m.passo;m.passo=function(d){f.call(m,d);if(m.t>=3){m.passo=f;r(m.jog.map(q=>[q.x,q.z]))}}}))));const di=er.map((q,i)=>Math.hypot(q[0]-ej[i][0],q[1]-ej[i][1]));di.sort((a,b)=>a-b);ok(di[6]<.5&&di[12]<3,`13 jogadores no mesmo lugar: diferença do meio ${di[6].toFixed(2)}, maior ${di[12].toFixed(2)}`);
 await J.screenshot({path:'v2.png'});await Promise.all(T.map(segura));
 await V.evaluate(()=>{const m=SO.P.mundo,f=m.emoteLonge.bind(m);window.vi=0;m.emoteLonge=(...a)=>{f(...a);window.vi=Math.max(window.vi,m.bananas.length)}}); // anota na chegada: ela some em 1,2 s se o dono estiver em cima
 await J.evaluate(()=>{const m=SO.P.mundo,f=m.emote.bind(m);window.usei=[];m.emote=(p,id)=>{const r=f(p,id);if(p===SO.P.hum[0])usei.push(id+(r?'':' não saiu: cd '+p.cd+' stun '+p.stun));return r}});for(const e of f[0].e){await J.evaluate(()=>{SO.P.hum[0].cd=0;SO.P.hum[0].stun=0});await J.tap(`[data-u=${e}]`)}const us=await J.evaluate(()=>usei.join());ok(us==f[0].e.join(),'cada botão usa a sua: '+us);
 await V.waitForFunction(()=>window.vi>0,null,{timeout:4000});ok(1,'a banana aparece no outro celular');
 const a0=await Promise.all(T.map(tem));await cair(B);await B.waitForSelector('.fim');await J.evaluate(()=>{SO.P.mundo.jog.forEach((q,k)=>{if(k>12)q.x=-1})});await J.waitForFunction(()=>SO.P.mundo.vivos<=12);await J.waitForTimeout(600);
 await cair(V);await V.waitForSelector('.fim');ok(/5 Estrelas|O Top 10/.test(await V.textContent('.fim')),'Vi: '+await V.textContent('.fim p'));
 await J.evaluate(()=>{SO.P.mundo.jog.forEach((q,k)=>{if(k>2)q.x=-1})});await J.waitForFunction(()=>SO.estado=='vitoria',null,{timeout:20000});
 const a1=await Promise.all(T.map(tem));console.log(a0,a1);ok(a1.join('|')=='50,1,0|0,0,2000|0,0,100','campeão: 50 Estrelas e 1 Coroa; fora do Top 10 não ganha');
 for(const p of T)await sai(p);ok((await Promise.all(T.map(tem))).join()==a1.join(),'prêmio só uma vez');
 // Vi cai em 3º e sai na hora; Bia sai viva
 await comeca(T);await Promise.all(T.map(segura));await sai(B);await J.evaluate(()=>{SO.P.mundo.jog.forEach((q,k)=>{if(k>3)q.x=-1})});await V.waitForFunction(()=>SO.P.mundo.vivos<=3,null,{timeout:15000});await cair(V);await V.waitForFunction(()=>SO.P.hum[0].tm);await sai(V);
 ok(await tem(V)=='36,0,2000'&&await tem(B)=='0,0,100','3º lugar leva 36 Estrelas ao sair; quem sai vivo não ganha: '+await tem(V));await J.evaluate(()=>{SO.P.mundo.jog[3].x=-1});await fim(J);ok(await tem(J)=='100,2,0','quem ficou ganha normalmente');
 ok(T.every(p=>!p.erros.length),'sem erros '+T.map(p=>p.erros));await br.close()})().catch(e=>{console.log('FALHOU',e.stack);process.exit(1)});

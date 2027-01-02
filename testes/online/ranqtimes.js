// Ranqueado que sorteia Time contra Time: amigos juntos, 100 PO para cada um que ganha e 20 para cada um que perde
const {chromium}=require('playwright');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const abre=async(nome,po,url='http://localhost:9000/')=>{const c=await br.newContext({viewport:{width:640,height:340},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];const A=WebSocket.prototype.send;window.mudo=false;WebSocket.prototype.send=function(x){if(!window.mudo)A.call(this,x)}});const p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));await p.goto(url);await p.fill('#meuNome',nome);await p.evaluate(()=>SO.ACOES.salvarNome());await p.waitForFunction(()=>SO.temporada.certo());await p.evaluate(po=>{SO.temporada.conferir();SO.S().po=po;SO.gravar();SO.rede.presenca();SO.fecharPainel()},po);return p};
 const po=p=>p.evaluate(()=>SO.S().po),fim=p=>p.waitForFunction(()=>SO.estado=='vitoria'||document.querySelector('.fim'),null,{timeout:90000});
 const cair=p=>p.evaluate(()=>{const q=SO.P.hum[0];q.y=-3,q.x=-4});
 const segura=p=>p.evaluate(()=>{const m=SO.P.mundo,ps=m.passo.bind(m);m.passo=d=>{for(const q of m.jog)if(!q.remoto&&q.vivo&&q.x>0){q.y=6;q.vy=0;if(q.x>0){q.x0=q.x0||q.x;q.z0=q.z0||q.z;q.x=q.x0;q.z=q.z0}q.stun=0}ps(d)};m.cfg.emoteBots=false});
 const sai=p=>p.evaluate(()=>SO.ACOES[SO.estado=='vitoria'?'sairVitoria':'sairPartida']());
 const [J,V,B]=await Promise.all([abre('Cadotto',0),abre('Vi',0),abre('Bia',0)]);let T=[J,V];
 const so=p=>p.evaluate(()=>{window.orig=window.orig||SO.sortearRanq;SO.sortearRanq=()=>({...SO.ranqMapas()[1],emTimes:true})});
 const sorte=await J.evaluate(()=>{const c={};for(let i=0;i<4000;i++){const m=SO.sortearRanq(),k=m.emTimes?'times':m.id;c[k]=(c[k]||0)+1}return c});ok(Object.keys(sorte).length==4&&Object.values(sorte).every(v=>v>850&&v<1150),'sorteio igual entre os quatro '+JSON.stringify(sorte));
 const ver=p=>p.evaluate(()=>({m:SO.P.cfg.modo,w:SO.P.mundo.W,j:SO.P.mundo.jog.map(q=>q.nome+q.time+q.skin).join(),bots:SO.P.mundo.jog.filter(q=>q.bot).length}));
 const derruba=(p,t)=>p.evaluate(t=>SO.P.mundo.jog.forEach(q=>{if(q.time===t&&!q.remoto){q.y=-3;q.x=-4}}),t);
 // sozinho, no celular da Bia
 await so(B);await B.evaluate(()=>SO.ACOES.jogarRanq());await B.waitForFunction(()=>SO.P&&SO.P.mundo.t>.5);let v=await ver(B);ok(v.m=='ranqueado'&&v.w==12&&v.bots==3&&/^Bia0gremio,[^,]*1flamengo,[^,]*0gremio,[^,]*1flamengo$/.test(v.j),'sozinho: 2 contra 2 na arena do Ranqueado '+v.j);await B.screenshot({path:'rt1.png'});
 await segura(B);await cair(B);await B.waitForFunction(()=>!SO.P.hum[0].vivo);await B.evaluate(()=>SO.ACOES.sairPartida());ok(await po(B)==20,'caiu e saiu antes do resultado: +'+await po(B));
 await B.evaluate(()=>SO.ACOES.jogarRanq());await B.waitForFunction(()=>SO.P&&SO.P.mundo.t>.5);await B.evaluate(()=>SO.ACOES.sairPartida());ok(await po(B)==20,'sair vivo não ganha');
 await B.evaluate(()=>SO.ACOES.jogarRanq());await B.waitForFunction(()=>SO.P&&SO.P.mundo.t>.5);await segura(B);await derruba(B,0);await fim(B);await B.screenshot({path:'rt2.png'});ok(await po(B)==40&&/\+20 PO/.test(await B.textContent('.fim')),'perder dá +20: '+await B.textContent('.fim p'));await sai(B);
 // Cadotto e Vi
 await J.evaluate(()=>SO.ACOES.salaRanq());const cod=await J.evaluate(()=>SO.rede.sala.cod);await V.evaluate(c=>SO.rede.entrarSala(c),cod);await J.waitForFunction(()=>SO.rede.sala.jog.length==2);await so(J);
 const comeca=async()=>{await J.waitForFunction(n=>SO.rede.presentes().length==n&&SO.rede.presentes().every(p=>!p.j),T.length,{timeout:12000});await J.evaluate(()=>SO.rede.comecar());await Promise.all(T.map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>.5,null,{timeout:25000})));await Promise.all(T.map(segura))};
 await comeca();let l=await Promise.all(T.map(ver));ok(l[0].j==l[1].j&&/^Cadotto0gremio,Vi0gremio,[^,]*1flamengo,[^,]*1flamengo$/.test(l[0].j)&&l[1].m=='ranqueado','Cadotto e Vi juntos contra dois do computador '+l[0].j);
 await cair(V);await J.waitForFunction(()=>!SO.P.mundo.jog[1].vivo);await derruba(J,1);await Promise.all(T.map(fim));let p=await Promise.all(T.map(po)),e=await Promise.all(T.map(x=>x.evaluate(()=>SO.S().estrelas)));ok(p.join()=='100,100'&&e.join()=='40,40','os dois ganham 100 PO, mesmo o Vi tendo caído: '+p+' estrelas '+e);await Promise.all(T.map(sai));
 await comeca();await Promise.all(T.map(x=>derruba(x,0)));await Promise.all(T.map(fim));p=await Promise.all(T.map(po));ok(p.join()=='120,120','time que perde: +20 para cada um: '+p);await Promise.all(T.map(sai));
 await B.evaluate(c=>SO.rede.entrarSala(c),cod);T=[J,V,B];await J.waitForFunction(()=>SO.rede.sala.jog.length==3);await comeca();l=await Promise.all(T.map(ver));ok(l.every(x=>x.j==l[0].j&&x.bots==1)&&/Bia1flamengo/.test(l[0].j),'com três amigos, o terceiro vai para o outro time '+l[0].j);
 ok(T.every(p=>!p.erros.length),'sem erros '+T.map(p=>p.erros));await br.close()})().catch(e=>{console.log('FALHOU',e.stack);process.exit(1)});

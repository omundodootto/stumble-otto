// Habilidades entre dois celulares: nome, nível e a Mochila aparecem do outro lado
const {chromium}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const abre=async(nome,url='http://localhost:9000/')=>{const c=await br.newContext({viewport:{width:640,height:340},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/']});const p=await(await comTime(c)).newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));await p.goto(url);await p.fill('#meuNome',nome);await p.evaluate(()=>{SO.ACOES.salvarNome();SO.fecharPainel()});return p};
 const J=await abre('Cadotto');
 // evoluir: só o que é meu, cobra o preço certo e para no máximo
 const e=await J.evaluate(()=>{const s=SO.S();s.gemas=205;s.emotes=['soco'];const r=[SO.evoluir('chute')];for(let i=0;i<5;i++)r.push(SO.evoluir('soco'));return[r.join('|'),s.gemas,SO.nivelDe('soco'),SO.nivelDe('chute'),JSON.parse(localStorage['stumbleOtto.v1']).niveis.soco]});ok(String(e)=='nao|||||nao,5,5,1,5','evoluir cobra 200 gemas até o nível 5: '+e);
 ok(await J.evaluate(()=>{const s=SO.S();s.emotes.push('raio');return SO.evoluir('raio')})=='gemas','sem gemas não evolui');
 await J.evaluate(()=>SO.ACOES.criarSala());await J.waitForFunction(()=>SO.rede.conectada());const V=await abre('Vi',await J.evaluate(()=>SO.rede.link()));await J.waitForFunction(()=>SO.rede.sala.jog.length==2);
 await J.evaluate(()=>{SO.rede.configurar('block',false)});await J.evaluate(()=>SO.rede.comecar());await Promise.all([J,V].map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>.3,null,{timeout:25000})));
 await Promise.all([J,V].map(p=>p.evaluate(()=>{const m=SO.P.mundo,eu=SO.P.hum[0],ps=m.passo.bind(m),x=SO.P.cfg.eu?4.6:4;window.v={ach:0,ev:[]};m.passo=d=>{m.prox=1e9;if(!eu.livre&&!(eu.stun>0)){eu.x=x;eu.z=SO.P.cfg.eu?8:10;eu.dir=Math.PI;eu.vx=eu.vz=0}ps(d);for(const e of m.ev)if(e.t=='emote')v.ev.push([e.p.nome,e.id,e.n,e.q&&e.q.nome].join());v.ach=Math.max(v.ach,...m.jog.map(p=>p.achatado))}})));await J.waitForTimeout(700);
 const usa=(p,id)=>p.evaluate(id=>{const q=SO.P.hum[0];q.cd=0;return SO.P.mundo.emote(q,id)},id);
 ok(await usa(J,'mochila'),'Cadotto solta a mochila');await V.waitForFunction(()=>SO.P.hum[0].achatado>4,null,{timeout:4000});ok(1,'Vi fica achatado no celular dele');await J.waitForFunction(()=>SO.P.mundo.jog[1].achatado>3.5,null,{timeout:3000});ok(1,'Cadotto vê o Vi achatado');await J.screenshot({path:'h1.png'});await V.screenshot({path:'h2.png'});
 ok(!await usa(V,'soco'),'achatado não usa habilidade');ok(!await usa(J,'mochila'),'mochila precisa recarregar');
 await V.waitForFunction(()=>!(SO.P.hum[0].achatado>0),null,{timeout:9000});const d=await V.evaluate(()=>v.ach);ok(d>4.8&&d<=5,'ficou achatado 5 segundos ('+d.toFixed(2)+')');
 await J.waitForTimeout(300);await J.evaluate(()=>{SO.P.hum[0].livre=1;SO.P.hum[0].z=9.2;SO.P.hum[0].x=4.4});await J.waitForTimeout(200);
 for(const id of['soco','rasteira','chute','raio']){await usa(J,id);await J.waitForTimeout(900)}
 const ev=await V.evaluate(()=>v.ev);console.log(ev.join(' / '));ok(ev.includes('Cadotto,soco,5,Vi')||ev.some(x=>x.startsWith('Cadotto,soco,5')),'nível 5 do soquinho chega no Vi');ok(['rasteira','chute','raio'].every(i=>ev.some(x=>x.startsWith('Cadotto,'+i+',1'))),'as outras chegam com o nome');
 ok(!J.erros.length&&!V.erros.length,'sem erros '+J.erros+V.erros);await br.close()})().catch(e=>{console.log('FALHOU',e.stack);process.exit(1)});

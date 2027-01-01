// dono da sala cai no meio, um servidor cai, e sala com todos os tipos de arena
const {chromium}=require('playwright');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const abre=async(nome,url='http://localhost:9000/')=>{const c=await br.newContext({viewport:{width:320,height:170}});await c.addInitScript(()=>{window.SO_SERVIDORES=['ws://localhost:9009/','ws://localhost:9002/']});const p=await c.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));await p.goto(url);await p.fill('#meuNome',nome);await p.evaluate(()=>SO.ACOES.salvarNome());return p};
 const J=await abre('Cadotto');await J.evaluate(()=>SO.ACOES.criarSala());await J.waitForFunction(()=>SO.rede.conectada());const V=await abre('Vi',await J.evaluate(()=>SO.rede.link()));await J.waitForFunction(()=>SO.rede.sala.jog.length==2);ok(1,'conecta com um dos servidores fora do ar');
 for(const m of ['honey','bomb','laser']){
  await J.evaluate(m=>SO.rede.configurar(m,true),m);await J.evaluate(()=>SO.rede.comecar());await Promise.all([J,V].map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>9,null,{timeout:25000})));
  const f=await Promise.all([J,V].map(p=>p.evaluate(()=>{const m=SO.P.mundo;return{t:m.t,off:m.tiles.filter(q=>q.off).length,x:m.tiles.map(q=>q.off?1:0).join(''),b:m.feixes&&m.feixes[0].a,v:m.vivos}})));let dif=0;for(let i=0;i<f[0].x.length;i++)dif+=f[0].x[i]!=f[1].x[i];console.log(m,f.map(a=>[a.t.toFixed(1),a.off,a.v,a.b]),'pisos diferentes',dif);ok(dif<=8,'arena '+m+' igual');
  if(m=='laser')break;await Promise.all([J,V].map(p=>p.evaluate(()=>SO.ACOES[SO.estado=='vitoria'?'sairVitoria':'sairPartida']())));await J.waitForFunction(()=>SO.rede.presentes().length==2&&SO.rede.presentes().every(p=>!p.j),null,{timeout:10000});}
 await J.context().close();await V.waitForFunction(()=>SO.estado=='vitoria'||!SO.P.mundo.jog[0].vivo&&!SO.P.mundo.jog[3].remoto,null,{timeout:15000});ok(1,'dono caiu: Vi assume os bots');
 ok(!V.erros.length,'sem erros '+V.erros);await br.close()})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

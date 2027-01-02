const {chromium}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const abre=async(nome,url='http://localhost:9000/',des=0)=>{const c=await br.newContext({viewport:{width:640,height:340},hasTouch:true,isMobile:true});await c.addInitScript(des=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];if(des){const d=Date.now;Date.now=()=>d()+des}},des);const p=await(await comTime(c)).newPage();p.erros=[];p.on('pageerror',e=>{p.erros.push(e.message)});await p.goto(url);await p.fill('#meuNome',nome);await p.tap('[data-a=salvarNome]');await p.evaluate(()=>document.querySelector('[data-a=vestirPresente]')&&SO.fecharPainel());return p};
 const [J,V]=await Promise.all([abre('Cadotto'),abre('Vi',undefined,90000)]); // relógio do Vi 90 s adiantado
 await J.tap('[data-a=amigos]');await J.fill('#busca','Vi');await J.waitForSelector('#vivo [data-a=chamar][data-n=Vi]',{timeout:8000});ok(1,'busca acha o Vi online');
 await J.screenshot({path:'a1.png'});
 await J.tap('#vivo [data-a=pedirAmigo]');await V.waitForFunction(()=>SO.S().convites.length==1);await V.tap('[data-a=amigos]');await V.tap('[data-a=aceitar]');await J.waitForFunction(()=>SO.S().amigosR.length==1);ok(1,'amizade aceita dos dois lados');await V.tap('[data-a=fechar]');
 await J.tap('#vivo [data-a=chamar][data-n=Vi]');await V.waitForSelector('#convite:not([hidden])',{timeout:5000});await V.screenshot({path:'a2.png'});await V.tap('[data-a=conviteSim]');
 await J.waitForFunction(()=>SO.rede.sala.jog.length==2);ok(1,'Vi entrou pelo convite');
 const link=await J.evaluate(()=>SO.rede.link());const B=await abre('Bia',link);await J.waitForFunction(()=>SO.rede.sala.jog.length==3);ok(1,'Bia entrou pelo link');
 await V.waitForTimeout(4500);await J.screenshot({path:'a3.png'});await V.screenshot({path:'a4.png'});
 await J.tap('[data-a=comecarSala]');await Promise.all([J,V,B].map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>3,null,{timeout:20000})));
 await V.waitForFunction(()=>SO.P);await J.waitForTimeout(0);globalThis.zb=()=>B.evaluate(()=>{SO.P.ctl[0].jx=1});await V.evaluate(()=>{const q=SO.P.hum[0];q.ia={h:1,faixa:.5,casa:10,troca:3,pulinho:0,briga:1,em:1e9,lapso:0};const m=SO.P.mundo;const ps=m.passo.bind(m);m.passo=d=>{if(q.vivo){if(m.t>22){q.x=-1}q.ent.pulo=false;q.ent.x=q.ent.z=0;m.pensar(q,d)}ps(d)}});
 const foto=p=>p.evaluate(()=>{const m=SO.P.mundo;return{r:SO.P.cfg.online.relogio(),t:m.t,n:m.jog.map(j=>j.nome),o:(m.ondas||[]).map(o=>[o.id,o.cels.map(c=>[c.r,c.c,c.h,+c.rachado].join()).join('|')]),J:m.jog.map(j=>[j.x,j.y,j.z,j.vivo])}});
 await J.keyboard.down('a');await J.waitForTimeout(300);await J.keyboard.up('a');await J.waitForTimeout(700);
 let f=await Promise.all([J,V,B].map(foto));await J.screenshot({path:'b1.png'});ok(!(await J.$('#conte')),'contagem some');await V.screenshot({path:'b2.png'});
 console.log('relogios',f.map(x=>x.r.toFixed(2)),'mundos',f.map(x=>x.t.toFixed(2)));ok(f.every(x=>JSON.stringify(x.n)==JSON.stringify(f[0].n)),'mesmos nomes: '+f[0].n);
 const ig=(a,b)=>a.o.every(([i,s])=>{const q=b.o.find(z=>z[0]==i);return !q||q[1]==s});ok(ig(f[0],f[1])&&ig(f[0],f[2]),'blocos iguais');
 const er=(a,b)=>Math.max(...a.J.map((p,i)=>p[3]&&b.J[i][3]?Math.hypot(p[0]-b.J[i][0],p[2]-b.J[i][2]):0));console.log('maior diferenca de posicao',er(f[0],f[1]).toFixed(2),er(f[0],f[2]).toFixed(2));ok(er(f[0],f[1])<1.2,'posicoes parecidas');
 const fim=p=>p.waitForFunction(()=>SO.estado=='vitoria'||document.querySelector('.fim'),null,{timeout:90000}).then(()=>p.evaluate(()=>SO.estado=='vitoria'?'GANHADOR':document.querySelector('.fim h2').textContent+' / '+document.querySelector('.fim p').textContent));
 await zb();const R=await Promise.all([J,V,B].map(fim));console.log('resultados',R);
 const pos=R.map(x=>x=='GANHADOR'?1:+x.match(/(\d+)º/)[1]);const tms=await Promise.all([J,V,B].map(p=>p.evaluate(()=>SO.P.mundo.jog.slice(0,3).map(j=>Math.fround(j.tm)))));console.log('quedas',tms.map(String));const t=[0,1,2].map(i=>tms[i][i]);ok(tms.every(x=>String(x)==String(t)),'todos veem a mesma hora de queda');t.forEach((v,i)=>{if(!v)t[i]=Infinity});ok([0,1,2].every(i=>[0,1,2].every(k=>t[i]<t[k]?pos[i]>pos[k]:t[i]==t[k]?pos[i]==pos[k]:true)),'lugares na ordem certa '+pos);
 await J.screenshot({path:'b3.png'});
 for(const p of [J,V,B]){await p.evaluate(()=>SO.ACOES[SO.estado=='vitoria'?'sairVitoria':'sairPartida']())}
 await J.waitForFunction(()=>SO.rede.presentes().length==3&&SO.rede.presentes().every(p=>!p.j),null,{timeout:10000});ok(await J.isVisible('[data-a=comecarSala]'),'voltaram para a sala');
 // corrida, só gente, e o dono sai no meio
 await J.evaluate(()=>SO.rede.configurar('temple',false));await J.evaluate(()=>SO.rede.comecar());await Promise.all([J,V,B].map(p=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>2,null,{timeout:20000})));
 f=await Promise.all([J,V].map(foto));ok(f[0].n.length==3,'corrida só com gente');
 await B.evaluate(()=>SO.ACOES.sairPartida());await J.waitForFunction(()=>!SO.P.mundo.jog[2].vivo);ok(1,'quem sai some para os outros');
 // teleporta os dois para perto da chegada: Vi chega primeiro
 const vai=(p,d)=>p.evaluate(d=>{const m=SO.P.mundo,q=SO.P.hum[0];q.x=3+d;q.y=m.yFim+.1;q.z=m.chegada+1+d*3;q.vy=0;SO.P.ctl[0].jz=-1},d);await Promise.all([vai(V,0),vai(J,1)]);
 const R2=await Promise.all([J,V].map(fim));console.log('corrida',R2);ok(R2[1]=='GANHADOR'&&/2º/.test(R2[0]),'ordem da corrida certa');
 console.log('erros',J.erros,V.erros,B.erros);ok(!J.erros.length&&!V.erros.length&&!B.erros.length,'sem erros');await br.close();
})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

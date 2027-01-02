/* Roleta do Otto: giro, prêmio, repetida, fechar no meio, virada do dia e quem já girou. Fotos r1.png a r6.png na pasta atual. */
const {chromium,devices}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
const TIMES=['atleticomg','cuiaba','atleticogo','santos','saopaulo','gremio','palmeiras','flamengo'],base={nome:'Teste',boasVindas:'criciuma',gemas:10,ts:5};
(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),erros=[];let hora=Date.parse('2027-01-05T23:58:00-03:00');
 const carregou=async p=>{await p.waitForFunction(()=>!document.querySelector('#carregando')&&SO.temporada.certo())};
 const abre=async(salvo,tela='iPhone 13 landscape')=>{const c=await br.newContext({...devices[tela],defaultBrowserType:undefined});
  await c.route('**/versao.json*',async r=>{const a=await r.fetch();r.fulfill({response:a,headers:{...a.headers(),date:new Date(hora).toUTCString()}})}); // a hora que vale é a do site
  await c.addInitScript(s=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];if(!localStorage.getItem('stumbleOtto.v1'))localStorage.setItem('stumbleOtto.v1',JSON.stringify(s))},{...base,...salvo});
  const p=await(await comTime(c)).newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>erros.push(e.message));await p.goto('http://localhost:9000/');await carregou(p);return p};
 const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('stumbleOtto.v1')));
 const A=await abre({});await A.waitForSelector('.btroleta small');await A.screenshot({path:'r1.png'});
 await A.tap('.btroleta');await A.waitForSelector('[data-a=girar]');await A.waitForTimeout(1500);await A.screenshot({path:'r2.png'});
 ok((await A.$$eval('.fatia b',l=>l.map(x=>x.textContent))).join()==='Atlético-MG,Cuiabá,Atlético-GO,Santos,São Paulo,Grêmio,Palmeiras,Flamengo','8 times na ordem pedida');
 await A.tap('[data-a=girar]');let s=await st(A);ok(s.roleta&&TIMES.includes(s.roleta.id)&&s.skins.includes(s.roleta.id)&&!s.roleta.visto,'prêmio guardado antes de a roleta parar');
 await A.evaluate(()=>SO.ACOES.girar());ok((await st(A)).skins.length===1,'tocar de novo não dá outro giro');
 await A.waitForTimeout(5300);const sob=await A.evaluate(()=>{const e=document.querySelector('.seta').getBoundingClientRect(),g=document.querySelector('.gira svg'),q=new DOMPoint(e.x+e.width/2,e.bottom+4).matrixTransform(g.getScreenCTM().inverse()),i=[...g.querySelectorAll('path')].findIndex(p=>p.isPointInFill(q));return document.querySelectorAll('.fatia b')[i].textContent});
 ok(sob===await A.evaluate(()=>SO.nomeDe(SO.skinDe(SO.S().roleta.id))),'a seta para na camisa que ganhou: '+sob);
 await A.waitForSelector('[data-a=vestirRoleta]');await A.waitForTimeout(700);await A.screenshot({path:'r3.png'});await A.tap('[data-a=vestirRoleta]');s=await st(A);ok(s.eq.skin===s.roleta.id&&s.gemas===10,'Vestir agora veste');
 ok(!(await A.$('.btroleta small')),'sem aviso de grátis depois de girar');await A.tap('.btroleta');const txt=await A.textContent('#vivo');ok(/Próximo giro em \d min/.test(txt),'mostra quanto falta: '+txt);await A.screenshot({path:'r4.png'});
 await A.reload();await carregou(A);await A.waitForTimeout(1500);ok(!(await A.evaluate(()=>SO.roleta.pode()))&&await A.$eval('#painel',e=>e.hidden),'abrir de novo no mesmo dia não dá giro nem repete a tela');
 hora+=3*6e4;await A.reload();await carregou(A);await A.waitForSelector('.btroleta small');ok(await A.evaluate(()=>SO.roleta.pode()),'depois da meia-noite de Brasília ganha outro');
 const B=await abre({skins:TIMES,gemas:7},'iPhone 13');await B.waitForSelector('.btroleta small');await B.screenshot({path:'r5.png'});await B.tap('.btroleta');await B.waitForSelector('[data-a=girar]');await B.waitForTimeout(1500);await B.screenshot({path:'r6.png'});
 await B.tap('[data-a=girar]');await B.reload();await carregou(B);await B.waitForSelector('.folha .previa');s=await st(B);ok(s.gemas===17&&s.skins.length===8&&s.roleta.visto&&/repetida/.test(await B.textContent('.folha h2')),'repetida dá 10 gemas e, fechando no meio, o prêmio aparece ao voltar');
 ok(!(await B.evaluate(()=>SO.roleta.pode())),'fechar no meio não dá outro giro');
 const C=await abre({});await C.waitForSelector('.btroleta small');await C.tap('.btroleta');await C.tap('[data-a=girar]');await C.tap('.folha [data-a=fechar]');await C.waitForSelector('[data-a=vestirRoleta]');ok(true,'fechar a tela com a roleta rodando ainda mostra o prêmio');
 const n=await C.evaluate(()=>{const c={};for(let i=0;i<1e5;i++){const k=SO.roleta.sortear()[0];c[k]=(c[k]||0)+1}return SO.ROLETA.camisas.map(x=>[x[0],x[1],(x.fim-x.ini)/3.6,c[x[0]]/1e3,SO.PRECOS[SO.skinDe(x[0]).r]])});ok(n.every(x=>Math.abs(x[1]-x[2])<1e-6&&Math.abs(x[1]-x[3])<.8)&&n.every(a=>n.every(b=>a[4]<=b[4]||a[1]<b[1])),'fatia e 100 mil sorteios batem com a chance, e mais cara é mais difícil: '+n.map(x=>x[0]+' '+x[3].toFixed(1)).join(', '));
 ok(!erros.length,'sem erros '+erros);await br.close();
})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

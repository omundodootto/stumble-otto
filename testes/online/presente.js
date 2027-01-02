/* Presente de boas-vindas: jogador novo, quem já jogava, quem já tinha a camisa e quem chega por link de sala. */
const {chromium,devices}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),erros=[];
 const abre=async(salvo,tela,url='')=>{const c=await br.newContext({...devices[tela||'iPhone 13 landscape'],defaultBrowserType:undefined});await c.addInitScript(s=>{window.SO_SERVIDORES=['ws://localhost:9001/','ws://localhost:9002/'];if(s&&!localStorage.getItem('stumbleOtto.v1'))localStorage.setItem('stumbleOtto.v1',JSON.stringify(s))},salvo);const p=await(await comTime(c)).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>erros.push(e.message));await p.goto('http://localhost:9000/'+url);await p.waitForFunction(()=>!document.querySelector('#carregando'));return p};
 const st=p=>p.evaluate(()=>({c:SO.S().skins.filter(x=>x==='criciuma').length,eq:SO.S().eq.skin,g:SO.S().gemas,n:SO.S().skins.length}));
 const nome=async(p,n)=>{await p.fill('#meuNome',n);await p.tap('[data-a=salvarNome]')};
 const A=await abre();ok((await st(A)).c===0,'antes do nome ainda não ganhou');await nome(A,'Novo');await A.waitForSelector('[data-a=vestirPresente]');let s=await st(A);ok(s.c===1&&s.eq==='mrotto'&&s.g===10,'novo ganhou, segue com o Mr. Otto e 10 gemas');
 await A.waitForTimeout(600);await A.screenshot({path:'p1.png'});await A.tap('[data-a=vestirPresente]');ok((await st(A)).eq==='criciuma','Vestir agora veste');await A.waitForTimeout(3500);await A.screenshot({path:'p2.png'});
 await A.reload();await A.waitForFunction(()=>!document.querySelector('#carregando'));await A.waitForTimeout(500);ok(!(await A.$('[data-a=vestirPresente]'))&&(await st(A)).c===1,'não repete ao abrir de novo');
 const B=await abre({nome:'Velho',gemas:77,skins:['vasco'],eq:{skin:'vasco',emote:null,anim:'acenar'},ts:5},'iPhone 13');await B.waitForSelector('[data-a=vestirPresente]');s=await st(B);ok(s.c===1&&s.n===2&&s.g===77&&s.eq==='vasco','quem já jogava ganhou e manteve o progresso');await B.waitForTimeout(600);await B.screenshot({path:'p3.png'});await B.tap('.folha .rolar [data-a=fechar]');ok((await st(B)).eq==='vasco','Deixar para depois não troca a camisa');
 const C=await abre({nome:'Dono',skins:['criciuma'],ts:5});await C.waitForTimeout(500);ok((await st(C)).c===1&&!(await C.$('[data-a=vestirPresente]')),'quem já tinha não ganha repetida nem vê a tela');
 await B.waitForFunction(()=>SO.rede.conectada());await B.evaluate(()=>SO.ACOES.criarSala());const u=await B.evaluate(()=>SO.rede.sala.cod||new URL(SO.rede.link()).searchParams.get('sala'));
 const D=await abre(null,null,'?sala='+u);await nome(D,'Link');await D.waitForTimeout(400);await D.screenshot({path:'p4.png'});ok((await st(D)).c===1&&!(await D.$('[data-a=vestirPresente]'))&&await D.evaluate(()=>!!SO.rede.sala),'pelo link: ganhou e entrou direto na sala');
 ok(!erros.length,'sem erros '+erros);await br.close();
})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});

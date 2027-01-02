// Zerar Block Dash: menu, sozinho, cair, recorde, tentar de novo, sair no meio, contagem regressiva, 100 gemas. Gera zerar-*.png
const {chromium}=require('playwright');const{comTime}=require('./ajuda');const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)process.exitCode=1};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 await Promise.all([['pe',390,760],['deitado',760,390]].map(async([nome,w,h])=>{const p=await(await comTime(await br.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}))).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
  const foto=n=>p.screenshot({path:`zerar-${nome}-${n}.png`}),O=(c,m)=>ok(c,nome+': '+m),txt=s=>p.textContent(s),joga=()=>p.waitForFunction(()=>SO.P&&SO.P.mundo.t>.2,null,{timeout:30000});
  await p.goto('http://localhost:9000/');await p.fill('#meuNome','Otto');await p.evaluate(()=>{SO.ACOES.salvarNome();SO.fecharPainel();const s=SO.S();s.gemas=7;s.zerar=undefined;SO.gravar();SO.lobby()});await p.waitForTimeout(3500);await p.evaluate(()=>SO.fecharPainel());await foto('1lobby');
  const fora=await p.evaluate(()=>[...document.querySelectorAll('#lobby .bt')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1}).map(b=>b.textContent));O(!fora.length,'todos os botões do menu cabem '+fora);
  const bate=await p.evaluate(()=>{const l=[...document.querySelectorAll('#lobby button')].map(b=>[b.textContent,b.getBoundingClientRect()]),x=[];l.forEach(([a,r],i)=>l.slice(i+1).forEach(([b,q])=>{if(r.left<q.right-2&&q.left<r.right-2&&r.top<q.bottom-2&&q.top<r.bottom-2)x.push(a+'/'+b)}));return x});O(!bate.length,'nenhum botão em cima do outro '+bate);
  await p.click('[data-a=zerar]');const ids=await p.$$eval('[data-a=jogarZerar]',l=>l.map(x=>x.dataset.v));O(['block','blockl','blocke'].every(i=>ids.includes(i)),'mapas '+ids);O((await txt('#painel')).includes('Sem recorde ainda'),'sem recorde no começo');await foto('2mapas');
  await p.click('[data-v=blocke]');await joga();let r=await p.evaluate(()=>[SO.P.mundo.jog.length,document.querySelectorAll('.emo,.maisemo').length,document.querySelector('#rel').textContent]);O(r[0]===1&&r[1]===0&&r[2]==='0:00','só a pessoa, sem habilidades '+r);await foto('3jogo');
  // cai aos 1:23
  await p.evaluate(()=>{SO.P.mundo.t=83.2;SO.P.hum[0].y=-9});await p.waitForSelector('.fim');let f=await txt('.fim');O(f.includes('Novo recorde!')&&f.includes('1:23')&&f.includes('Faltou 4:37'),f);await foto('4caiu');
  O(await p.evaluate(()=>SO.S().gemas===7&&SO.S().trofeus===0&&SO.S().zerar.blocke.v===0),'cair não dá gemas nem troféu');
  await p.click('[data-a=denovo]');await joga();O(await p.evaluate(()=>SO.P.cfg.mapa.id==='blocke'&&SO.P.mundo.t<5),'Jogar de novo começa o mesmo mapa do zero');O((await txt('#viv')).includes('Recorde 1:23'),await txt('#viv'));
  await p.evaluate(()=>{SO.P.mundo.t=40;SO.P.hum[0].y=-9});await p.waitForSelector('.fim');f=await txt('.fim');O(f.includes('Você caiu!')&&f.includes('Seu recorde é 1:23'),f);
  // contagem regressiva (sem blocos, para ninguém cair)
  await p.click('[data-a=denovo]');await joga();await p.evaluate(()=>{const m=SO.P.mundo;m.atualizar=()=>{};m.t=298.5});await p.waitForFunction(()=>SO.P.mundo.t<300&&document.querySelector('#rel').textContent==='4:59',null,{timeout:9000});
  await p.waitForSelector('.relogio.final',{timeout:20000});await p.waitForTimeout(250);O((await txt('#partida')).includes('Falta 1 minuto!')&&/^(1:00|0:5\d)$/.test(await txt('#rel')),'contagem começa aos 5:00: '+await txt('#rel'));await foto('5contagem');
  await p.evaluate(()=>SO.P.mundo.t=353.5);await p.waitForTimeout(400);O(/^[4-7]$/.test(await p.$eval('.conte.onda:last-child',e=>e.textContent)),'últimos segundos em números grandes');await foto('6final');
  await p.waitForFunction(()=>SO.estado==='vitoria',null,{timeout:60000});O((await txt('#vitoria h1'))==='ZEROU!','tela ZEROU!');await p.waitForTimeout(400);await foto('7zerou');
  await p.evaluate(()=>SO.ACOES.sairVitoria());O((await txt('#avisos')).includes('+100 gemas'),'aviso '+await txt('#avisos'));
  r=await p.evaluate(()=>{const s=JSON.parse(localStorage['stumbleOtto.v1']);return[s.gemas,s.zerar.blocke.t,s.zerar.blocke.v]});O(r+''==='107,360,1','ganhou 100 gemas uma vez, recorde 6:00 '+r);
  await p.evaluate(()=>SO.ACOES.zerar());O((await txt('#painel')).includes('Zerado 1 vez'),'menu mostra que zerou');await foto('8menu');
  // zera de novo no mesmo passo em que os 6 minutos chegam; sair no meio guarda o recorde
  await p.click('[data-v=block]');await joga();await p.evaluate(()=>SO.P.mundo.t=61.5);await p.waitForTimeout(200);await p.click('[data-a=sairPartida]');r=await p.evaluate(()=>[SO.estado,SO.S().zerar.block.t,SO.S().gemas]);O(r[0]==='lobby'&&r[1]>=61.5&&r[1]<70&&r[2]===107,'sair no meio guarda o recorde '+r);
  await p.reload();await p.waitForFunction(()=>window.SO&&SO.recordeZerar);O(await p.evaluate(()=>SO.recordeZerar('blocke').v===1),'recorde continua depois de recarregar');
  await p.evaluate(()=>{SO.fecharPainel();SO.ACOES.classico();SO.ACOES.mapas();SO.ACOES.mapa({v:'block'});SO.ACOES.jogarPrep()});await joga();O(await p.evaluate(()=>SO.P.mundo.jog.length===8&&!SO.P.mundo.cfg.zerar&&SO.P.mundo.tempo===300),'Clássico continua igual');
  O(!er.length,'sem erros '+er)}));await br.close()})().catch(e=>{console.log('FALHOU',e.stack);process.exit(1)});

// Time contra Time sem tela: todos os mapas terminam, um time ganha e ninguém acerta um parceiro. node testes/times.js
const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
let ruim=0;for(const m of SO.MAPAS){const g=[0,0,0],N=m.tipo=='bloco'?16:10,ts=[];let amigo=0;
 for(let k=0;k<N;k++){const J=Array.from({length:6},(_,i)=>new SO.Jogador({nome:'b'+i,time:i%2})),w=SO.criarMundo({...m,facil:true,times:['gremio','flamengo'],emotes:SO.EMOTES.map(e=>e.id)},J);
  if(m.tipo=='bloco'&&!(Math.min(...J.filter(p=>p.time==0).map(p=>p.x))>Math.max(...J.filter(p=>p.time==1).map(p=>p.x))))ruim++,console.log('FALHOU lados');
  while(!w.fim&&w.t<400){w.passo(1/60);for(const e of w.ev)if(e.t=='emote'&&e.q&&e.q.time===e.p.time)amigo++;w.ev=[]}
  const v=w.vencedor();g[v<0?2:v]++;ts.push(w.t);if(!w.fim||(!w.corrida&&v>=0&&(w.dePe(v)<1||w.dePe(1-v))))ruim++,console.log('FALHOU fim',m.id,w.t,v)}
 if(amigo)ruim++;console.log(m.id.padEnd(7),'vitórias',g[0],'x',g[1],'empates',g[2],'tempo médio',(ts.reduce((a,b)=>a+b)/N).toFixed(0)+'s','golpes em parceiro',amigo)}
console.log(ruim?'FALHOU '+ruim:'tudo certo');process.exitCode=ruim?1:0;

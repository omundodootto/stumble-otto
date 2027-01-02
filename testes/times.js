// Time contra Time sem tela: todos os mapas terminam, um time ganha e ninguém acerta um parceiro. node testes/times.js
const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
let ruim=0;for(const m of SO.MAPAS){const g=[0,0,0],N=m.tipo=='bloco'?18:12,ts=[];let amigo=0;
 for(let k=0;k<N;k++){const J=Array.from({length:[6,10,16][k%3]},(_,i)=>new SO.Jogador({nome:'b'+i,time:i%2})),w=SO.criarMundo({...m,facil:true,times:['gremio','flamengo'],emotes:SO.EMOTES.map(e=>e.id)},J);
  const px=t=>J.filter(p=>p.time==t).map(p=>p.x),vao=Math.min(...px(0))-Math.max(...px(1));if(vao<2.9)ruim++,console.log('FALHOU times juntos no começo',m.id,vao);
  for(const a of J)for(const b of J)if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<.9)ruim++,console.log('FALHOU um em cima do outro',m.id);
  while(!w.fim&&w.t<400){w.passo(1/60);for(const e of w.ev)if(e.t=='emote'&&e.q&&e.q.time===e.p.time)amigo++;w.ev=[]}
  const v=w.vencedor();g[v<0?2:v]++;ts.push(w.t);if(!w.fim||(!w.corrida&&v>=0&&(w.dePe(v)<1||w.dePe(1-v))))ruim++,console.log('FALHOU fim',m.id,w.t,v)}
 if(amigo)ruim++;console.log(m.id.padEnd(7),'vitórias',g[0],'x',g[1],'empates',g[2],'tempo médio',(ts.reduce((a,b)=>a+b)/N).toFixed(0)+'s','golpes em parceiro',amigo)}
console.log(ruim?'FALHOU '+ruim:'tudo certo');process.exitCode=ruim?1:0;

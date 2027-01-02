// Dá para zerar? Procura, com a física real, um caminho até os 6 minutos em cada Block Dash, mudando de decisão só a cada 0,3 s. node testes/zerar.js [mapa]
const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
const C=['x','y','z','vx','vy','vz','dir','chao','ref','coiote','buf','dashT','dashou','dax','daz','stun','lanca','novo'],copia=(d,o)=>{for(const k of C)d[k]=o[k];d.vivo=true;return d};
const A=[];for(let x=-1;x<2;x++)for(let z=-1;z<2;z++)for(const j of[0,1])A.push([x,z,j]);const FEIXE=12,Z=SO.ZERAR;
for(const m of SO.MAPAS.filter(m=>m.tipo==='bloco').filter(m=>!process.argv[2]||m.id===process.argv[2])){
 const J=Array.from({length:FEIXE*A.length},()=>new SO.Jogador({bot:false})),w=SO.criarMundo({...m,emotes:[],zerar:{fim:Z.fim,velMax:Z.velMax[m.id]||Z.velPadrao}},[J[0]]);
 w.jog=J;w.quebrar=()=>{};w.cair=p=>{p.vivo=false}; // bloco rachado: cada tentativa atravessa no dash sem quebrar o das outras
 let S=[copia({},J[0])],menos=1e9;
 while(w.t<Z.fim&&S.length){J.forEach((p,i)=>{const s=S[i/A.length|0],a=A[i%A.length];if(!s){p.vivo=false;return}copia(p,s);p.ent={x:a[0],z:a[1],pulo:!!a[2]}});
  for(let k=0;k<18;k++){w.t+=1/60;w.atualizar(1/60);for(const s of w.moveis)if(!s.off)w.empurrar(s);for(const p of J)if(p.vivo){w.mover(p,1/60);w.regras(p,1/60);if(p.y<-1)p.vivo=false;p.ent.pulo=false}w.ev.length=0}
  const B=new Map();for(const p of J)if(p.vivo){const k=[p.x*2|0,p.y*1.5|0,p.z/1.5|0,p.chao]+'',n=-Math.abs(p.z-9)-(p.dashou?1:0),q=B.get(k);if(!q||q[0]<n)B.set(k,[n,p])}
  menos=Math.min(menos,w.t>5?B.size:1e9);S=[...B.values()].map(a=>[a[0]+Math.random()*9,a[1]]).sort((a,b)=>b[0]-a[0]).slice(0,FEIXE).map(a=>copia({},a[1]))}
 const foi=w.t>=Z.fim;if(!foi)process.exitCode=1;console.log(foi?'ok  ':'FALHOU',m.nome,'chegou a',SO.ZERAR&&Math.floor(w.t/60)+':'+String(Math.floor(w.t%60)).padStart(2,'0'),'| velocidade final',w.vel().toFixed(1),'| no pior instante havia',menos,'saídas diferentes')}

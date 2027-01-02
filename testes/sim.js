const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
const mk=n=>Array.from({length:n},(_,i)=>new SO.Jogador({nome:'b'+i}));
function roda(cfg,n,perf,max=300){const J=mk(n);const w=SO.criarMundo(cfg,J);const P=J[0];let como={},g=0,hum=0;while(!w.fim&&w.t<max){w.passo(1/60);for(const e of w.ev){if(e.t=='emote'){g++;if(e.q==J[0])hum++}}for(const e of w.ev)if(e.t=='elim')como[e.como]=(como[e.como]||0)+1;w.ev=[]}return{t:w.t,J,w,como,g:g/w.t*60/n,hum:hum/(J[0].tm||w.t)*60}}
const med=a=>a.reduce((x,y)=>x+y,0)/a.length;
const B=SO.BOTS,T=SO.EMOTES.map(e=>e.id);for(const[nome,cfg,n]of[['facil',{tipo:'bloco',facil:1,emotes:T},7],['normal',{tipo:'bloco',emotes:T},7],['evento',{tipo:'bloco',forca:B.evento,largura:20,emotes:SO.EVENTO_EMOTES},SO.EVENTO_BOTS+1],...B.ranqueado.map((f,i)=>['ranq '+SO.PATENTES[i][0],{tipo:'bloco',forca:f,parelho:1,emotes:SO.RANQ_EMOTES,...SO.RANQ_ARENA},3])]){
 const N=n>9?12:40,ult=[],pri=[],como={};let gg=0,hh=0;for(let i=0;i<N;i++){const r=roda(cfg,n,false);ult.push(r.t);gg+=r.g/N;hh+=r.hum/N;pri.push(Math.min(...r.J.map(p=>p.tm||999)));for(const k in r.como)como[k]=(como[k]||0)+r.como[k]}
 ult.sort((a,b)=>a-b);console.log(nome.padEnd(15),'sobra 1 em: mediana',ult[N>>1].toFixed(0),'de',ult[N*.1|0].toFixed(0),'a',ult[N*.9|0].toFixed(0),'| 1a queda media',med(pri).toFixed(0),JSON.stringify(como),'| golpes/min por bot',gg.toFixed(1),'levados/min',hh.toFixed(1))}
// um jogador mediano (força 0.6) contra 3 bots de cada patente: quantas ele vence? Deve cair de Bronze a Lenda Otto
console.log('vitórias de um jogador mediano:',B.ranqueado.map((f,i)=>{let v=0;const N=60;for(let k=0;k<N;k++){const J=mk(4);J.forEach((p,i)=>p.forca=i?f:.6);const w=SO.criarMundo({...SO.ranqMapas()[k%SO.ranqMapas().length],parelho:1,emotes:SO.RANQ_EMOTES,...SO.RANQ_ARENA},J);while(!w.fim&&w.t<300)w.passo(1/60);v+=J[0].vivo}return SO.PATENTES[i][0]+' '+Math.round(v/N*100)+'%'}).join(', '));
for(const m of SO.MAPAS.filter(m=>m.tipo!='bloco')){const r=roda(m,10,false,120);console.log(m.id.padEnd(7),r.w.corrida?'1o '+Math.min(...r.J.map(p=>p.chegou||999)).toFixed(0)+'s chegaram '+r.J.filter(p=>p.chegou).length+'/10':'fim '+r.t.toFixed(0)+'s',JSON.stringify(r.como))}
// regras fisicas
const J=mk(2);J[0].bot=false;J[1].bot=false;let w=SO.criarMundo({tipo:'bloco'},J);w.prox=1e9;let p=J[0],mx=0;p.ent.pulo=true;w.passo(1/60);p.ent.pulo=false;for(let i=0;i<60;i++){w.passo(1/60);mx=Math.max(mx,p.y)}console.log('altura do pulo',mx.toFixed(3));
p.z=2;p.y=0;const z0=p.z;for(let i=0;i<50;i++){w.passo(1/60);if(p.chao&&i>5)break}console.log('espuma andou',(p.z-z0).toFixed(2));
p.x=.2;p.ent.x=-1;for(let i=0;i<30&&p.vivo;i++)w.passo(1/60);console.log('laser eliminou',!p.vivo);
console.log(JSON.stringify(SO.mapaPorDescricao('x','vulcão difícil com martelos, lava e portas rachadas')));

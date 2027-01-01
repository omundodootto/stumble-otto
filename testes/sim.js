const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
const mk=n=>Array.from({length:n},(_,i)=>new SO.Jogador({nome:'b'+i}));
function roda(cfg,n,perf,max=300){const J=mk(n);const w=SO.criarMundo(cfg,J);if(perf){J[0].ia.erra=Infinity;J[0].ia.nivel=1}const P=J[0];let como={};while(!w.fim&&w.t<max){w.passo(1/60);for(const e of w.ev)if(e.t=='elim')como[e.como]=(como[e.como]||0)+1;w.ev=[]}return{t:w.t,J,w,como}}
const med=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const[nome,cfg,n]of[['normal',{tipo:'bloco'},8],['facil',{tipo:'bloco',facil:1},8],['ranq',{tipo:'bloco'},4],['evento',{tipo:'bloco'},32]]){
 const N=60,ts=[],viv=[];let pos=[];for(let i=0;i<N;i++){const r=roda(cfg,n,true);ts.push(r.t);pos.push(r.J[0].pos)}
 ts.sort((a,b)=>a-b);console.log(nome,'media',med(ts).toFixed(1),'mediana',ts[N/2].toFixed(1),'min',ts[0].toFixed(0),'max',ts[N-1].toFixed(0),'>50s',ts.filter(t=>t>50).length,'| perfeito venceu',pos.filter(p=>p==1).length+'/'+N)}
// bot perfeito sozinho: até onde vai?
let s=[];for(let i=0;i<12;i++){const J=mk(2);const w=SO.criarMundo({tipo:'bloco',emoteBots:false},J);J.forEach(p=>p.ia.erra=Infinity);while(!w.fim)w.passo(1/60);s.push(w.t|0)}console.log('bots muito bons, 1x1 dura',s.join(' '));
for(const m of SO.MAPAS.filter(m=>m.tipo!='bloco')){const r=roda(m,10,true,120);console.log(m.id.padEnd(7),r.w.corrida?'1o '+Math.min(...r.J.map(p=>p.chegou||999)).toFixed(0)+'s chegaram '+r.J.filter(p=>p.chegou).length+'/10':'fim '+r.t.toFixed(0)+'s',JSON.stringify(r.como))}
// regras fisicas
const J=mk(2);J[0].bot=false;J[1].bot=false;let w=SO.criarMundo({tipo:'bloco'},J);w.prox=1e9;let p=J[0],mx=0;p.ent.pulo=true;w.passo(1/60);p.ent.pulo=false;for(let i=0;i<60;i++){w.passo(1/60);mx=Math.max(mx,p.y)}console.log('altura do pulo',mx.toFixed(3));
p.z=2;p.y=0;const z0=p.z;for(let i=0;i<50;i++){w.passo(1/60);if(p.chao&&i>5)break}console.log('espuma andou',(p.z-z0).toFixed(2));
p.x=.2;p.ent.x=-1;for(let i=0;i<30&&p.vivo;i++)w.passo(1/60);console.log('laser eliminou',!p.vivo);
console.log(JSON.stringify(SO.mapaPorDescricao('x','vulcão difícil com martelos, lava e portas rachadas')));

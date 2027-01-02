// Cada nível é 25% melhor, e ninguém fica preso sem parar. node testes/niveis.js
const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
let ruim=0;const ok=(c,m)=>{console.log(c?'ok  ':'FALHOU',m);if(!c)ruim++},perto=(a,b)=>Math.abs(a-b)<.02;
const arena=n=>{const J=[0,1].map(i=>new SO.Jogador({nome:'b'+i,bot:false,nv:i?null:Object.fromEntries(SO.EMOTES.map(e=>[e.id,n]))})),w=SO.criarMundo({tipo:'bloco'},J);w.prox=1e9;w.passo(1/60);J[0].dir=Math.PI;J[0].x=J[1].x=4;J[0].z=12;J[1].z=10.5;return{w,a:J[0],b:J[1]}};
for(let n=1;n<=5;n++){const k=1+.25*(n-1);let r=arena(n);r.w.emote(r.a,'soco');ok(perto(Math.hypot(r.b.vx,r.b.vz),8*k)&&perto(r.a.cd,3/k),`nível ${n}: soquinho ${Math.hypot(r.b.vx,r.b.vz)}, recarga ${r.a.cd.toFixed(2)} s`);
 r=arena(n);r.w.emote(r.a,'rasteira');ok(perto(r.b.stun,1.1*k),'  rasteira '+r.b.stun.toFixed(2)+' s');r=arena(n);r.w.emote(r.a,'abraco');ok(perto(r.b.preso,1.3*k),'  abraço '+r.b.preso.toFixed(2)+' s');
 r=arena(n);r.a.z=15;r.b.z=15-6*k+.1;ok(r.w.mirado(r.a,'mochila')===r.b,'  mochila alcança '+6*k);r.b.z=15-6*k-.1;ok(!r.w.mirado(r.a,'mochila'),'  e não mais que isso');}
for(const id of['rasteira','raio','abraco']){const r=arena(5);let solto=0,N=0;for(let i=0;i<1200;i++){r.w.prox=1e9;r.a.x=r.b.x=4;r.a.z=12;r.b.z=10.5;r.a.preso=0;r.w.emote(r.a,id);r.w.passo(1/60);N++;if(!(r.b.stun>0||r.b.preso>0))solto++}ok(solto/N>.2,`${id} nível 5 sem parar: livre ${Math.round(solto/N*100)}% do tempo`)}
process.exitCode=ruim?1:0;

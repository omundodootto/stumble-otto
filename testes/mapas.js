// Todos os mapas só com bots: terminam, todo mundo consegue chegar nas corridas, a mesma semente dá o mesmo mapa e as regras dos sorteios valem. node testes/mapas.js
const fs=require('fs'),vm=require('vm');for(const f of['dados','motor','fases'])vm.runInThisContext(fs.readFileSync(__dirname+'/../jogo/js/'+f+'.js','utf8'),f);
let ruim=0;const ok=(c,m)=>{if(!c){ruim++;console.log('FALHOU',m)}},mk=n=>Array.from({length:n},(_,i)=>new SO.Jogador({nome:'b'+i}));
ok(SO.ranqMapas().map(m=>m.id).join()=='block,blockl,blocke','Ranqueado só com os três Block Dash');ok(SO.MAPAS[0].id=='block'&&SO.MAPAS.filter(m=>m.otto).length==10,'dez mapas do Otto, e o Evento usa o Classic');ok(new Set(SO.MAPAS.map(m=>m.id)).size==SO.MAPAS.length,'ids repetidos');
for(const m of SO.MAPAS){ok(SO.TEMAS[m.tema],'tema '+m.id);ok(m.tipo!='corrida'||m.p.every(x=>SO.PEDACOS.includes(x)),'pedaço '+m.id);
 const ts=[];for(const[n,ex]of[[m.tipo=='bloco'?8:10,{}],...(m.id=='block'?[[11,{largura:20,forca:SO.BOTS.evento}]]:[])])for(let k=0;k<6;k++){const J=mk(n),w=SO.criarMundo({...m,...ex,facil:!ex.forca,emotes:SO.EMOTES.map(e=>e.id)},J);while(!w.fim&&w.t<300){w.passo(1/60);w.ev=[]}ts.push(w.t);ok(w.fim&&w.t<290,'acaba '+m.id+' '+w.t);if(w.corrida)ok(J.every(p=>p.chegou),'todos chegam '+m.id)}
 const foto=()=>{const w=SO.criarMundo({...m,semente:'abc'},mk(2).map(p=>(p.bot=false,p.vivo=true,p)));for(let i=0;i<1200;i++){w.t+=1/60;w.atualizar(1/60);w.ev=[]}return JSON.stringify([w.solidos.map(s=>[s.x0,s.x1,s.y0,s.y1,s.z0,s.z1,!!s.off,!!s.rachado,!!s.falso]),w.perigos.map(g=>[g.a,g.z,g.b]),w.zonas])};ok(foto()==foto(),'mesma semente, mesmo mapa '+m.id);
 console.log(m.id.padEnd(12),ts.map(t=>t.toFixed(0)).join(' '))}
console.log(ruim?'FALHOU '+ruim:'tudo certo');process.exitCode=ruim?1:0;

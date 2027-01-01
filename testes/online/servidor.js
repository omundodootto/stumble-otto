const http=require('http'),fs=require('fs'),path=require('path'),{Aedes}=require('aedes'),ws=require('ws');const A=Aedes||require('aedes');
const {createWebSocketStream}=ws;
for(const port of [9001,9002]){const b=new A();const h=http.createServer();new ws.Server({server:h,handleProtocols:()=>'mqtt'}).on('connection',c=>{const s=createWebSocketStream(c);s.on('error',()=>{});b.handle(s)});h.listen(port);b.on('clientError',(c,e)=>console.log('ERRO',e.message));b.on('connectionError',(c,e)=>console.log('ERROC',e.message))}
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
http.createServer((q,r)=>{let p=path.join(process.argv[2],decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(9000);

/* Nos testes o jogador já tem um time escolhido, para a pergunta "Qual é seu time?" não parar o resto (ela é testada em meutime.js) */
exports.comTime=async(c,time='gremio')=>{await c.addInitScript(t=>{const k='stumbleOtto.v1',s=JSON.parse(localStorage.getItem(k)||'{}');if(!s.time){s.time=t;localStorage.setItem(k,JSON.stringify(s))}},time);return c};

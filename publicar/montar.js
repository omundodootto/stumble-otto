/* Monta a página da internet: node publicar/montar.js <pasta-de-saida> <endereço do site, com / no fim>
   Copia jogo/, carimba uma versão nova em cada arquivo e grava versao.json, que os jogos abertos conferem. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [, , saida, site] = process.argv; if (!saida || !/^https?:\/\/.+\/$/.test(site || '')) { console.error('Uso: node publicar/montar.js <pasta> <https://endereco/>'); process.exit(1); }
const jogo = path.join(__dirname, '../jogo'), h = crypto.createHash('sha256');
const lista = (d, b = '') => fs.readdirSync(d, { withFileTypes: true }).sort((a, c) => a.name < c.name ? -1 : 1).flatMap(f => f.isDirectory() ? lista(path.join(d, f.name), b + f.name + '/') : [b + f.name]);
const copiar = (de, para) => { fs.mkdirSync(path.dirname(para), { recursive: true }); fs.writeFileSync(para, fs.readFileSync(de)); };
for (const f of lista(jogo)) { h.update(f).update(fs.readFileSync(path.join(jogo, f))); copiar(path.join(jogo, f), path.join(saida, f)); }
for (const f of ['icone.png', 'previa.jpg']) { const o = path.join(__dirname, f); h.update(fs.readFileSync(o)); copiar(o, path.join(saida, f)); }
const v = h.digest('hex').slice(0, 10);
let t = fs.readFileSync(path.join(jogo, 'index.html'), 'utf8');
t = t.replace(/<meta name="claude:search"[^>]*>\n?/, '').replace(/(src|href)="((?:js|css|lib)\/[^"]+)"/g, `$1="$2?v=${v}"`);
const desc = 'Pule, dê dash e seja o último de pé. Jogue direto no navegador, sem baixar nada.';
t = t.replace('</head>', `<meta name="description" content="${desc}">
<meta property="og:type" content="website"><meta property="og:title" content="Stumble Otto"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${site}"><meta property="og:image" content="${site}previa.jpg?v=${v}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icone.png"><link rel="apple-touch-icon" href="icone.png"><meta name="apple-mobile-web-app-title" content="Stumble Otto">
<script>window.SO_VERSAO = '${v}';</script>
</head>`);
fs.writeFileSync(path.join(saida, 'index.html'), t);
fs.writeFileSync(path.join(saida, 'versao.json'), JSON.stringify({ v }));
fs.writeFileSync(path.join(saida, '.nojekyll'), '');
console.log('versão', v);

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const encode=(data,mime)=>'data:'+mime+';base64,'+Buffer.from(data).toString('base64');
const js=source=>encode(source,'text/javascript');
const mime={'.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.hdr':'application/octet-stream'};
const asset=name=>encode(fs.readFileSync(path.join(root,name)),mime[path.extname(name)]);
const vendor='assets/vendor/';
const core=js(read(vendor+'three.core.min.js'));
const engine=js(read(vendor+'three.module.min.js').replaceAll('./three.core.min.js',core));
const hdr=js(read(vendor+'HDRLoader.js').replaceAll('./three.module.min.js',engine));
const plan=js(read('implantacao.js'));
const surfaces=js(read('site-surfaces.js')
 .replace('./assets/vendor/polygon-clipping.js',js(read(vendor+'polygon-clipping.js')))
 .replace('./implantacao.js',plan));
const scene=js(read('scene.js')
 .replace('./assets/vendor/three.module.min.js',engine)
 .replace('./assets/vendor/HDRLoader.js',hdr)
 .replace('./site-surfaces.js',surfaces)
 .replace('./implantacao.js',plan)
 .replace(/'(assets\/pbr\/[^']+)'/g,(_,name)=>"'"+asset(name)+"'"));
const app=read('app.js').replace('./scene.js',scene);
const css=read('styles.css').replace(/url\('(assets\/[^']+)'\)/g,(_,name)=>"url('"+asset(name)+"')");
const licenseFiles=[vendor+'THREE-LICENSE.txt',vendor+'POLYGON-CLIPPING-LICENSE.md','assets/fonts/Manrope-OFL.txt','assets/fonts/Cormorant-OFL.txt','assets/pbr/SOURCES.json'];
const licenses=licenseFiles.map(name=>name+'\n'+read(name)).join('\n\n').replaceAll('-->','-- >');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="app.js"></script>',()=>'<script type="module">'+app+'</script>')
 .replace(/(src|href)="(assets\/[^"]+)"/g,(_,attr,name)=>attr+'="'+asset(name)+'"')
 .replace('</body>',()=>'<\!-- LICENÇAS E FONTES\n'+licenses+'\n-->\n</body>');
const output=process.argv[2]??path.join(root,'Condominio-Vereda.html');
fs.writeFileSync(output,html);
console.log(path.basename(output), (Buffer.byteLength(html)/1024/1024).toFixed(1)+' MiB');

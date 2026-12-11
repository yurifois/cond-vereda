import { copyFileSync, cpSync, mkdirSync } from 'node:fs';

const fromRoot = name => new URL(name, import.meta.url);
mkdirSync(fromRoot('dist/'), {recursive:true});
for(const name of ['index.html', 'styles.css', 'app.js', 'scene.js', 'implantacao.js', 'site-surfaces.js']){
 copyFileSync(fromRoot(name), fromRoot('dist/'+name));
}
cpSync(fromRoot('assets/'), fromRoot('dist/assets/'), {recursive:true});

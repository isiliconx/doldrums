import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
const base=new URL('.',import.meta.url);
const read=(p)=>readFileSync(new URL(p,base),'utf8');
const js=['core.js','desk.js','ship.js','storm.js','viewer.js'].map(read).join('\n;\n').replace(/<\/script/gi,'<\\/script');
const doc=read('scene.html').replace('/*__THREE__*/',()=>read('vendor/three.min.js')).replace('/*__MAIN__*/',()=>js);
const path=fileURLToPath(new URL('The-Doldrums.html',base)); writeFileSync(path,doc);
console.log(path);
if(process.argv.includes('--open')){
 const tool=process.platform==='darwin'?'open':process.platform==='win32'?'explorer':'xdg-open';
 const child=spawn(tool,[process.platform==='win32'?path:pathToFileURL(path).href],{detached:true,stdio:'ignore'});
 child.on('error',()=>console.log('Open the generated HTML in your browser.'));child.unref();
}

// Copy only pinned, public PDF.js text-extraction assets into a dedicated static directory.
import {execFileSync} from 'node:child_process';
import {cpSync,mkdirSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const dir=fileURLToPath(new URL('.',import.meta.url)),version='6.5.438';
const dependencyDir=join(dir,'pdf-reader-package'),pkg=join(dependencyDir,'node_modules','pdfjs-dist');
const installed=()=>{try{return JSON.parse(readFileSync(join(pkg,'package.json'),'utf8')).version===version;}catch{return false;}};
if(!installed())execFileSync('npm',['install','--prefix',dependencyDir,'--no-package-lock','--ignore-scripts','--omit=optional'],{cwd:dir,stdio:'inherit'});
if(!installed())throw Error('Unexpected PDF.js version');
const dest=join(dir,'document-assets','social','document-assets','pdfjs');mkdirSync(dest,{recursive:true});
cpSync(join(dir,'document-extract.mjs'),join(dest,'..','document-extract.mjs'));
for(const name of ['pdf.mjs','pdf.worker.mjs'])cpSync(join(pkg,'legacy','build',name),join(dest,name));
for(const name of ['cmaps','standard_fonts','LICENSE'])cpSync(join(pkg,name),join(dest,name),{recursive:true});
console.log('ASTER static PDF reader assets built: '+version);

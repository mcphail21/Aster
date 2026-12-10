import {readFileSync} from 'node:fs';
async function testHtml(html){
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);if(scripts.length!==12)throw Error('Expected 12 inline scripts');
 for(const s of scripts)new Function(s);
 const results=[],assert=(v,n)=>{if(!v)throw Error('FAIL '+n);results.push(n);};
 class Node{constructor(){this.style={};this.dataset={};this.children=[];this.value='';this.hidden=false;this.files=[];this.textContent='';this.scrollHeight=46;}append(...c){this.children.push(...c);}addEventListener(){}setAttribute(){}removeAttribute(){}focus(){}click(){}remove(){}querySelector(){return new Node();}}
 const nodes=new Map(),storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id);},createElement:()=>new Node(),querySelectorAll:()=>[],head:new Node(),body:new Node()};
 const root={document,localStorage,location:{protocol:'http:'},navigator:{},confirm:()=>true,alert:()=>{},module:undefined};root.globalThis=root;root.window=root;
 const api=new Function('root','with(root){\n'+scripts.join('\n')+'\nreturn {enhancedAsk,send,engine,memoryArchive,learning,history:()=>history};\n}')(root);
 assert(root.AsterWorkbench.benchmark().passed===8,'deterministic benchmark');
 assert((await api.enhancedAsk('calculate 2 + 3 * 4')).text==='14','arithmetic');
 const stat=await api.enhancedAsk('lab stats: [1,2,3,4]');assert(JSON.parse(stat.download.text).mean===2.5,'chat stats command');
 const reg=await api.enhancedAsk('lab regression: {"x":[1,2,3],"y":[2,4,6]}');assert(JSON.parse(reg.download.text).slope===2,'chat regression');
 const sim=await api.enhancedAsk('lab simulate: {"p":0.5,"n":10,"trials":100,"seed":42}');assert(JSON.parse(sim.download.text).expected===5,'chat simulation');
 const data=await api.enhancedAsk('lab csv: a,b\n1,x\n3,y');assert(JSON.parse(data.download.text).columns[0].stats.mean===2,'chat CSV');
 await api.send('lab stats: [10,20]');assert(api.history().at(-1).text.includes('15'),'full send path');
 assert(api.memoryArchive.rows.length===1,'automatic archive');
 assert((await api.enhancedAsk('search history: stats')).text.includes('lab stats'),'archive search');
 api.memoryArchive.approve('What is 2+2?','4');const exp=await api.enhancedAsk('export training data');assert(JSON.parse(exp.download.text.trim()).messages[1].content==='4','training export');
 assert((await api.enhancedAsk('propose upgrade: improve accuracy')).download.name==='aster-upgrade-proposal.json','proposal export');
 assert((await api.enhancedAsk('reason: compare options')).text.includes('Activate'),'model unavailable guard');
 let calls=0;api.engine.cloud={generate:async()=>['Draft answer','Review identifies weakness','Revised answer'][calls++%3],model:'mock/free',calls:0};api.engine.advanced=true;
 const reason=await api.enhancedAsk('reason: compare options');assert(reason.text==='Revised answer'&&reason.reasoningCalls===3,'reasoning specialists');
 calls=0;assert(await api.engine.compose('Compare two options')==='Revised answer'&&calls===3,'automatic reasoning');
 assert((await api.enhancedAsk('workbench')).text.includes('No live')||(await api.enhancedAsk('workbench')).text.includes('no live'),'disclosure');
 assert(!root.AsterReason.validRefs('invented [9]',1),'citation range');
 assert((await api.enhancedAsk('Can you learn and improve yourself?')).text.includes('Yes, within limits'),'learning capabilities');await api.send('Can you learn and improve yourself?');assert((await api.enhancedAsk('What do you need to be able to do this?')).text.includes('external GPU compute'),'learning follow-up');assert(api.engine.generationError(Error('No text returned')).startsWith('Cloud AI generation failed:'),'correct cloud error');api.engine.cloud=null;assert(api.engine.generationError(Error('No text returned')).startsWith('Local generation failed:'),'correct local error');return {scripts:scripts.length,passed:results.length,results};
}

const result=await testHtml(readFileSync(new URL('./index.html',import.meta.url),'utf8'));
console.log(JSON.stringify(result,null,2));

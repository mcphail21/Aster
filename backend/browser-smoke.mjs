// Real browser smoke tests against the production worker with isolated, in-memory storage.
// No production credentials, provider calls or user data are used.
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {deflateRawSync} from 'node:zlib';
import {chromium,webkit} from 'playwright';
import {makeWorker,Quota} from './worker.mjs';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
const origin='https://aster-browser.test';
const codes={owner:'browser-owner-invite-01234567890123456789',friend:'browser-friend-invite-01234567890123456789'};
// Small synthetic Office archives and text-layer PDF; no personal data.
function zipFixture(entries){
 let offset=0;const parts=[],directory=[];
 function crc32(buf){let crc=0xffffffff;for(const b of buf){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
 for(const [path,value] of Object.entries(entries)){
  const name=Buffer.from(path),plain=Buffer.from(value),packed=deflateRawSync(plain),crc=crc32(plain);
  const head=Buffer.alloc(30);head.writeUInt32LE(0x04034b50);head.writeUInt16LE(20,4);head.writeUInt16LE(8,8);head.writeUInt32LE(crc,14);head.writeUInt32LE(packed.length,18);head.writeUInt32LE(plain.length,22);head.writeUInt16LE(name.length,26);
  const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(8,10);central.writeUInt32LE(crc,16);central.writeUInt32LE(packed.length,20);central.writeUInt32LE(plain.length,24);central.writeUInt16LE(name.length,28);central.writeUInt32LE(offset,42);
  parts.push(head,name,packed);directory.push(central,name);offset+=head.length+name.length+packed.length;
 }
 const central=Buffer.concat(directory),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(Object.keys(entries).length,8);end.writeUInt16LE(Object.keys(entries).length,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...parts,central,end]);
}
const word=zipFixture({'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Word smoke text</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Table item</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>42</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>'});
const excel=zipFixture({'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Budget" sheetId="1" r:id="rId1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>','xl/sharedStrings.xml':'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><si><t>Rent</t></si></sst>','xl/worksheets/sheet1.xml':'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1"><v>1200</v></c><c r="C1"><f>B1*2</f><v>2400</v></c></row></sheetData></worksheet>'});
function pdfFixture(){
 const stream='BT /F1 18 Tf 72 720 Td (PDF smoke text) Tj ET\n',objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];let out='%PDF-1.4\n',offsets=[0];objects.forEach((object,i)=>{offsets.push(Buffer.byteLength(out));out+=(i+1)+' 0 obj\n'+object+'\nendobj\n';});const start=Buffer.byteLength(out);out+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';return Buffer.from(out);
}
const selected=process.env.ASTER_BROWSER||'all';
let passed=0;
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 if(selected!=='all'&&selected!==name)continue;
 const objects=new Map();
 function instance(key){
  if(!objects.has(key)){
   const map=new Map();
   let queue=Promise.resolve();
   const storage={transaction(fn){const run=queue.then(()=>fn({get:async k=>structuredClone(map.get(k)),put:async(k,v)=>{map.set(k,structuredClone(v));},delete:async k=>map.delete(k),list:async({prefix=''}={})=>new Map([...map].filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k,structuredClone(v)]))}));queue=run.catch(()=>{});return run;}};
   objects.set(key,new Quota({storage}));
  }
  return objects.get(key);
 }
 const env={ENABLED:'true',OPENROUTER_API_KEY:'mock',BETA_CODES:JSON.stringify(codes),QUOTA:{idFromName:x=>x,get:x=>({fetch:(url,opts)=>instance(x).fetch(new Request(url,opts))})}};
 env.DOCUMENT_ASSETS={fetch:async req=>{const path=new URL(req.url).pathname;if((path!=='/social/document-assets/document-extract.mjs'&&!/^\/social\/document-assets\/pdfjs\/[a-zA-Z0-9_./-]+$/.test(path))||path.includes('..'))return new Response('Not found',{status:404});try{const data=await readFile(new URL('./document-assets'+path,import.meta.url));return new Response(data,{headers:{'Content-Type':path.endsWith('.mjs')?'text/javascript':'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; worker-src 'self'"}});}catch{return new Response('Not found',{status:404});}}};
 let providerCalls=0;
 const worker=makeWorker(async()=>{providerCalls++;return new Response(JSON.stringify({model:'mock/free',choices:[{message:{content:'Browser test AI reply.'},finish_reason:'stop'}]}),{headers:{'Content-Type':'application/json'}});},async()=>{throw Error('External requests are not permitted in smoke tests.');});
 async function fixture(op,data={},cookie=''){
  const r=await worker.fetch(new Request(origin+'/social/api',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({...data,op})}),env);
  const body=await r.json();
  assert.equal(r.status,200,op+': '+JSON.stringify(body));
  return {body,cookie:r.headers.get('Set-Cookie')?.split(';')[0]};
 }
 const owner=(await fixture('login',{invite:codes.owner,adult:true,agree:true})).cookie;
 const friend=(await fixture('login',{invite:codes.friend,adult:true,agree:true})).cookie;
 await fixture('profileSave',{name:'Browser Owner',bio:'',links:[{platform:'Facebook',url:'https://www.facebook.com/aster.test'},{platform:'Instagram',url:'https://www.instagram.com/aster.test/'},{platform:'X',url:'https://x.com/aster_test'}],visible:true},owner);
 await fixture('profileSave',{name:'Browser Friend',bio:'',links:[],visible:true},friend);
 await fixture('friendRequest',{username:'friend'},owner);
 await fixture('friendAccept',{username:'owner'},friend);
 await fixture('personalConsent',{allow:true},owner);
 await fixture('intelligenceSettings',{planner:true,memory:true},owner);
 const group=(await fixture('create',{name:'Browser group'},owner)).body.group;
 await fixture('join',{invite:group.invite},friend);
 const browser=await engine.launch({headless:true});
 const errors=[];
 try{
  async function userPage(cookie){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,timezoneId:'Europe/London',reducedMotion:'reduce',serviceWorkers:'block'});
   const i=cookie.indexOf('=');
   await ctx.addCookies([{name:cookie.slice(0,i),value:cookie.slice(i+1),url:origin,secure:true,httpOnly:true,sameSite:'Strict'}]);
   await ctx.route('**/*',async route=>{
    const request=route.request();
    if(!request.url().startsWith(origin+'/'))return route.abort();
    const headers=await request.allHeaders();
    // Intercepted WebKit requests may omit browser-managed Cookie headers.
    // Forward only the cookies actually present in this isolated browser context.
    if(request.url().startsWith(origin+'/social/api')){const jar=await ctx.cookies(request.url());const session=jar.find(c=>c.name===cookie.slice(0,i));if(session)headers.cookie=session.name+'='+session.value;}
    const method=request.method();
    const body=request.postDataBuffer();
    const response=await worker.fetch(new Request(request.url(),{method,headers,...(method==='GET'||method==='HEAD'?{}:{body})}),env);
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
   });
   const page=await ctx.newPage();
   page.on('pageerror',e=>errors.push(name+': '+e.message+' '+(e.stack||'')));
   return page;
  }
  const a=await userPage(owner),b=await userPage(friend);
  const idle=p=>p.waitForFunction(()=>document.getElementById('workStatus').hidden,undefined,{timeout:15000});
  async function load(p,view){if(p.url().startsWith(origin+'/'))await p.waitForLoadState('networkidle');await p.goto(origin+'/social?view='+view);await p.locator('html[data-aster-ready=true]').waitFor({state:'attached'});await p.locator('#'+view).waitFor({state:'visible'});await idle(p);}
  async function click(p,selector){await p.locator(selector).click();await idle(p);}
  async function contains(p,selector,value){await p.waitForFunction(({selector,value})=>document.querySelector(selector)?.textContent.includes(value),{selector,value},{timeout:15000});}
  async function fits(p,label){
   const width=await p.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
   assert.ok(width.document<=width.viewport+2,label+' horizontal overflow: '+JSON.stringify(width));
  }
  // Simulate unavailable optional document assets at startup. Social and Planner navigation must still work.
  let documentRequests=0;
  await a.route('**/social/document-assets/**',async route=>{documentRequests++;await route.abort();});
  await load(a,'home');await fits(a,'home');
  await a.waitForFunction(()=>['#t3HomeEmblem','.t3-header-wordmark','.t3-nav-emblem'].every(s=>{const el=document.querySelector(s);return el?.complete&&el.naturalWidth>0;}));
  await contains(a,'#t3MembershipLabel','TRIN3OS FOUNDER');
  await a.waitForFunction(()=>document.getElementById('t3HomeBrand').dataset.artReady==='true');
  const brandType=await a.evaluate(()=>({font:getComputedStyle(document.body).fontFamily,formSize:getComputedStyle(document.getElementById('t3HomeQuestion')).fontSize,heading:getComputedStyle(document.querySelector('#feed .feed-heading h2')).fontWeight,aiAlpha:document.getElementById('t3AIEmblem').src.startsWith('data:image/png;')}));
  assert.ok(brandType.font.includes('system-ui'));assert.equal(brandType.formSize,'16px');assert.equal(brandType.heading,'700');assert.ok(brandType.aiAlpha,'AI emblem should reuse the transparent original artwork');
  const artwork=await a.locator('#t3HomeEmblem').evaluate(el=>{const style=getComputedStyle(el),r=el.getBoundingClientRect();return {blend:style.mixBlendMode,mask:style.maskImage||style.webkitMaskImage,ratio:r.width/r.height,original:el.naturalWidth/el.naturalHeight,stage:el.parentElement.className};});
  assert.equal(artwork.blend,'normal');assert.equal(artwork.mask,'none');assert.ok(Math.abs(artwork.ratio-artwork.original)<0.04,'Logo aspect ratio distorted');assert.equal(artwork.stage,'t3-home-brand');

  // Regression: actual header element bounds, including minimum mobile control widths.
  for(const width of [320,390,430]){
   await a.setViewportSize({width,height:844});
   const bounds=await a.evaluate(()=>Object.fromEntries(['headerAvatar','homeProfileMenu','homeSearch','homeInbox'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}];})));
   assert.ok(Math.abs(bounds.headerAvatar.w-bounds.headerAvatar.h)<1,'Profile avatar must be square before circular clipping');
   assert.ok(bounds.homeSearch.w>=44&&bounds.homeInbox.w>=44,'Header controls need 44px tap targets');
   assert.ok(bounds.homeSearch.right<=bounds.homeInbox.x+0.5,'Search and notifications overlap');
   assert.ok(bounds.homeInbox.right<=width,'Notifications outside viewport');
   await fits(a,'header at '+width);
  }
  await a.setViewportSize({width:390,height:844});
  await click(a,'[data-tab="feed"]');await click(a,'#t3Hub');
  await a.locator('#personal').waitFor({state:'visible'});
  assert.equal(await a.locator('#profileDrawer').isVisible(),false,'Centre emblem must open AI, not sidebar');
  assert.equal(await a.locator('.chrome-nav').isVisible(),true,'AI navigation disappeared');
  assert.equal(await a.locator('[data-tab="personal"]').getAttribute('aria-pressed'),'true');
  const position=await a.evaluate(()=>({composer:document.getElementById('personalForm').getBoundingClientRect().bottom,hub:document.getElementById('t3Hub').querySelector('img').getBoundingClientRect().top}));
  assert.ok(position.composer<=position.hub+1,'AI composer overlaps centre navigation: '+JSON.stringify(position));
  assert.equal(await a.locator('#personalForm #intelligenceRequest').count(),0);
  assert.equal(await a.locator('#intelligenceRequest').isVisible(),false);
  const composerHeight=await a.locator('#personalForm').evaluate(el=>el.getBoundingClientRect().height);
  assert.ok(composerHeight<100,'Collapsed AI composer is too tall: '+composerHeight);
  await click(a,'#aiOptions>summary');await click(a,'#t3RequestOpen');
  await a.locator('#intelligenceRequest[open]').waitFor({state:'visible'});
  assert.equal(await a.locator('#intelligenceAnswerMode').inputValue(),'auto');
  assert.equal(await a.locator('#intelligencePlannerContext').isVisible(),false);
  await a.locator('#intelligenceAnswerMode').selectOption('quick');
  await click(a,'#t3RequestExtra>summary');
  assert.equal(await a.locator('#intelligencePlannerContext').isVisible(),true);
  assert.equal(await a.locator('#intelligencePlannerContext').isChecked(),false);
  assert.equal(await a.locator('#intelligenceResearchConsent').isChecked(),false);
  await a.locator('#intelligenceAnswerMode').selectOption('auto');
  await click(a,'#t3RequestClose');
  assert.equal(await a.locator('#intelligenceRequest').isVisible(),false);
  assert.equal(await a.locator('#personalForm').isVisible(),true);
  assert.ok(Math.abs(await a.locator('#personalForm').evaluate(el=>el.getBoundingClientRect().height)-composerHeight)<2,'Dialog changed composer layout');

  await click(a,'[data-tab="inbox"]');await a.locator('#inbox').waitFor({state:'visible'});
  assert.equal(await a.locator('[data-tab="inbox"]').getAttribute('aria-pressed'),'true');
  await contains(a,'[data-tab="inbox"]','Messages');
  await click(a,'#t3Hub');await a.locator('#personal').waitFor({state:'visible'});
  assert.equal(await a.locator('#profileDrawer').isVisible(),false);
  await click(a,'[data-tab="home"]');await a.locator('#home').waitFor({state:'visible'});

  assert.deepEqual(await a.locator('.t3-quick-grid button:visible').evaluateAll(nodes=>nodes.map(n=>n.id).sort()),['focusAI','homePlanner','t3Create','t3Discover','t3Home'].sort());
  assert.deepEqual(await a.locator('.chrome-primary>button').evaluateAll(nodes=>nodes.map(n=>n.dataset.tab||n.id)),['home','feed','personal','inbox','profile']);
  await a.locator('#t3HomeEmblem').waitFor({state:'visible'});
  const geom=await a.locator('.t3-quick-grid button:visible').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.id,{x:n.offsetLeft,y:n.offsetTop,w:n.offsetWidth}])));
  assert.equal(geom.t3Home.y,geom.t3Discover.y);assert.equal(geom.t3Home.y,geom.t3Create.y);assert.equal(geom.homePlanner.y,geom.focusAI.y);assert.ok(geom.homePlanner.y>geom.t3Home.y);

  await click(a,'#t3Discover');await a.locator('#feed').waitFor({state:'visible'});await fits(a,'cinematic feed');
  await click(a,'[data-tab="home"]');

  await click(a,'#homeProfileMenu');await click(a,'[data-drawer="inbox"]');await a.locator('#inbox').waitFor({state:'visible'});
  await click(a,'[data-tab="home"]');await a.locator('#home').waitFor({state:'visible'});
  await click(a,'#homePlanner');await a.locator('#planner').waitFor({state:'visible'});
  await click(a,'[data-tab="home"]');await a.locator('#home').waitFor({state:'visible'});
  assert.equal(documentRequests,0,'Optional document parser must not load during startup or navigation');
  assert.deepEqual(errors,[]);
  await a.unroute('**/social/document-assets/**');
  // Social Orbits use local brand vectors with accessible external links.
  await load(a,'home');await click(a,'#homeProfileMenu');await click(a,'[data-drawer="profile"]');
  await a.locator('#profileOrbit .orbit-brand').first().waitFor({state:'visible'});
  await contains(a,'#orbitMembership','TRIN3OS Founder');assert.equal(await a.locator('#profileOrbit .member-constellation').count(),4);
  assert.equal(await a.locator('#profileOrbit .orbit-node .orbit-brand path').count(),3);
  const orbitMarks=await a.locator('#profileOrbit .orbit-node').evaluateAll(nodes=>nodes.map(n=>({label:n.getAttribute('aria-label'),href:n.getAttribute('href'),target:n.target,rel:n.rel,path:n.querySelector('svg path').getAttribute('d'),width:n.querySelector('svg').getBoundingClientRect().width,nodeWidth:n.getBoundingClientRect().width})));
  assert.equal(new Set(orbitMarks.map(m=>m.path)).size,3);
  for(const m of orbitMarks){assert.ok(m.label.includes('external link'));assert.equal(m.target,'_blank');assert.ok(m.rel.includes('noopener'));assert.ok(m.href.startsWith('https://'));assert.ok(m.width>0&&m.width<m.nodeWidth);}
  assert.ok(orbitMarks.some(m=>m.href==='https://x.com/aster_test'));
  await fits(a,'Social Orbits brand icons');
  // Social planets remain accessible links while orbiting. Motion is opt-in to system preferences.
  const track=a.locator('#profileOrbit .t3-orbit-track'),firstPlanet=a.locator('#profileOrbit .orbit-node').first();
  const orbitStyle=()=>track.evaluate(el=>({name:getComputedStyle(el).animationName,state:getComputedStyle(el).animationPlayState,duration:getComputedStyle(el).animationDuration}));
  assert.equal((await orbitStyle()).name,'none');
  await a.emulateMedia({reducedMotion:'no-preference'});
  assert.equal((await orbitStyle()).name,'t3OrbitClockwise');assert.equal((await orbitStyle()).duration,'120s');
  const sample=()=>a.evaluate(()=>{const root=document.getElementById('profileOrbit'),track=root.querySelector('.t3-orbit-track'),node=track.querySelector('.orbit-node'),avatar=root.querySelector('.orbit-avatar');const m=new DOMMatrix(getComputedStyle(track).transform),n=new DOMMatrix(getComputedStyle(node).transform),r=m.multiply(n),p=node.getBoundingClientRect(),v=avatar.getBoundingClientRect(),o=root.getBoundingClientRect();return {x:p.x+p.width/2-o.x,y:p.y+p.height/2-o.y,ax:v.x+v.width/2-o.x,ay:v.y+v.height/2-o.y,cx:o.width/2,cy:o.height/2,upright:Math.abs(r.b)+Math.abs(r.c),width:p.width};});
  const before=await sample();await a.waitForFunction(({x,y})=>{const r=document.querySelector('#profileOrbit .orbit-node').getBoundingClientRect(),o=document.getElementById('profileOrbit').getBoundingClientRect();return Math.hypot(r.x+r.width/2-o.x-x,r.y+r.height/2-o.y-y)>1.5;},before,{timeout:4000});
  const after=await sample();assert.ok(Math.hypot(after.ax-after.cx,after.ay-after.cy)<1&&Math.hypot(before.ax-before.cx,before.ay-before.cy)<1,'Avatar not stationary at orbit centre: '+JSON.stringify({before,after}));assert.ok(after.upright<.05,'Social icon rotated away from upright');assert.ok(after.width>=43.5,'Social icon tap target too small');
  const durations=await a.locator('#profileOrbit .t3-orbit-ring').evaluateAll(els=>els.map(el=>getComputedStyle(el).animationDuration));assert.equal(new Set(durations).size,4);
  await firstPlanet.dispatchEvent('pointerdown');assert.equal((await orbitStyle()).state,'paused');
  await firstPlanet.dispatchEvent('pointerup');assert.equal((await orbitStyle()).state,'running');
  await click(a,'#t3OrbitPause');assert.equal((await orbitStyle()).state,'paused');assert.equal(await a.locator('#t3OrbitPause').getAttribute('aria-pressed'),'true');
  await click(a,'#t3OrbitPause');assert.equal((await orbitStyle()).state,'running');
  // Capture a real tap without opening the external test website.
  await firstPlanet.evaluate(el=>el.addEventListener('click',e=>{e.preventDefault();el.dataset.testTapped=el.href;},{once:true}));
  await firstPlanet.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));const target=await firstPlanet.boundingBox();await a.touchscreen.tap(target.x+target.width/2,target.y+target.height/2);
  assert.equal(await firstPlanet.getAttribute('data-test-tapped'),'https://www.facebook.com/aster.test');
  await a.emulateMedia({reducedMotion:'reduce'});assert.equal((await orbitStyle()).name,'none');
  await fits(a,'Animated Social Orbits');


  await load(a,'home');await fits(a,'home');
  await click(a,'#homeProfileMenu');await a.locator('#profileDrawer').waitFor({state:'visible'});
  await click(a,'[data-drawer="membership"]');await a.locator('#membershipDetails[open]').waitFor({state:'visible'});
  await fits(a,'membership comparison');
  assert.equal(await a.locator('#membershipDetails .plan-card').count(),4);
  assert.equal(await a.locator('#membershipDetails .plan-example').count(),4);
  await contains(a,'#membershipDetails','What does better AI mean for you?');
  await contains(a,'#membershipDetails','£9.99');await contains(a,'#membershipDetails','£19.99');await contains(a,'#membershipDetails','£39.99');
  await contains(a,'#membershipDetails','All social features remain free.');
  await contains(a,'#membershipDetails','not services currently on sale');
  assert.equal(await a.locator('body').getAttribute('data-membership-style'),'founder');
  await a.locator('#membershipAppearance').selectOption('max');
  await contains(a,'#planRadianceCrest','Preview · Max');
  assert.equal(await a.locator('#planRadianceCrest svg ellipse').count(),3);
  assert.equal(await a.locator('#aiRadianceCrest svg ellipse').count(),3);
  assert.equal(await a.locator('#homeRadianceCrest svg ellipse').count(),3);
  const maxGlow=await a.locator('body').evaluate(el=>getComputedStyle(el).getPropertyValue('--member-glow').trim());
  await a.locator('#membershipAppearance').selectOption('pro');
  assert.equal(await a.locator('#planRadianceCrest svg ellipse').count(),2);
  await a.locator('#membershipAppearance').selectOption('premium');
  assert.equal(await a.locator('#planRadianceCrest svg ellipse').count(),1);
  assert.notEqual(await a.locator('body').evaluate(el=>getComputedStyle(el).getPropertyValue('--member-glow').trim()),maxGlow);
  await a.locator('#membershipAppearance').selectOption('max');
  assert.equal(await a.locator('body').getAttribute('data-membership-style'),'max');
  await contains(a,'#membershipAppearanceNote','No change to your membership');
  await contains(a,'#planCurrent','TRIN3OS Founder · complimentary access');
  await click(a,'[data-tab="home"]');
  assert.equal(await a.locator('body').getAttribute('data-membership-style'),'max');
  await click(a,'#homeProfileMenu');await a.locator('#profileDrawer').waitFor({state:'visible'});
  await contains(a,'#drawerMembership','TRIN3OS Founder');
  await click(a,'[data-drawer="membership"]');
  await a.locator('#membershipAppearance').selectOption('actual');
  assert.equal(await a.locator('body').getAttribute('data-membership-style'),'founder');
  await fits(a,'Radiance appearance options');
  await load(a,'home');await click(a,'#homeProfileMenu');await click(a,'[data-drawer="operator"]');
  await a.locator('#operatorDetails').waitFor({state:'visible'});
  await a.locator('#t3FounderTiles').waitFor({state:'visible'});await click(a,'[data-founder-jump="analytics"]');await click(a,'#loadOperatorStats');await contains(a,'#operatorStats','Free provider attempts');await click(a,'[data-founder-view="centre"]');await click(a,'[data-founder-jump="controls"]');
  await contains(a,'#founderPaidAI','Pause paid AI');
  a.once('dialog',d=>d.accept());await click(a,'#founderPaidAI');await contains(a,'#founderPaidAI','Resume paid AI');
  a.once('dialog',d=>d.accept());await click(a,'#founderPaidAI');await contains(a,'#founderPaidAI','Pause paid AI');
  await contains(a,'#founderAudit','Paid AI resumed');
  await fits(a,'Founder Control Centre');
  await load(b,'home');await click(b,'#homeProfileMenu');assert.equal(await b.locator('#drawerOperator').isVisible(),false);
  await click(b,'#drawerClose');
  await click(a,'[data-tab="home"]');
  await click(a,'[data-tab="feed"]');await fits(a,'feed');
  await click(a,'#composePost');await a.locator('#postText').fill('Browser smoke post');
  await click(a,'#publishPost');await contains(a,'#feedPosts','Browser smoke post');
  await load(b,'feed');await contains(b,'#feedPosts','Browser smoke post');assert.equal(await b.locator('#feedPosts .feed-post').first().getAttribute('data-public-radiance'),'founder');assert.equal(await b.locator('#feedPosts .member-badge svg ellipse').count(),4);await contains(b,'#feedPosts .member-badge','TRIN3OS Founder');assert.equal(await b.locator('body').getAttribute('data-membership-style'),'free');
  await click(b,'#feedPosts [data-action="spark"]');
  assert.equal(await b.locator('#feedPosts [data-action="spark"]').getAttribute('aria-pressed'),'true');
  await click(b,'#feedPosts .post-opinions summary');
  await click(b,'#feedPosts [data-action="agree"]');
  assert.equal(await b.locator('#feedPosts [data-action="agree"]').getAttribute('aria-pressed'),'true');
  await click(b,'#feedPosts [data-action="disagree"]');
  assert.equal(await b.locator('#feedPosts [data-action="disagree"]').getAttribute('aria-pressed'),'true');
  assert.equal(await b.locator('#feedPosts [data-action="agree"]').getAttribute('aria-pressed'),'false');
  await click(b,'#feedPosts [data-action="comment"]');
  await b.locator('#feedPosts textarea').fill('Browser smoke comment');
  await click(b,'#feedPosts form button[type="submit"]');await contains(b,'#feedPosts','Browser smoke comment');
  await load(a,'friends');await click(a,'#friendShowQR');
  assert.ok(await a.locator('#friendQRCanvas').evaluate(c=>c.width>100));
  await click(a,'#friendHideQR');
  await click(a,'#friendList button:has-text("Message")');
  await a.locator('#dmText').fill('Browser direct message');
  await click(a,'#dmForm button[type="submit"]');await contains(a,'#dmMessages','Browser direct message');
  await load(b,'inbox');await click(b,'#dmThreads .dm-thread');await contains(b,'#dmMessages','Browser direct message');
  await b.locator('#dmText').fill('Browser direct reply');await click(b,'#dmForm button[type="submit"]');
  await contains(a,'#dmMessages','Browser direct reply');
  await load(a,'groups');await click(a,'#groupViewToggle');
  // The custom unity icon stays inside the fixed central disc, separate from orbiting buttons.
  const unity=a.locator('#groupButtons .t3-group-unity');
  await unity.waitFor({state:'visible'});assert.equal(await unity.locator('circle').count(),3);assert.equal(await unity.locator('path').count(),3);
  const unityBounds=await unity.evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect(),l=el.parentElement.querySelector('.t3-group-centre-label').getBoundingClientRect();return {inside:r.left>=p.left&&r.right<=p.right&&r.top>=p.top&&l.bottom<=p.bottom,above:r.bottom<=l.top+1,width:r.width,label:el.parentElement.innerText};});
  assert.ok(unityBounds.inside&&unityBounds.above&&unityBounds.width>20&&unityBounds.label.trim()==='Groups','Unity emblem must fit above its label: '+JSON.stringify(unityBounds));
  const groupTrack=a.locator('#groupButtons .t3-group-track'),planet=a.locator('#groupButtons .group-tile').first();
  const groupMotion=()=>groupTrack.evaluate(el=>({name:getComputedStyle(el).animationName,state:getComputedStyle(el).animationPlayState,duration:getComputedStyle(el).animationDuration}));
  assert.equal((await groupMotion()).name,'none');
  await a.emulateMedia({reducedMotion:'no-preference'});
  assert.equal((await groupMotion()).duration,'120s');assert.equal((await groupMotion()).name,'t3OrbitClockwise');
  const gp=await planet.evaluate(el=>{const r=el.getBoundingClientRect(),o=el.closest('#groupButtons').getBoundingClientRect();return {x:r.x+r.width/2-o.x,y:r.y+r.height/2-o.y,w:r.width};});
  assert.ok(gp.w>=43.5);
  await a.waitForFunction(({x,y})=>{const r=document.querySelector('#groupButtons .group-tile').getBoundingClientRect(),o=document.getElementById('groupButtons').getBoundingClientRect();return Math.hypot(r.x+r.width/2-o.x-x,r.y+r.height/2-o.y-y)>1.5;},gp,{timeout:4000});
  await planet.dispatchEvent('pointerdown');assert.equal((await groupMotion()).state,'paused');
  await planet.dispatchEvent('pointerup');assert.equal((await groupMotion()).state,'running');
  await click(a,'#t3GroupPause');assert.equal((await groupMotion()).state,'paused');
  await click(a,'#t3GroupPause');assert.equal((await groupMotion()).state,'running');
  await planet.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));const groupTarget=await planet.boundingBox();await a.touchscreen.tap(groupTarget.x+groupTarget.width/2,groupTarget.y+groupTarget.height/2);
  await a.locator('#conversation').waitFor({state:'visible'});await contains(a,'#groupTitle','Browser group');await a.emulateMedia({reducedMotion:'reduce'});

  await a.locator('#message').fill('Browser group message');await click(a,'#sendForm button[type="submit"]');
  await contains(a,'#messages','Browser group message');
  await load(b,'groups');await click(b,'#groupListView button');await contains(b,'#messages','Browser group message');
  await load(a,'home');await a.locator('#t3HomeQuestion').fill('What time is it?');
  const homeLayout=await a.evaluate(()=>({composer:document.getElementById('t3HomeAIForm').getBoundingClientRect().bottom,hub:document.querySelector('#t3Hub img').getBoundingClientRect().top}));
  assert.ok(homeLayout.composer<=homeLayout.hub+1,'Home composer overlaps navigation: '+JSON.stringify(homeLayout));
  await click(a,'#t3HomeAIForm button[type="submit"]');await a.locator('#personal').waitFor({state:'visible'});
  await contains(a,'#personalTurns','What time is it?');
  await contains(a,'#personalChatStatus','Temporal Intelligence');assert.equal(providerCalls,0);
  await a.locator('#personalQuestion').fill('Explain gravity');await click(a,'#personalForm button[type="submit"]');await contains(a,'#personalTurns','Browser test AI reply.');assert.equal(providerCalls,1);
  await a.locator('#personalQuestion').fill('I need to phone the agent tomorrow');await click(a,'#personalForm button[type="submit"]');
  await load(a,'personal');
  await a.getByRole('button',{name:'Review Planner task'}).waitFor({state:'visible'});
  await a.locator('#personalQuestion').fill('Yes');await click(a,'#personalForm button[type="submit"]');
  await contains(a,'#personalChatStatus','Planner');assert.equal(providerCalls,1);
  await a.getByRole('button',{name:'Review Planner task'}).click();await idle(a);
  assert.match(await a.locator('#intelligenceTaskDue').inputValue(),/^\d{4}-\d{2}-\d{2}$/);
  assert.equal(await a.locator('#personalForm').isVisible(),false);
  await fits(a,'Planner task review');
  await click(a,'#intelligenceTaskForm button[type="submit"]');await contains(a,'#intelligencePlanAnswer','Private task saved');
  await click(a,'#closeIntelligenceTools');assert.equal(await a.getByRole('button',{name:'Review Planner task'}).count(),0);
  assert.equal(providerCalls,1);
  await load(a,'planner');await contains(a,'#plannerList','phone the agent tomorrow');await fits(a,'planner');
  await click(a,'#homeProfileMenu');await a.locator('#profileDrawer').waitFor({state:'visible'});
  await click(a,'[data-drawer="intelligence"]');await a.locator('#personalSettings').waitFor({state:'visible'});
  await fits(a,'Intelligence settings');
  assert.equal(await a.locator('#intelligenceProactiveAllowed').isChecked(),true);
  await load(a,'personal');
  await a.locator('#aiAttachmentInput').setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer:Buffer.from('item,value\nA,42\nB,17')});await idle(a);
  await a.locator('#aiAttachmentPreview').waitFor({state:'visible'});await contains(a,'#aiAttachmentName','sample.csv');
  await fits(a,'attachment preview');
  await click(a,'#personalForm button[type="submit"]');await contains(a,'#personalChatStatus','Confirm attachment sharing');assert.equal(providerCalls,1);
  await a.locator('#aiAttachmentConsent').check();await click(a,'#personalForm button[type="submit"]');
  await contains(a,'#personalTurns','sample.csv');assert.equal(providerCalls,2);assert.equal(await a.locator('#aiAttachmentPreview').isVisible(),false);
  const data=await a.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#2255cc';x.fillRect(0,0,64,64);return c.toDataURL('image/jpeg').split(',')[1];});
  await a.locator('#aiAttachmentInput').setInputFiles({name:'blue.jpg',mimeType:'image/jpeg',buffer:Buffer.from(data,'base64')});await idle(a);
  await a.locator('#aiAttachmentImage').waitFor({state:'visible'});await a.locator('#aiAttachmentConsent').check();
  await click(a,'#personalForm button[type="submit"]');await contains(a,'#personalTurns','blue.jpg');assert.equal(providerCalls,3);
  assert.equal(await a.locator('#aiAttachmentPreview').isVisible(),false);
  await load(a,'personal');await contains(a,'#personalTurns','blue.jpg');
  for(const [filename,buffer,expected] of [['sample.docx',word,'Word smoke text'],['sample.xlsx',excel,'B1: "1200"'],['sample.pdf',pdfFixture(),'PDF smoke text']]){
   await a.locator('#aiAttachmentInput').setInputFiles({name:filename,mimeType:'application/octet-stream',buffer});
   await idle(a);const status=await a.locator('#personalChatStatus').textContent();assert.equal(await a.locator('#aiAttachmentPreview').isVisible(),true,filename+' extraction failed: '+status);
   await contains(a,'#aiAttachmentText',expected);await fits(a,filename+' preview');
   assert.equal(await a.locator('#aiAttachmentConsent').isChecked(),false);
   if(filename==='sample.xlsx')await contains(a,'#aiAttachmentText','[cached: 2400]');
   if(filename==='sample.pdf')await contains(a,'#aiAttachmentCoverage','1 of 1 pages read');
   await click(a,'#aiAttachmentRemove');assert.equal(await a.locator('#aiAttachmentPreview').isVisible(),false);
  }
  assert.equal(providerCalls,3);
  // V35: traverse every non-destructive sidebar destination in the isolated browser.
  // External user-entered URLs are not contacted by the test harness.
  const destinations={profile:'profile',home:'home',feed:'feed',personal:'personal',intelligence:'personal',inbox:'inbox',groups:'groups',friends:'friends',planner:'planner',knowledge:'knowledge',notifications:'notifications',public:'feed',community:'feed',business:'feed',news:'feed',local:'feed',custom:'feed',saved:'feed',account:'account',membership:'account',privacy:'account',about:'account',operator:'account'};
  await load(a,'home');
  const actual=await a.locator('#profileDrawer [data-drawer]').evaluateAll(els=>els.map(el=>el.dataset.drawer).filter(x=>x!=='logout').sort());
  assert.deepEqual(actual,Object.keys(destinations).sort(),'Uncovered sidebar route');
  for(const [key,view] of Object.entries(destinations)){
   await load(a,'home');await click(a,'#homeProfileMenu');await click(a,'[data-drawer="'+key+'"]');
   await a.locator('#'+view).waitFor({state:'visible'});
   assert.equal(await a.locator('#profileDrawer').isVisible(),false,key+' drawer did not close');
   await fits(a,'drawer '+key);
   await a.waitForFunction(()=>Array.from(document.querySelectorAll('img[src]')).filter(img=>img.getClientRects().length&&img.getAttribute('src')).every(img=>img.complete&&img.naturalWidth>0),undefined,{timeout:10000});
  }
  // The two top-right controls must also open the intended screens.
  await load(a,'home');await click(a,'#homeSearch');await a.locator('#friends').waitFor({state:'visible'});
  await load(a,'home');await click(a,'#homeInbox');await a.locator('#notifications').waitFor({state:'visible'});
  // Verify install assets are served with expected content types and decode real image payloads.
  const manifestResponse=await worker.fetch(new Request(origin+'/social/manifest.webmanifest'),env);
  assert.equal(manifestResponse.status,200);const manifest=await manifestResponse.json();assert.equal(manifest.start_url,'/social');
  assert.equal(manifest.short_name,'TRIN3OS');assert.equal(manifest.name,'TRIN3OS — Three pillars. One intelligence.');
  const release=await worker.fetch(new Request(origin+'/social/version.json'),env);assert.equal(release.headers.get('Cache-Control'),'no-store');assert.equal((await release.json()).version,'V36.2');
  await a.locator('#asterBuild').evaluate(el=>{if(!el.textContent.includes('V36.2'))throw Error('Displayed build does not match release');});
  const brandedIcon=await a.evaluate(async()=>{const img=new Image();img.src='/social/icon.svg';await img.decode();const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.drawImage(img,0,0,512,512);const d=x.getImageData(0,0,512,512).data;let bright=0,blue=0;for(let i=0;i<d.length;i+=4){if(Math.max(d[i],d[i+1],d[i+2])>170)bright++;if(d[i+2]>80&&d[i+2]>d[i]*1.4)blue++;}return {bright,blue};});assert.ok(brandedIcon.bright>3000&&brandedIcon.blue>3000,'Original metallic app icon must render, not just decode: '+JSON.stringify(brandedIcon));
  for(const icon of manifest.icons){const res=await worker.fetch(new Request(origin+icon.src),env);assert.equal(res.status,200,icon.src);assert.ok(res.headers.get('Content-Type').startsWith(icon.type),icon.src);}
  await load(a,'home');
  const installImages=await a.evaluate(async paths=>{const results=[];for(const path of paths){const img=new Image();img.src=path;await img.decode();results.push(img.naturalWidth>0&&img.naturalHeight>0);}return results;},manifest.icons.map(x=>x.src));assert.ok(installImages.every(Boolean),'Install image decode failed');
  // Check actual built-in images, including hidden legacy artwork, without downloading user content.
  const builtIn=await a.evaluate(async()=>{const images=Array.from(document.querySelectorAll('img[src^="data:"]'));return Promise.all(images.map(async img=>{await img.decode();return img.naturalWidth>0&&img.naturalHeight>0;}));});assert.ok(builtIn.length>=8&&builtIn.every(Boolean),'Built-in image decode failed');
  // Check motion in a normal browser, reduced-motion mode and explicit device-local opt-out.
  const atmosphere=a.locator('#t3Atmosphere>span').first();
  const animation=()=>atmosphere.evaluate(el=>getComputedStyle(el).animationName);
  assert.equal(await animation(),'none','Reduced motion must stop star animation');
  await a.emulateMedia({reducedMotion:'no-preference'});
  assert.equal(await animation(),'t3Starlight');assert.equal(await atmosphere.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
  // Verify both reconstructed images have real transparent borders, original geometry,
  // and retain the original metallic appearance when composited against black.
  await a.waitForFunction(()=>document.getElementById('t3HomeBrand').dataset.artReady==='true');
  const heroArtCheck=await a.evaluate(async()=>{
   const results=[];
   for(const [base,reflection,original] of [
    ['#t3HomeEmblem','#home .t3-blade-sweep','.t3-nav-emblem'],
    ['#t3HomeWordmark','#home .t3-wordmark-sweep','.t3-header-wordmark']
   ]){
    const el=document.querySelector(base),sweep=document.querySelector(reflection),src=document.querySelector(original);
    await Promise.all([el.decode(),sweep.decode(),src.decode()]);
    const canvas=document.createElement('canvas');canvas.width=el.naturalWidth;canvas.height=el.naturalHeight;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(el,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const w=canvas.width,h=canvas.height;let edge=0,clear=0,bright=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,alpha=data[i+3];if(x===0||y===0||x===w-1||y===h-1)edge=Math.max(edge,alpha);if(alpha<8)clear++;if(alpha>175)bright++;}
    const small=document.createElement('canvas');small.width=src.naturalWidth;small.height=src.naturalHeight;
    const sc=small.getContext('2d',{willReadFrequently:true});sc.fillStyle='#000';sc.fillRect(0,0,small.width,small.height);sc.drawImage(src,0,0);const old=sc.getImageData(0,0,small.width,small.height).data;
    sc.fillRect(0,0,small.width,small.height);sc.drawImage(el,0,0,small.width,small.height);const fresh=sc.getImageData(0,0,small.width,small.height).data;
    let sum=0;for(let i=0;i<old.length;i+=4)for(let c=0;c<3;c++)sum+=Math.abs(old[i+c]-fresh[i+c]);
    ctx.fillStyle='#123456';ctx.fillRect(0,0,w,h);ctx.drawImage(el,0,0);const corner=Array.from(ctx.getImageData(0,0,1,1).data);
    results.push({base,png:el.getAttribute('src').startsWith('data:image/png;'),same:el.getAttribute('src')===sweep.getAttribute('src'),scaled:w===src.naturalWidth*4&&h===src.naturalHeight*4,edge,clear:clear/(w*h),bright:bright/(w*h),difference:sum/(small.width*small.height*3),corner,mask:getComputedStyle(sweep).maskImage||getComputedStyle(sweep).webkitMaskImage});
   }
   return results;
  });
  for(const r of heroArtCheck){
   assert.ok(r.png&&r.same&&r.scaled&&r.edge===0&&r.clear>.05&&r.bright>.005&&r.difference<10&&r.mask.includes('linear-gradient'),'Transparent original artwork check failed: '+JSON.stringify(r));
   assert.deepEqual(r.corner,[18,52,86,255],'Logo must not obscure a coloured backdrop at the outer edge');
  }
  for(const [selector,name] of [['.t3-blade-sweep','t3BladeSweep'],['.t3-wordmark-sweep','t3BladeSweep'],['.t3-hero-pulse','t3HeroPulse'],['.t3-nebula','t3NebulaDrift'],['.t3-meteor','t3Meteor']]){
   assert.equal(await a.locator(selector).first().evaluate(el=>getComputedStyle(el).animationName),name);
   assert.equal(await a.locator(selector).first().evaluate(el=>getComputedStyle(el).pointerEvents),'none');
  }

  const opacity=await atmosphere.evaluate(el=>getComputedStyle(el).opacity);
  await a.waitForFunction(v=>getComputedStyle(document.querySelector('#t3Atmosphere>span')).opacity!==v,opacity,{timeout:3000});
  await load(a,'account');await click(a,'#t3Appearance>summary');await a.locator('#t3Motion').uncheck();
  assert.equal(await animation(),'none');
  await load(a,'home');assert.equal(await animation(),'none','Motion preference must persist across reload');
  await load(a,'account');await click(a,'#t3Appearance>summary');await a.locator('#t3Motion').check();
  await load(a,'home');assert.equal(await animation(),'t3Starlight');
  await a.emulateMedia({reducedMotion:'reduce'});assert.equal(await animation(),'none');
  for(const selector of ['.t3-blade-sweep','.t3-wordmark-sweep','.t3-hero-pulse','.t3-nebula','.t3-meteor'])assert.equal(await a.locator(selector).first().evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(providerCalls,3);
  assert.deepEqual(errors,[]);
  passed++;console.log(name+' mobile browser smoke passed: posts, reactions, comments, QR, DMs, groups, AI, Planner, attachments and navigation.');
 }finally{await browser.close();}
}
assert.ok(passed>0,'No browser selected');
console.log('Browser smoke suites passed: '+passed);

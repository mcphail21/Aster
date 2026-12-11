// Real browser smoke tests against the production worker with isolated, in-memory storage.
// No production credentials, provider calls or user data are used.
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {makeWorker,Quota} from './worker.mjs';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
const origin='https://aster-browser.test';
const codes={owner:'browser-owner-invite-01234567890123456789',friend:'browser-friend-invite-01234567890123456789'};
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
 await fixture('profileSave',{name:'Browser Owner',bio:'',links:[],visible:true},owner);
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
  async function load(p,view){if(p.url().startsWith(origin+'/'))await p.waitForLoadState('networkidle');await p.goto(origin+'/social?view='+view);await p.locator('#'+view).waitFor({state:'visible'});await idle(p);}
  async function click(p,selector){await p.locator(selector).click();await idle(p);}
  async function contains(p,selector,value){await p.waitForFunction(({selector,value})=>document.querySelector(selector)?.textContent.includes(value),{selector,value},{timeout:15000});}
  async function fits(p,label){
   const width=await p.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
   assert.ok(width.document<=width.viewport+2,label+' horizontal overflow: '+JSON.stringify(width));
  }
  await load(a,'home');await fits(a,'home');
  await click(a,'[data-tab="feed"]');await fits(a,'feed');
  await click(a,'#composePost');await a.locator('#postText').fill('Browser smoke post');
  await click(a,'#publishPost');await contains(a,'#feedPosts','Browser smoke post');
  await load(b,'feed');await contains(b,'#feedPosts','Browser smoke post');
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
  await load(a,'groups');await click(a,'#groupListView button');
  await a.locator('#message').fill('Browser group message');await click(a,'#sendForm button[type="submit"]');
  await contains(a,'#messages','Browser group message');
  await load(b,'groups');await click(b,'#groupListView button');await contains(b,'#messages','Browser group message');
  await load(a,'personal');await a.locator('#personalQuestion').fill('What time is it?');await click(a,'#personalForm button[type="submit"]');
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
  assert.deepEqual(errors,[]);
  passed++;console.log(name+' mobile browser smoke passed: posts, reactions, comments, QR, DMs, groups, AI, Planner, attachments and navigation.');
 }finally{await browser.close();}
}
assert.ok(passed>0,'No browser selected');
console.log('Browser smoke suites passed: '+passed);

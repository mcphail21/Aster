import {MEMBERSHIP,verifiedMembership,openAIConfig,chooseOpenAI,tokenBound,reserveOpenAI,settleOpenAI,membershipStatus} from './membership.mjs';
import assert from 'node:assert/strict';
import {makeWorker,reserve,validate,Quota} from './worker.mjs';
import {paidConfig,reservePaid,tryPaidFallback} from './paid-model.mjs';
import {readProviderStream} from './stream.mjs';
const day=Date.UTC(2026,11,11),code='test_beta_code_12345678901234567890',origin='https://mcphail21.github.io';
const originalNow=Date.now;Date.now=()=>day;
const body={messages:[{role:'user',content:'hello'}],consent:true};
const mk=(b=body,t=code,p='/v1/chat',o=origin)=>new Request('https://aster.example'+p,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t,Origin:o},body:JSON.stringify(b)});
let n=0;const ck=x=>{assert.ok(x);n++};
let data;const q=new Quota({storage:{transaction:async fn=>fn({get:async()=>data,put:async(k,v)=>{data=v}})}});
const env={ENABLED:'true',OPENROUTER_API_KEY:'fake-test-key',BETA_CODES:JSON.stringify({tester:code}),QUOTA:{idFromName:x=>x,get:()=>({fetch:(url,opts)=>q.fetch(new Request(url,opts))})}};
let sent=0;const worker=makeWorker(async(u,o)=>{sent++;assert.equal(u,'https://openrouter.ai/api/v1/chat/completions');assert.equal(JSON.parse(o.body).model,'openrouter/free');return new Response(JSON.stringify({model:'mock/free',choices:[{message:{content:'hi'},finish_reason:'stop'}]}));});
ck((await worker.fetch(mk(),{...env,ENABLED:'false'})).status===503);
ck((await worker.fetch(mk(body,'wrong'),env)).status===401);
ck((await worker.fetch(mk(body,code,'/v1/chat','https://evil.example'),env)).status===403);
ck((await worker.fetch(mk({consent:true},code,'/v1/session'),env)).status===200&&sent===0);
ck((await worker.fetch(mk({...body,consent:false}),env)).status===400);
ck((await worker.fetch(mk({...body,model:'paid/model'}),env)).status===400);
ck((await worker.fetch(mk({messages:[{role:'user',content:[{type:'image_url'}]}],consent:true}),env)).status===400);
ck((await worker.fetch(mk({messages:[{role:'user',content:'x'.repeat(70000)}],consent:true}),env)).status===413);
const r=await worker.fetch(mk(),env);ck(r.status===200&&r.headers.get('Access-Control-Allow-Origin')===origin);ck((await r.json()).text==='hi'&&sent===1);
ck((await worker.fetch(mk(),env)).status===200);
ck((await worker.fetch(mk(),env)).status===200);
ck((await worker.fetch(mk(),env)).status===429&&sent===3);
ck((await worker.fetch(mk(),{...env,QUOTA:{idFromName:()=>0,get:()=>({fetch:async()=>new Response('{}',{status:500})})}})).status===503&&sent===3);
let s;for(let i=0;i<40;i++){const x=reserve(s,'user'+i,day);ck(x.ok);s=x.state;}ck(!reserve(s,'extra',day).ok);ck(reserve(s,'extra',day+86400000).ok);
let per;for(let i=0;i<8;i++){const x=reserve(per,'one',day+i*60000);ck(x.ok);per=x.state;}ck(!reserve(per,'one',day+9*60000).ok);
let preview;for(let i=0;i<16;i++){const x=reserve(preview,'premium_user',day+i*60000,'premium');ck(x.ok);preview=x.state;}ck(!reserve(preview,'premium_user',day+17*60000,'premium').ok);ck(!reserve(preview,'premium_user',day+17*60000,'free').ok);
let global;for(let i=0;i<40;i++){const x=reserve(global,'preview'+i,day,'premium');ck(x.ok);global=x.state;}ck(!reserve(global,'another',day,'premium').ok);
const paidPreview={...env,PREMIUM_BETA_USERS:'["tester"]'};
const premiumInfo=await (await worker.fetch(mk({consent:true},code,'/v1/session'),paidPreview)).json();ck(premiumInfo.plan==='premium'&&premiumInfo.daily_limit===16&&premiumInfo.model==='openrouter/free');
ck((await worker.fetch(mk({...body,plan:'premium'}),env)).status===400);
ck(validate(body).model==='openrouter/free');
// Empty answers should recover once, never escape the free router or quota.
const replyMock=(content,finish='stop',extra={})=>new Response(JSON.stringify({model:'mock/free',choices:[{message:{content,...extra},finish_reason:finish}]}));
data=undefined;let attempts=[];
const recoveredWorker=makeWorker(async(url,opts)=>{attempts.push(JSON.parse(opts.body));return attempts.length===1?replyMock(null,'length',{reasoning:'internal only'}):replyMock('Recovered answer');});
const recovered=await recoveredWorker.fetch(mk({...body,max_tokens:700}),env);ck(recovered.status===200);const recoveredBody=await recovered.json();ck(recoveredBody.text==='Recovered answer'&&recoveredBody.retried===true);ck(attempts.length===2&&attempts.every(x=>x.model==='openrouter/free'));ck(attempts[0].max_tokens===700&&attempts[1].max_tokens===1800);ck(data.total===2);ck(!JSON.stringify(recoveredBody).includes('internal only'));
data=undefined;let blanks=0;const blankWorker=makeWorker(async()=>{blanks++;return replyMock('   ');});ck((await blankWorker.fetch(mk(),env)).status===502&&blanks===2&&data.total===2);
data=undefined;let refusals=0;const refusalWorker=makeWorker(async()=>{refusals++;return replyMock(null,'content_filter');});ck((await refusalWorker.fetch(mk(),env)).status===422&&refusals===1&&data.total===1);
data=undefined;let limited=0;const limitedWorker=makeWorker(async()=>{limited++;return new Response('{}',{status:429});});ck((await limitedWorker.fetch(mk(),env)).status===429&&limited===1&&data.total===1);
data={day:new Date(day).toISOString().slice(0,10),total:39,users:{}};blanks=0;ck((await blankWorker.fetch(mk(),env)).status===429&&blanks===1&&data.total===40);
// A fallback is part of the original logical request, even at the individual limit.
data={day:new Date(day).toISOString().slice(0,10),total:7,users:{tester:{n:7,m:2,minute:Math.floor(day/60000)}}};
let lastAttempts=0;const lastWorker=makeWorker(async()=>++lastAttempts===1?replyMock(null,'length'):replyMock('Recovered at limit'));
const last=await lastWorker.fetch(mk(),env);ck(last.status===200);ck((await last.json()).remaining===0);ck(lastAttempts===2&&data.total===9&&data.users.tester.n===8&&data.users.tester.m===3);
const dailyLimit=await lastWorker.fetch(mk(),env);ck(dailyLimit.status===429);ck((await dailyLimit.json()).reason==='daily');ck(lastAttempts===2);
data=undefined;const minuteWorker=makeWorker(async()=>replyMock('OK'));for(let i=0;i<3;i++)ck((await minuteWorker.fetch(mk(),env)).status===200);
const minuteLimit=await minuteWorker.fetch(mk(),env);ck(minuteLimit.status===429);ck((await minuteLimit.json()).reason==='minute');
data={day:new Date(day).toISOString().slice(0,10),total:40,users:{}};const sharedLimit=await minuteWorker.fetch(mk(),env);ck(sharedLimit.status===429);ck((await sharedLimit.json()).reason==='shared');
ck(reserve(undefined,'tester',day,'free',true).ok===false);
// Transport error recovery uses the original logical request allowance.
data=undefined;let transportAttempts=0;const transportWorker=makeWorker(async()=>{if(++transportAttempts===1)throw Error('Provider disconnected');return replyMock('Recovered after connection failure');});
const transport=await transportWorker.fetch(mk(),env);ck(transport.status===200);ck((await transport.json()).retried===true);ck(transportAttempts===2&&data.total===2&&data.users.tester.n===1);
// V31.2: paid inference is impossible without explicit owner approval and a verified capped key.
{
const config={...env,ASTER_PAID_ENABLED:'true',ASTER_PAID_ROUTER_KEY:'separate-fake-paid-key',ASTER_PAID_MODEL:'google/gemma-4-31b-it',ASTER_PAID_LIMIT_USD:'1'};
ck(!paidConfig(env,'owner',true));ck(!paidConfig(config,'tester',true));ck(!paidConfig(config,'owner',false));ck(!paidConfig({...config,ASTER_PAID_ROUTER_KEY:config.OPENROUTER_API_KEY},'owner',true));ck(!paidConfig({...config,ASTER_PAID_MODEL:'openrouter/auto'},'owner',true));ck(!!paidConfig(config,'owner',true));
let state;for(let i=0;i<5;i++){const next=reservePaid(state,day,1);ck(next.ok);state=next.state;}
ck(!reservePaid(state,day,1).ok);ck(!reservePaid(state,day+86400000,1).ok);ck(state.total===1000000);ck(!reservePaid(undefined,day,NaN).ok);
let requests=[],reservations=0,limit=null;
const upstream=async(url,opts)=>{requests.push({url,body:opts.body?JSON.parse(opts.body):null});if(url.endsWith('/key'))return new Response(JSON.stringify({data:{limit,limit_reset:null,limit_remaining:limit}}));return replyMock('Paid preview mock');};
const args={env:config,id:'owner',allowed:true,payload:validate(body),upstream,signal:new AbortController().signal,reserve:async()=>{reservations++;return true;}};
ck(await tryPaidFallback({...args,allowed:false})===null);ck(requests.length===0);
ck(await tryPaidFallback(args)===null);ck(requests.length===1&&reservations===0);
limit=1;const answer=await tryPaidFallback(args);ck(answer?.paidFallback===true);ck(reservations===1);ck(requests.at(-1).body.model==='google/gemma-4-31b-it');ck(requests.at(-1).body.provider.max_price.completion===4);ck(requests.at(-1).body.stream===false);
const content='a'.repeat(13000),event='data: '+JSON.stringify({choices:[{delta:{content}}]})+'\n\n';let emitted='';
const stream=await readProviderStream(new Response(event),chunk=>emitted+=chunk);ck(stream.text.length===12000&&emitted.length===12000&&stream.finish==='length');
}
// V32.2: billing entitlement and budget reservation unit checks, without live API calls.
{
const start=Date.UTC(2026,11,25),now=start+86400000,end=start+30*86400000;
const config={cap:5000000,ownerCap:0,customers:true},record={accountId:'tester',verified:true,status:'active',tier:'premium',subscriptionId:'sub_fixture',periodStart:start,periodEnd:end};
ck(MEMBERSHIP.free.budgetMicros===0);ck(MEMBERSHIP.premium.pricePence===999);ck(MEMBERSHIP.pro.pricePence===1999);ck(MEMBERSHIP.max.pricePence===3999);
ck(verifiedMembership(record,'tester',now)==='premium');ck(!verifiedMembership(record,'tester',end));ck(!verifiedMembership({...record,status:'past_due'},'tester',now));ck(!verifiedMembership(record,'other',now));ck(!verifiedMembership({...record,verified:false},'tester',now));ck(!openAIConfig(env,now));
ck(chooseOpenAI('free','free-quick')===null);ck(chooseOpenAI('premium','free-reasoning')==='gpt-6.1-terra');ck(chooseOpenAI('pro','free-reasoning')==='gpt-6.2-sol');ck(chooseOpenAI('max','free-reasoning')==='gpt-6.3-astra');ck(chooseOpenAI('max','free-vision')===null);
ck(tokenBound({messages:[{role:'user',content:[{type:'image_url'}]}],max_tokens:32})===null);
const data=new Map([['membership:verified:tester',record]]);const tx={get:async k=>structuredClone(data.get(k)),put:async(k,v)=>data.set(k,structuredClone(v))};
const args={id:'tester',route:'free-quick',bound:{input:10000,output:1000},requestId:'a'.repeat(64)};
ck(await reserveOpenAI(tx,args,now,{...config,customers:false})===null);
ck(await reserveOpenAI(tx,{...args,id:'other'},now,config)===null);
const held=await reserveOpenAI(tx,args,now,config);ck(held.model==='gpt-6-luna');ck(held.reservedMicros===4500);
ck(await reserveOpenAI(tx,args,now,config)===null);
ck((await membershipStatus(tx,'tester',now,config)).usedMicros===4500);
ck((await membershipStatus(tx,'tester',start+10*86400000,config)).usedMicros===4500);
const settlement={id:'tester',requestId:args.requestId,model:held.model,input:1000,output:100,serviceTier:'default'};
ck(!await settleOpenAI(tx,{...settlement,id:'other'}));ck(!await settleOpenAI(tx,{...settlement,serviceTier:'priority'}));
ck(await settleOpenAI(tx,settlement));ck(!await settleOpenAI(tx,settlement));ck((await membershipStatus(tx,'tester',now,config)).usedMicros===450);
ck(await reserveOpenAI(tx,{...args,requestId:'b'.repeat(64)},now,{...config,cap:1000})===null);
ck(!(await membershipStatus(tx,'tester',end,config)).available);
}
Date.now=originalNow;
console.log('Backend checks passed: '+n);

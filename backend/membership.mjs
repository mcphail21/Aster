// V33 membership policy and dormant OpenAI transport. No customer billing writer exists yet.
// Only internal server calls can read a verified subscription or reserve budget.
export const MEMBERSHIP=Object.freeze({
 free:Object.freeze({label:'Free',pricePence:0,budgetMicros:0}),
 premium:Object.freeze({label:'Premium',pricePence:999,budgetMicros:3000000}),
 pro:Object.freeze({label:'Pro',pricePence:1999,budgetMicros:7000000}),
 max:Object.freeze({label:'Max',pricePence:3999,budgetMicros:15000000})
});
// Conservative rate ceilings in USD per million tokens: long-context rates plus 50% buffer.
// Verified published standard rates on 2026-12-11. Never enable beyond the operator's review date.
export const OPENAI_MODELS=Object.freeze({
 'gpt-6-luna':Object.freeze({input:.3,output:1.5}),
 'gpt-6.1-terra':Object.freeze({input:3,output:15}),
 'gpt-6.2-sol':Object.freeze({input:6,output:30}),
 'gpt-6.3-astra':Object.freeze({input:24,output:120})
});
const validId=id=>typeof id==='string'&&/^[-a-zA-Z0-9_]{1,32}$/.test(id);
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const dollars=n=>typeof n==='string'&&/^\d+(?:\.\d{1,6})?$/.test(n)?Math.round(Number(n)*1e6):NaN;
const paidTier=t=>['premium','pro','max'].includes(t);
const month=now=>new Date(now).toISOString().slice(0,7);
export function verifiedMembership(record,id,now){
 if(!validId(id)||!record||record.accountId!==id||record.verified!==true||record.status!=='active'||!paidTier(record.tier)||typeof record.subscriptionId!=='string'||!/^sub_[A-Za-z0-9_-]{3,128}$/.test(record.subscriptionId)||!whole(record.periodStart)||!whole(record.periodEnd)||record.periodStart>now||record.periodEnd<=now||record.periodEnd-record.periodStart>35*86400000)return null;
 return record.tier;
}
export function openAIConfig(env,now=Date.now()){
 if(env.ASTER_OPENAI_ENABLED!=='true'||typeof env.ASTER_OPENAI_KEY!=='string'||!env.ASTER_OPENAI_KEY.startsWith('sk-')||env.ASTER_OPENAI_KEY.length<24||env.ASTER_OPENAI_KEY===env.OPENROUTER_API_KEY||env.ASTER_OPENAI_KEY===env.ASTER_PAID_ROUTER_KEY)return null;
 const cap=dollars(env.ASTER_OPENAI_LIFETIME_USD),review=Date.parse(env.ASTER_OPENAI_PRICE_REVIEW_UNTIL||'');
 // Expiring activation window. A missing, stale or excessively distant review date disables calls.
 if(!whole(cap)||cap<100000||cap>50000000||!Number.isFinite(review)||review<=now||review-now>7*86400000)return null;
 const ownerCap=env.ASTER_OPENAI_OWNER_TEST==='true'?dollars(env.ASTER_OPENAI_OWNER_TEST_USD):0;
 if(!whole(ownerCap)||ownerCap>5000000||ownerCap>cap)return null;
 return {key:env.ASTER_OPENAI_KEY,cap,ownerCap,customers:env.ASTER_OPENAI_CUSTOMERS_ENABLED==='true'};
}
export function chooseOpenAI(tier,route){
 if(!paidTier(tier)||!['free-standard','free-quick','free-detailed','free-reasoning'].includes(route))return null;
 if(route==='free-reasoning')return tier==='max'?'gpt-6.3-astra':tier==='pro'?'gpt-6.2-sol':'gpt-6.1-terra';
 if(route==='free-detailed')return tier==='premium'?'gpt-6.1-terra':'gpt-6.2-sol';
 return 'gpt-6-luna';
}
export function tokenBound(payload){
 if(!payload||!Array.isArray(payload.messages)||payload.messages.length>15||!whole(payload.max_tokens)||payload.max_tokens<32||payload.max_tokens>1800)return null;
 let bytes=0;for(const m of payload.messages){if(!m||typeof m.content!=='string'||!['system','user','assistant'].includes(m.role))return null;bytes+=new TextEncoder().encode(m.content).length;}
 if(bytes>128000)return null;
 // Deliberately overestimate tokenisation and message framing. Text only, no tools or images.
 return {input:bytes*2+4096,output:payload.max_tokens};
}
export function estimateMicros(model,input,output){
 const rate=OPENAI_MODELS[model];if(!rate||!whole(input)||!whole(output)||input>260096||output>1800)return null;
 return Math.ceil(input*rate.input+output*rate.output);
}
const ledgerKey='openai:lifetime:v1';
const userKey=(id,now,auth)=>'openai:user:'+id+':'+(auth?.ownerTest?'owner:'+month(now):'subscription:'+auth?.periodStart);
const readNumber=n=>n===undefined?0:whole(n)?n:null;
function authorize(record,id,now,config){
 if(config.customers){const tier=verifiedMembership(record,id,now);if(tier)return {tier,ownerTest:false,limit:MEMBERSHIP[tier].budgetMicros,periodStart:record.periodStart,periodEnd:record.periodEnd};}
 if(id==='owner'&&config.ownerCap>0)return {tier:'max',ownerTest:true,limit:config.ownerCap};
 return null;
}
export async function membershipStatus(tx,id,now,config){
 if(!validId(id))return {available:false};
 const record=await tx.get('membership:verified:'+id),tier=verifiedMembership(record,id,now);
 const auth=config?authorize(record,id,now,config):null;
 const used=readNumber(await tx.get(userKey(id,now,auth))),total=readNumber(await tx.get(ledgerKey)),owner=readNumber(await tx.get('openai:owner:lifetime:v1'));
 const available=!!auth&&used!==null&&total!==null&&owner!==null&&used<auth.limit&&total<config.cap&&(!auth.ownerTest||owner<config.ownerCap);
 return {tier:tier||null,available,ownerTest:!!auth?.ownerTest,budgetMicros:auth?.limit||0,usedMicros:used??0,period:auth&&!auth.ownerTest?new Date(auth.periodEnd).toISOString():month(now)};
}
export async function reserveOpenAI(tx,{id,route,bound,requestId},now,config){
 if(!config||!validId(id)||typeof requestId!=='string'||!/^[a-f0-9]{64}$/.test(requestId)||!bound||!whole(bound.input)||bound.input<4096||!whole(bound.output)||bound.output<32)return null;
 const record=await tx.get('membership:verified:'+id),auth=authorize(record,id,now,config);
 if(!auth)return null;
 const model=chooseOpenAI(auth.tier,route),amount=estimateMicros(model,bound.input,bound.output);
 if(!amount)return null;
 const key=userKey(id,now,auth),reservationKey='openai:reservation:'+requestId;
 if(await tx.get(reservationKey)!==undefined)return null;
 const total=readNumber(await tx.get(ledgerKey)),used=readNumber(await tx.get(key)),owner=readNumber(await tx.get('openai:owner:lifetime:v1'));
 if([total,used,owner].includes(null)||total+amount>config.cap||used+amount>auth.limit||(auth.ownerTest&&owner+amount>config.ownerCap))return null;
 const reservation={id,model,amount,key,ownerTest:auth.ownerTest,input:bound.input,output:bound.output};
 await tx.put(ledgerKey,total+amount);await tx.put(key,used+amount);
 if(auth.ownerTest)await tx.put('openai:owner:lifetime:v1',owner+amount);
 await tx.put(reservationKey,reservation);
 return {model,reservedMicros:amount};
}
export async function settleOpenAI(tx,{id,requestId,model,input,output,serviceTier}){
 if(!validId(id)||typeof requestId!=='string'||!/^[a-f0-9]{64}$/.test(requestId)||serviceTier!=='default')return false;
 const key='openai:reservation:'+requestId,r=await tx.get(key);
 if(!r||r.id!==id||r.settled||model!==r.model||!whole(input)||!whole(output)||input>r.input||output>r.output)return false;
 const cost=estimateMicros(r.model,input,output);if(cost===null||cost>r.amount)return false;
 const refund=r.amount-cost,total=readNumber(await tx.get(ledgerKey)),used=readNumber(await tx.get(r.key)),owner=readNumber(await tx.get('openai:owner:lifetime:v1'));
 if([total,used,owner].includes(null)||total<refund||used<refund||(r.ownerTest&&owner<refund))return false;
 await tx.put(ledgerKey,total-refund);await tx.put(r.key,used-refund);
 if(r.ownerTest)await tx.put('openai:owner:lifetime:v1',owner-refund);
 await tx.put(key,{...r,settled:true,chargedMicros:cost});return true;
}
export async function requestOpenAI({env,id,route,payload,upstream,signal,reserve,settle}){
 const config=openAIConfig(env),bound=tokenBound(payload);
 if(!config||!bound||signal?.aborted)return {unavailable:true};
 const requestId=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
 try{
  const held=await reserve({id,route,bound,requestId});
  if(!held||!Object.hasOwn(OPENAI_MODELS,held.model)||signal?.aborted)return {unavailable:true};
  // No tools, file uploads, stored responses, premium processing, background jobs or automatic paid retries.
  const response=await upstream('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/json'},body:JSON.stringify({model:held.model,input:payload.messages.map(m=>({role:m.role,content:m.content})),max_output_tokens:payload.max_tokens,store:false,service_tier:'default',stream:false}),redirect:'error',signal});
  if(!response.ok)return {unavailable:true};
  const data=await response.json(),usage=data.usage;
  if(usage&&data.model===held.model&&data.service_tier==='default')try{await settle({id,requestId,model:data.model,input:usage.input_tokens,output:usage.output_tokens,serviceTier:data.service_tier});}catch{}
  if(!['completed','incomplete'].includes(data.status)||!Array.isArray(data.output))return {unavailable:true};
  const text=[];for(const item of data.output){if(item.type!=='message'||item.role!=='assistant')continue;for(const part of item.content||[]){if(part.type==='refusal')return {refusal:true};if(part.type==='output_text'&&typeof part.text==='string')text.push(part.text);}}
  const answer=text.join('\n').trim();if(!answer)return {unavailable:true};
  return {text:answer.slice(0,12000),model:held.model,provider:'openai',incomplete:data.status==='incomplete'||answer.length>12000};
 }catch{return {unavailable:true};}
}

// Owner-only paid fallback preview. Disabled unless explicitly configured.
// A separate, lifetime-capped OpenRouter key is mandatory. Local reservations
// are deliberately conservative and never refunded automatically.
const ALLOWED=new Set(['google/gemma-4-31b-it','nvidia/nemotron-3-ultra-550b-a55b']);
export const PAID_RESERVATION_MICROS=200000;
export function paidConfig(env,id,allowed){
 if(id!=='owner'||allowed!==true||env.ASTER_PAID_ENABLED!=='true')return null;
 const key=env.ASTER_PAID_ROUTER_KEY,model=env.ASTER_PAID_MODEL,limit=Number(env.ASTER_PAID_LIMIT_USD);
 if(typeof key!=='string'||key.length<16||key===env.OPENROUTER_API_KEY||!ALLOWED.has(model)||!Number.isFinite(limit)||limit<0.2||limit>10)return null;
 return {key,model,limit,maxPrice:{prompt:1,completion:4,request:0}};
}
export function reservePaid(previous,now,limit){
 if(!Number.isFinite(limit)||limit<0.2||limit>10)return {ok:false,state:previous};
 const day=new Date(now).toISOString().slice(0,10),state={day,total:previous?.total||0,attempts:previous?.day===day?previous.attempts:0};
 if(!Number.isSafeInteger(state.total)||!Number.isSafeInteger(state.attempts)||state.total<0||state.attempts<0||state.attempts>=5||state.total+PAID_RESERVATION_MICROS>Math.floor(limit*1000000))return {ok:false,state};
 state.total+=PAID_RESERVATION_MICROS;state.attempts++;return {ok:true,state};
}
export async function tryPaidFallback({env,id,allowed,payload,upstream,signal,reserve}){
 const config=paidConfig(env,id,allowed);if(!config||signal?.aborted)return null;
 const headers={Authorization:'Bearer '+config.key,'Content-Type':'application/json'};
 try{
  // Refuse uncapped, resetting, management, or insufficient-credit keys.
  const info=await upstream('https://openrouter.ai/api/v1/key',{method:'GET',headers,redirect:'error',signal});
  if(!info.ok)return null;const {data}=await info.json();
  if(!data||data.is_management_key===true||data.is_provisioning_key===true||data.limit_reset!==null||typeof data.limit!=='number'||data.limit>config.limit||data.limit<0.2||typeof data.limit_remaining!=='number'||data.limit_remaining<0.2)return null;
  if(signal?.aborted||!await reserve(config.limit))return null;
  // One paid request only, no auto-routing, tools, or retry. No private prompts logged.
  const r=await upstream('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers,body:JSON.stringify({...payload,model:config.model,max_tokens:Math.min(payload.max_tokens,1800),stream:false,provider:{max_price:config.maxPrice,allow_fallbacks:false}}),redirect:'error',signal});
  if(!r.ok)return null;const d=await r.json(),choice=d?.choices?.[0],content=choice?.message?.content;
  if(d?.error||choice?.error||choice?.message?.refusal||['content_filter','tool_calls','error'].includes(choice?.finish_reason)||typeof content!=='string'||!content.trim())return null;
  return {text:content.slice(0,12000),model:String(d.model||config.model).slice(0,160),incomplete:choice.finish_reason==='length'||content.length>12000,paidFallback:true};
 }catch{return null;}
}

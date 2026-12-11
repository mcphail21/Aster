// Bounded OpenRouter SSE decoder. Never emit reasoning or tool calls.
export async function readProviderStream(response,onDelta,signal){
 const reader=response.body?.getReader();if(!reader)throw Error('Missing AI response stream.');
 const decoder=new TextDecoder();let buffer='',total=0,text='',model='',finish=null,done=false;
 function line(raw){
  if(!raw.startsWith('data:'))return;
  const data=raw.slice(5).trim();if(data==='[DONE]'){done=true;return;}
  if(done||!data)return;
  const event=JSON.parse(data);if(event.error)throw Error('Provider stream error.');
  if(typeof event.model==='string')model=event.model.slice(0,160);
  const c=event.choices?.[0];if(!c)return;
  if(c.error||c.finish_reason==='error'||c.finish_reason==='tool_calls'||c.delta?.tool_calls)throw Error('Unsupported provider output.');
  if(c.finish_reason==='content_filter'||c.delta?.refusal)throw Object.assign(Error('The AI provider declined this request.'),{status:422});
  const delta=c.delta?.content;
  if(typeof delta==='string'&&delta){const remaining=12000-text.length,part=delta.slice(0,remaining);text+=part;if(part)onDelta(part);if(part.length<delta.length){finish='length';done=true;return;}}
  if(c.finish_reason)finish=c.finish_reason;
 }
 try{
  while(!done){if(signal?.aborted)throw Error('AI request cancelled.');const {value,done:ended}=await reader.read();if(ended)break;total+=value.byteLength;if(total>1048576)throw Error('AI stream too large.');buffer+=decoder.decode(value,{stream:true});let n;while((n=buffer.indexOf('\n'))>=0){line(buffer.slice(0,n).replace(/\r$/,''));buffer=buffer.slice(n+1);}if(buffer.length>65536)throw Error('AI event too large.');}
  buffer+=decoder.decode();if(buffer.trim()&&!done)line(buffer.replace(/\r$/,''));
  if(!done&&!finish)throw Error('AI connection ended before completion.');
  return {text,model,finish};
 }finally{try{await reader.cancel();}catch{}reader.releaseLock();}
}

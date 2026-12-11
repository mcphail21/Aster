import {visiblePage} from './pages.mjs';
// Social Planner: event records are scoped to the source audience, never sent to AI providers.
import {notify} from './feed.mjs';
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const err=(error,status=400)=>json({error},status);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const username=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,32}$/.test(x);
const clean=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
const related=(p,q)=>!!p&&!!q&&!p.deleted&&!q.deleted&&!(p.blocked||[]).includes(q.id)&&!(q.blocked||[]).includes(p.id);
const mutual=(p,q)=>related(p,q)&&(p.friends||[]).includes(q.id)&&(q.friends||[]).includes(p.id);
const key=id=>'event:v1:'+id;
async function profile(tx,id,active){if(!username(id)||!active.includes(id))return null;const p=await tx.get('p:'+id);return p&&!p.deleted?p:null;}
export async function eventVisible(tx,e,p,active){
 if(!e||!p||p.deleted||!active.includes(p.id))return false;
 if(e.scope==='personal')return e.owner===p.id;
 const owner=await profile(tx,e.owner,active),author=await profile(tx,e.author,active);
 if(!related(p,owner)||!related(p,author))return false;
 if(e.scope==='feed'){const post=await tx.get('post:'+e.source);return !!post&&!post.hidden&&post.author===e.author&&author.visible===true&&!author.profileSuspended&&(!post.page||!!await visiblePage(tx,{active},p,post.page));}
 if(e.scope==='group'){const g=await tx.get('g:'+e.context);return !!g&&g.members.includes(p.id)&&g.members.includes(e.owner)&&g.members.includes(e.author)&&e.audience.includes(p.id);}
 if(e.scope==='dm'){if(!e.audience.includes(p.id))return false;const other=e.audience.find(x=>x!==p.id);return mutual(p,await profile(tx,other,active));}
 return false;
}
async function sourceFor(tx,d,p,active){
 if(d.scope==='personal')return {scope:'personal',source:'',context:'',author:p.id,audience:[p.id]};
 if(!hex(d.source))return null;
 if(d.scope==='feed'){
  const post=await tx.get('post:'+d.source),a=post&&await profile(tx,post.author,active);
  if(!post||post.hidden||!a||a.visible!==true||a.profileSuspended||!related(p,a)||post.page&&!await visiblePage(tx,{active},p,post.page))return null;
  if(d.private===true)return {scope:'personal',source:'',context:'',author:p.id,audience:[p.id]};
  if(post.author!==p.id)return null;
  return {scope:'feed',source:post.id,context:'',author:post.author,audience:[]};
 }
 if(d.scope==='group'){
  if(!hex(d.context))return null;const g=await tx.get('g:'+d.context);
  if(!g||!g.members.includes(p.id))return null;
  const m=g.messages.find(x=>x.id===d.source&&x.kind==='human');
  if(!m||!related(p,await profile(tx,m.user,active)))return null;
  if(d.private===true)return {scope:'personal',source:'',context:'',author:p.id,audience:[p.id]};
  return {scope:'group',source:m.id,context:g.id,author:m.user,audience:g.members.filter(x=>active.includes(x))};
 }
 if(d.scope==='dm'){
  const other=await profile(tx,d.context,active);if(!mutual(p,other))return null;
  const audience=[p.id,other.id].sort(),context=audience.join(':');
  const dm=await tx.get('dm:'+context),m=dm?.messages.find(x=>x.id===d.source);
  if(!m||!audience.includes(m.from))return null;
  if(d.private===true)return {scope:'personal',source:'',context:'',author:p.id,audience:[p.id]};
  return {scope:'dm',source:m.id,context,author:m.from,audience};
 }
 return null;
}
function details(d,now){
 if(typeof d.title!=='string'||!d.title.trim()||d.title.length>120||typeof d.place!=='string'||d.place.length>160)throw Error('Enter an event name (up to 120 characters) and optional location.');
 if(!Number.isSafeInteger(d.start)||!Number.isSafeInteger(d.end)||d.start<now-86400000||d.start>now+5*366*86400000||d.end<=d.start||d.end-d.start>7*86400000)throw Error('Check the event date, time and duration.');
 return {title:clean(d.title,120),place:clean(d.place,160),start:d.start,end:d.end};
}
async function view(tx,e,p,active){
 const attendees=[];for(const [id,status] of Object.entries(e.responses||{})){
  if(status!=='attend')continue;const q=await profile(tx,id,active);
  if(q&&related(p,q)&&await eventVisible(tx,e,q,active))attendees.push({username:id,name:q.name});
 }
 const owner=await profile(tx,e.owner,active);
 return {id:e.id,scope:e.scope,source:e.source,page:e.scope==='feed'?(await tx.get('post:'+e.source))?.page||null:null,context:e.scope==='dm'?e.audience.find(uid=>uid!==p.id):e.context,title:e.title,place:e.place,start:e.start,end:e.end,owner:owner?.name||p.name,own:e.owner===p.id,status:e.responses?.[p.id]||'none',cancelled:!!e.cancelled,updated:e.updated,attendees};
}
export async function eventStore(tx,b,p,now){
 const d=b.data||{},id=p.id,active=b.active||[];
 if(b.op==='eventList'){
  if(d.scope!==undefined&&!['personal','feed','group','dm'].includes(d.scope))return err('Invalid event scope.');
  const context=d.scope==='dm'&&username(d.context)?[id,d.context].sort().join(':'):d.context;
  const events=[];for(const [,e] of await tx.list({prefix:'event:v1:'})){if(d.scope&&e.scope!==d.scope||context&&e.context!==context)continue;if(await eventVisible(tx,e,p,active))events.push(await view(tx,e,p,active));}
  events.sort((a,c)=>a.start-c.start);return json({events});
 }
 if(b.op==='eventCreate'){
  const source=await sourceFor(tx,d,p,active);if(!source)return err('Event source unavailable or you cannot publish an event there.',404);
  let fields;try{fields=details(d,now);}catch(e){return err(e.message);}
  const all=await tx.list({prefix:'event:v1:'});for(const [k,e] of all){if(e.end<now-30*86400000&&e.scope!=='personal'){await tx.delete(k);all.delete(k);}}
  if(source.scope!=='personal'&&[...all.values()].some(e=>e.scope===source.scope&&e.source===source.source&&e.context===source.context))return err('An event already exists for this post or message.',409);
  if(all.size>=120||[...all.values()].filter(e=>e.owner===id).length>=30)return err('Beta event capacity reached. Remove an old personal event or ask the operator.',429);
  const e={id:b.random,owner:id,...source,...fields,responses:{[id]:'attend'},created:now,updated:now,cancelled:false};
  await tx.put(key(e.id),e);return json({event:await view(tx,e,p,active)});
 }
 if(!hex(d.event))return err('Event unavailable.',404);
 const e=await tx.get(key(d.event));if(!await eventVisible(tx,e,p,active))return err('Event unavailable.',404);
 if(b.op==='eventRespond'){
  if(e.cancelled||e.end<now)return err('This event is cancelled or has ended.',409);
  if(!['attend','maybe','decline','none'].includes(d.status))return err('Choose Attend, Maybe or Decline.');
  if(e.scope==='personal')return err('Personal events are private.');
  e.responses=e.responses||{};if(d.status==='none')delete e.responses[id];else e.responses[id]=d.status;
  await tx.put(key(e.id),e);return json({event:await view(tx,e,p,active)});
 }
 if(e.owner!==id)return err('Only the organiser can change this event.',403);
 if(b.op==='eventUpdate'||b.op==='eventCancel'){
  if(e.cancelled)return err('This event is cancelled.',409);
  if(b.op==='eventUpdate'){let fields;try{fields=details(d,now);}catch(x){return err(x.message);}Object.assign(e,fields);}
  else e.cancelled=true;
  e.updated=now;await tx.put(key(e.id),e);
  for(const [uid,status] of Object.entries(e.responses||{})){if(uid===id||!['attend','maybe'].includes(status))continue;const q=await profile(tx,uid,active);if(q&&await eventVisible(tx,e,q,active))await notify(tx,uid,id,e.cancelled?'eventCancelled':'eventUpdated',e.id,b.invite,now);}
  return json({event:await view(tx,e,p,active)});
 }
 if(b.op==='eventDelete'){
  if(e.scope!=='personal')return err('Cancel shared events instead of deleting them.',403);
  await tx.delete(key(e.id));return json({ok:true});
 }
 return err('Unknown event action.',404);
}
export async function eventAccountData(tx,id){const out=[];for(const [,e] of await tx.list({prefix:'event:v1:'})){if(e.owner===id)out.push({id:e.id,title:e.title,place:e.place,start:e.start,end:e.end,scope:e.scope,status:e.responses?.[id],cancelled:e.cancelled});else if(e.responses?.[id])out.push({id:e.id,status:e.responses[id]});}return out;}
export async function eraseEventAccount(tx,id){for(const [k,e] of await tx.list({prefix:'event:v1:'})){if(e.owner===id||e.author===id||e.scope==='dm'&&e.audience.includes(id)){await tx.delete(k);continue;}let changed=false;if(e.responses&&Object.hasOwn(e.responses,id)){delete e.responses[id];changed=true;}if(e.audience?.includes(id)){e.audience=e.audience.filter(x=>x!==id);changed=true;}if(changed)await tx.put(k,e);}}
export async function eraseSourceEvents(tx,source){for(const [k,e] of await tx.list({prefix:'event:v1:'}))if(e.source===source)await tx.delete(k);}

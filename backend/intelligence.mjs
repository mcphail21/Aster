// V28 intelligence: account-scoped context and consent; no provider calls in this module.
import {eventVisible} from './events.mjs';
import {accountStore} from './account.mjs';
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(error,status=400)=>json({error},status);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const clean=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
const DAY=86400000;
const key=id=>'intelligence:v1:'+id;
const defaultState=()=>({planner:false,memory:true,notes:[]});
const words=s=>new Set((s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)||[]).filter(w=>!['the','and','what','how','for','with','this','that','about','from','have','please','could','would','you','are','can'].includes(w)));
export function retrieveMemory(notes,query,limit=5){const q=words(query);return notes.map(note=>({note,score:[...words(note.title+' '+note.text)].filter(w=>q.has(w)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.note.updated-a.note.updated).slice(0,limit).map(x=>({title:x.note.title,text:x.note.text}));}
export function routeQuestion(text,mode='auto'){
 if(mode==='quick')return {route:'free-quick',maxTokens:350};
 if(mode==='deep'||/\b(?:compare|analyse|analyze|evaluate|explain in detail|step by step|research|pros and cons)\b/i.test(text))return {route:'free-detailed',maxTokens:1200};
 return {route:'free-standard',maxTokens:700};
}
export function plannerIntent(text){const q=text.trim().replace(/[?!.\s]+$/g,'');const m=q.match(/^(?:what(?:'s| is| have i got| do i have| am i doing| have i planned)|show me|show|list|check|tell me|tell me about|do i have (?:anything|any plans|any events))\s+(?:my\s+|on\s+|planned\s+|in my planner\s+)*(?:(?:upcoming\s+)?(?:schedule|calendar|planner|plans|events|tasks|appointments)(?:\s+(?:for|on|this))?\s*)?(today|tomorrow|this week|next 7 days|upcoming)?$/i);if(!m)return null;return /tomorrow/i.test(q)?'tomorrow':/today/i.test(q)?'today':'upcoming';}
// Conservative draft-only intent; keep the user's wording and never invent a time.
export function plannerDraft(text){const q=clean(text,2000).replace(/[.!]+$/g,'');if(!q||q.length>220||/[?\r\n]/.test(q))return null;const explicit=q.match(/^(?:remind me to|add (?:a )?task to|put (?:a )?reminder in my planner to)\s+(.+)$/i);const stated=q.match(/^(?:i have to|i need to|i must)\s+((?:phone|call|ring|email|contact|send|pay|book|collect|pick up|visit|attend|take|buy|cancel|renew|submit|finish|complete|check)\b.+\b(?:today|tomorrow|(?:next\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|in\s+(?:\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:days?|weeks?))(?:\s+(?:morning|afternoon|evening|night))?)$/i);const title=(explicit?.[1]||stated?.[1]||'').trim();return title&&title.length<=200?{title}:null;}
export function safeZone(value){try{if(typeof value!=='string'||value.length>80)return 'UTC';new Intl.DateTimeFormat('en-GB',{timeZone:value}).format();return value;}catch{return 'UTC';}}
// V30.3 Temporal Intelligence: server time, IANA zones and civil-calendar arithmetic.
const WEEKDAYS=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const NUMBER_WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
function civilDay(now,zone){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:safeZone(zone),year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);const get=k=>Number(parts.find(p=>p.type===k).value);return new Date(Date.UTC(get('year'),get('month')-1,get('day'),12));}
const isoDay=d=>d.toISOString().slice(0,10);
const fullDate=(now,zone)=>new Intl.DateTimeFormat('en-GB',{timeZone:safeZone(zone),weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
export function temporalContext(now=Date.now(),zone='UTC'){zone=safeZone(zone);const time=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'}).format(now);return {utc:new Date(now).toISOString(),zone,date:fullDate(now,zone),time};}
export function relativeDate(value,now=Date.now(),zone='UTC'){
 const q=String(value||'').trim().toLowerCase().replace(/[.!?]+$/g,'');const d=civilDay(now,zone);
 const relative=q.match(/\b(today|tomorrow|yesterday|(?:next\s+)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)|in\s+(?:\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:days?|weeks?))(?:\s+(?:morning|afternoon|evening|night))?$/);
 if(!relative)return null;
 const phrase=relative[1];let offset=0;
 if(phrase==='tomorrow')offset=1;else if(phrase==='yesterday')offset=-1;else if(phrase.startsWith('in ')){const [,n,unit]=phrase.match(/^in\s+(\w+)\s+(days?|weeks?)$/);const count=/^\d+$/.test(n)?Number(n):NUMBER_WORDS.indexOf(n);offset=count*(unit.startsWith('week')?7:1);if(count<1||offset>366)return null;}
 else if(phrase.startsWith('next ')){const target=WEEKDAYS.indexOf(phrase.slice(5));const weekday=(d.getUTCDay()+6)%7;offset=7-weekday+(target+6)%7;}
 else if(phrase!=='today')offset=(WEEKDAYS.indexOf(phrase)-d.getUTCDay()+7)%7;
 d.setUTCDate(d.getUTCDate()+offset);return isoDay(d);
}
export function temporalAnswer(text,now=Date.now(),zone='UTC'){
 const q=String(text||'').trim().toLowerCase().replace(/[?!.]+$/g,'').replace(/[’]/g,"'").replace(/\s+/g,' ');const c=temporalContext(now,zone);
 if(/^(?:what time is it(?: now)?|what(?:'s| is) the (?:current )?time(?: now)?|tell me the time|current time|time now)$/.test(q))return 'It is '+c.time+' on '+c.date+' ('+c.zone+').';
 if(/^(?:what (?:day|date) is it(?: today| now)?|what(?:'s| is) (?:today's date|the (?:current )?date(?: today)?|the day today)|what day (?:are we on|is today)|what(?:'s| is) the (?:current )?time and date|what(?:'s| is) the (?:current )?date and time|what time and date is it|today's date|current date)$/.test(q))return 'Today is '+c.date+'. The time is '+c.time+' ('+c.zone+').';
 const m=q.match(/^what (?:day|date) (?:is|will be|will it be) (.+)$/);if(!m)return null;
 if(!/^(?:today|tomorrow|yesterday|(?:next\s+)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)|in\s+(?:\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:days?|weeks?))$/.test(m[1]))return null;
 const date=relativeDate(m[1],now,zone);return date?fullDate(Date.parse(date+'T12:00:00Z'),'UTC')+(m[1].startsWith('next ')?' (using the next Monday–Sunday calendar week).':'.'):null;
}
const dayKey=(t,zone)=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
const dateLabel=(t,zone)=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(t);
async function schedule(tx,p,active,privateOnly=false){
 const tasks=await tx.get('planner:'+p.id)||[],events=[];
 for(const [,e] of await tx.list({prefix:'event:v1:'})){
  if(privateOnly&&(e.scope!=='personal'||e.owner!==p.id))continue;
  if(e.cancelled||!(e.owner===p.id||e.responses?.[p.id]==='attend'||e.responses?.[p.id]==='maybe'))continue;
  if(await eventVisible(tx,e,p,active))events.push({title:e.title,start:e.start,end:e.end,status:e.owner===p.id?'attend':e.responses[p.id],place:e.place||''});
 }
 return {tasks:tasks.filter(t=>!t.done).map(t=>({title:t.title,due:t.due,...(t.dateOnly?{dateOnly:true}:{})})),events:events.sort((a,b)=>a.start-b.start)};
}
function range(schedule,period,now,zone){
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const part=k=>Number(today.find(x=>x.type===k).value);const target=period==='tomorrow'?dayKey(Date.UTC(part('year'),part('month')-1,part('day')+1,12),'UTC'):dayKey(now,zone);
 const match=t=>period==='upcoming'?t>=now&&t<=now+7*DAY:dayKey(t,zone)===target;
 return {events:schedule.events.filter(e=>match(e.start)||period==='today'&&e.start<=now&&e.end>=now).slice(0,15),tasks:schedule.tasks.filter(t=>t.due!==null&&match(t.due)).slice(0,15),undated:period==='upcoming'?schedule.tasks.filter(t=>t.due===null).slice(0,10):[]};
}
export function plannerAnswer(data,period,zone){const lines=['Your ASTER Planner '+(period==='upcoming'?'for the next 7 days':period)+' ('+zone+'):'];for(const e of data.events)lines.push('- '+e.title+' — '+dateLabel(e.start,zone)+(e.place?' · '+e.place:'')+(e.status==='maybe'?' (tentative)':''));for(const t of data.tasks)lines.push('- Task: '+t.title+' — '+(t.dateOnly?new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short',day:'numeric',month:'short'}).format(t.due):dateLabel(t.due,zone)));for(const t of data.undated)lines.push('- Task: '+t.title+' (no due date)');if(lines.length===1)lines.push('No matching events or unfinished tasks are recorded.');lines.push('This uses your ASTER Planner only, not external calendars.');return lines.join('\n').slice(0,3900);}
async function groupAccess(tx,b,p){if(!hex(b.data?.group))return null;const g=await tx.get('g:'+b.data.group);if(!g?.members.includes(p.id)||!g.members.every(id=>b.active.includes(id)))return null;for(const id of g.members){const q=await tx.get('p:'+id);if(!q||q.deleted||(q.blocked||[]).includes(p.id)||(p.blocked||[]).includes(id))return null;}return g;}
const syncKey=id=>'sync:v1:'+id;
function sameMembers(a,b){return a.length===b.length&&a.every(x=>b.includes(x));}
function syncView(s,g,id){const current=sameMembers(s.members,g.members)&&(s.epoch??0)===(g.aiEpoch||0);const responses=current?s.responses:{};const count=Object.keys(responses).length;return {id:s.id,title:s.title,slots:s.slots.map((slot,i)=>({...slot,available:Object.values(responses).filter(a=>a.includes(i)).length})),responded:count,total:g.members.length,myChoices:Object.hasOwn(responses,id)?responses[id]:null,stale:!current,own:s.owner===id};}
export async function intelligenceStore(tx,b,p,now){
 const d=b.data||{},id=p.id,active=b.active||[],k=key(id),state=await tx.get(k)||defaultState();
 if(b.op==='intelligenceState')return json(state);
 if(b.op==='intelligenceSettings'){if(typeof d.planner!=='boolean'||typeof d.memory!=='boolean')return err('Choose permissions.');state.planner=d.planner;state.memory=d.memory;await tx.put(k,state);return json(state);}
 if(b.op==='intelligenceRemember'){if(typeof d.title!=='string'||typeof d.text!=='string'||!d.title.trim()||!d.text.trim()||d.title.length>80||d.text.length>500)return err('Enter a title and note (maximum 80 and 500 characters).');const existing=d.note?state.notes.find(n=>n.id===d.note):null;if(d.note&&!existing)return err('Memory not found.',404);if(!existing&&state.notes.length>=20)return err('Memory limit reached. Remove an old note first.',429);const note={id:existing?.id||b.random,title:clean(d.title,80),text:clean(d.text,500),updated:now};state.notes=state.notes.filter(n=>n.id!==note.id);state.notes.unshift(note);await tx.put(k,state);return json(state);}
 if(b.op==='intelligenceForget'){if(!state.notes.some(n=>n.id===d.note))return err('Memory not found.',404);state.notes=state.notes.filter(n=>n.id!==d.note);await tx.put(k,state);return json(state);}
 if(b.op==='intelligenceContext'){ // internal-only, never exposed directly by the HTTP allowlist
  const query=clean(d.text,2000),period=plannerIntent(query),zone=safeZone(d.zone);
  const result={memoryAllowed:state.memory,notes:state.memory?retrieveMemory(state.notes,query):[],planner:null,localAnswer:null};
  // Drafting does not read the Planner or send data to a provider, even if context was requested.
  const clockAnswer=temporalAnswer(query,now,zone);if(clockAnswer){result.localAnswer=clockAnswer;result.localTemporal=true;return json(result);}
  const draft=plannerDraft(query);if(draft){const date=relativeDate(draft.title,now,zone);result.taskDraft={...draft,date};result.localAnswer='I can add this to your Planner: '+draft.title+'. '+(date?'Suggested date: '+fullDate(Date.parse(date+'T12:00:00Z'),'UTC')+'. ':'')+'Review the date and choose a time if needed. Nothing has been saved yet.';return json(result);}
  if(d.plannerContext===true&&!state.planner)return err('Enable Planner access in AI settings first.',403);
  if(period&&!state.planner){result.localAnswer='Enable Planner access in Personal AI settings to answer questions about your actual schedule. No Planner data was read.';return json(result);}
  if(state.planner&&(period||d.plannerContext===true)){const data=range(await schedule(tx,p,active),period||'upcoming',now,zone);if(period)result.localAnswer=plannerAnswer(data,period,zone);else{const privateData=range(await schedule(tx,p,active,true),'upcoming',now,zone);result.planner={events:privateData.events.slice(0,8),tasks:privateData.tasks.slice(0,8),undated:privateData.undated.slice(0,5),zone,window:'next seven days; personal events only, no shared event details'};}}
  return json(result);
 }
 if(b.op==='intelligencePlanner'){if(!state.planner)return err('Enable Planner access in AI settings first.',403);if(!['today','tomorrow','upcoming'].includes(d.period))return err('Choose a time period.');const zone=safeZone(d.zone);return json({text:plannerAnswer(range(await schedule(tx,p,active),d.period,now,zone),d.period,zone),local:true});}
 if(b.op==='intelligenceTask'){if(!state.planner)return err('Enable Planner access in AI settings first.',403);if(d.confirm!==true)return err('Confirm the task before saving.');return accountStore(tx,{...b,op:'plannerAdd',data:{title:d.title,due:d.due,dateOnly:d.dateOnly}},p,now);}
 if(b.op.startsWith('sync')){
  const g=await groupAccess(tx,b,p);if(!g)return err('Group unavailable.',404);const sk=syncKey(g.id);let s=await tx.get(sk);
  if(b.op==='syncList')return json({owner:g.owner===id,proposal:s&&s.slots.some(x=>x.end>now)?syncView(s,g,id):null});
  if(b.op==='syncCreate'){if(g.owner!==id)return err('Only the group owner can start a scheduling poll.',403);if(!clean(d.title,80)||typeof d.title!=='string'||d.title.length>80||!Array.isArray(d.slots)||d.slots.length<2||d.slots.length>5||d.slots.some(x=>!x||!Number.isSafeInteger(x.start)||!Number.isSafeInteger(x.end)||x.start<=now||x.start>now+90*DAY||x.end<=x.start||x.end-x.start>DAY)||new Set(d.slots.map(x=>x.start)).size!==d.slots.length)return err('Enter a title and 2–5 distinct future time options (within 90 days).');if(s&&s.slots.some(x=>x.end>now)&&sameMembers(s.members,g.members)&&(s.epoch??0)===(g.aiEpoch||0))return err('Close the existing scheduling poll first.',409);s={id:b.random,title:clean(d.title,80),owner:id,members:[...g.members],epoch:g.aiEpoch||0,slots:d.slots.map(x=>({start:x.start,end:x.end})),responses:{}};await tx.put(sk,s);return json({proposal:syncView(s,g,id)});}
  if(!s||s.id!==d.proposal)return err('Scheduling poll unavailable.',404);
  if(b.op==='syncClose'){if(g.owner!==id)return err('Only the group owner can close this poll.',403);await tx.delete(sk);return json({ok:true});}
  if(!sameMembers(s.members,g.members)||(s.epoch??0)!==(g.aiEpoch||0)||!s.slots.some(x=>x.end>now))return err('Group membership or permissions changed. Start a new poll.',409);
  if(b.op==='syncCheck'){if(!state.planner)return err('Enable Planner access in AI settings first.',403);const data=await schedule(tx,p,active);return json({conflicts:s.slots.map(slot=>data.events.some(e=>e.start<slot.end&&e.end>slot.start))});}
  if(b.op==='syncVote'){if(d.confirm!==true||!Array.isArray(d.choices)||d.choices.some(x=>!Number.isInteger(x)||x<0||x>=s.slots.length||s.slots[x].start<=now))return err('Confirm which times you are available.');s.responses={...s.responses,[id]:[...new Set(d.choices)]};await tx.put(sk,s);return json({proposal:syncView(s,g,id)});}
  if(b.op==='syncWithdraw'){delete s.responses[id];await tx.put(sk,s);return json({proposal:syncView(s,g,id)});}
 }
 return err('Unknown intelligence action.',404);
}
export async function intelligenceAccountData(tx,id){const state=await tx.get(key(id))||defaultState(),polls=[];for(const [k,s] of await tx.list({prefix:'sync:v1:'})){const g=await tx.get('g:'+k.slice('sync:v1:'.length));if(g?.members.includes(id)&&sameMembers(s.members,g.members)&&(s.epoch??0)===(g.aiEpoch||0)&&Object.hasOwn(s.responses,id))polls.push({group:g.id,proposal:s.id,choices:s.responses[id]});}return {state,polls};}
export async function eraseIntelligenceAccount(tx,id){await tx.delete(key(id));for(const [k,s] of await tx.list({prefix:'sync:v1:'}))if(s.members.includes(id))await tx.delete(k);}
export async function eraseIntelligenceMemory(tx,id){await tx.delete(key(id));}

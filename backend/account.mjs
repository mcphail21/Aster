import {intelligenceAccountData,eraseIntelligenceAccount,repeatRule,nextRepeat} from './intelligence.mjs';
import {pageAccountData,erasePageAccount} from './pages.mjs';
import {eventAccountData,eraseEventAccount,eraseSourceEvents} from './events.mjs';
// V23 account-scoped privacy controls and personal planner. No secrets in exports.
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(error,status=400)=>json({error},status);
const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export async function accountStore(tx,b,p,now){
 const id=p.id,d=b.data||{},get=k=>tx.get(k),put=(k,v)=>tx.put(k,v),del=k=>tx.delete(k);
 const personalKey='personal:v1:'+id,plannerKey='planner:'+id;
 if(b.op==='plannerList')return json({items:await get(plannerKey)||[]});
 if(b.op==='plannerAdd'||b.op==='plannerUpdate'||b.op==='plannerDelete'){
  const items=await get(plannerKey)||[];
  if(b.op==='plannerAdd'){
   const title=clean(d.title,200);if(!title||typeof d.title!=='string'||d.title.length>200||!hex(b.random))return err('Enter a task of up to 200 characters.');
   if(items.length>=40)return err('Planner is full. Remove a completed task first.',429);
   if(d.due!==null&&(!Number.isSafeInteger(d.due)||d.due<now-86400000||d.due>now+5*366*86400000))return err('Choose a valid reminder date.');
   if(d.dateOnly!==undefined&&typeof d.dateOnly!=='boolean')return err('Invalid date preference.');
   if(d.dateOnly===true&&d.due===null)return err('Choose a due date.');
   const repeating=d.repeat===undefined||d.repeat==='none'?null:repeatRule(d.due,d.repeat,d.zone);
   if(d.repeat!==undefined&&d.repeat!=='none'&&!repeating)return err('Choose a due date, valid time zone and daily or weekly repeat.');
   items.push({id:b.random,title,due:d.due,...(d.dateOnly===true?{dateOnly:true}:{}),...(repeating?{repeat:repeating}:{}),done:false,created:now});
  }else{
   const index=items.findIndex(x=>x.id===d.item);if(index<0)return err('Task not found.',404);
   if(b.op==='plannerDelete')items.splice(index,1);
   else{if(typeof d.done!=='boolean')return err('Invalid task status.');const task=items[index];if(task.repeat&&d.done){if(d.expectedDue!==task.due)return err('This occurrence has changed. Refresh your Planner.',409);const next=nextRepeat(task.due,task.repeat,now);if(next===null)return err('Could not calculate the next occurrence.',409);task.due=next;task.lastCompleted=now;task.done=false;}else task.done=d.done;}
  }
  await put(plannerKey,items);return json({items});
 }
 if(b.op==='accountExport'){
  const profile={username:id,name:p.name,bio:p.bio||'',links:p.links||[],avatar:p.avatar||'',visible:!!p.visible,auth:p.auth||'invite',friends:p.friends||[],following:p.following||[],followers:p.followers||[],blocked:p.blocked||[]};
  const state=await get(personalKey)||{mode:'Neutral',memory:[],threads:[]},threads=[];
  for(const t of state.threads||[]){const full=await get(personalKey+':'+t.id)||t;if(Array.isArray(full.turns))threads.push({id:full.id,title:full.title,updated:full.updated,turns:full.turns});}
  const posts=[],comments=[],reactions=[];
  for(const key of await get('feed:ids')||[]){const post=await get('post:'+key);if(!post)continue;if(post.author===id)posts.push({id:post.id,text:post.text,at:post.at,photo:await get('feed:photo:'+post.id)||''});for(const c of post.comments||[])if(c.author===id)comments.push({post:key,id:c.id,text:c.text,at:c.at});for(const r of post.reactions||[])if(r.user===id)reactions.push({post:key,spark:!!r.spark,relay:!!r.relay,vote:r.vote||''});}
  const groups=[];for(const gid of await get('groups')||[]){const g=await get('g:'+gid);if(!g)continue;const messages=g.messages.filter(m=>m.user===id);if(g.members.includes(id)||messages.length)groups.push({id:g.id,name:g.name,member:g.members.includes(id),messages,notes:(g.aiMemory||[]).filter(x=>x.author===id)});}
  const sentMessages=[];for(const [key,t] of await tx.list({prefix:'dm:'})){if(!key.split(':').slice(1).includes(id)||!Array.isArray(t.messages))continue;const peer=key.split(':').slice(1).find(x=>x!==id);for(const m of t.messages)if(m.from===id)sentMessages.push({peer,id:m.id,text:m.text,at:m.at});}
  return json({format:'TRIN3OS beta personal data export v1',exportedAt:new Date(now).toISOString(),profile,personalAI:{mode:state.mode,memory:state.memory,sharingAllowed:state.sharingVersion===1,threads},posts,comments,reactions,groups,sentMessages,savedPosts:await get('feed:saved:'+id)||[],notifications:await get('notifications:'+id)||[],planner:await get(plannerKey)||[],events:await eventAccountData(tx,id),pages:await pageAccountData(tx,id),intelligence:await intelligenceAccountData(tx,id),feedPreferences:await get('feed:preferences:'+id)||null,scope:'Current retained profile and authored content only. Excludes session credentials, other users’ messages, provider copies, backups and retained moderation records.'});
 }
 if(b.op==='accountDelete'){
  if(id==='owner')return err('The beta operator account requires a separate operator transfer and closure process.',403);
  if(d.confirm!=='DELETE '+id)return err('Type DELETE followed by your username to confirm.');
  await eraseEventAccount(tx,id);await erasePageAccount(tx,id);await eraseIntelligenceAccount(tx,id);
  const state=await get(personalKey);for(const t of state?.threads||[])await del(personalKey+':'+t.id);
  for(const key of [personalKey,plannerKey,'feed:saved:'+id,'notifications:'+id,'feed:last:'+id,'comment:last:'+id,'dm:last:'+id])await del(key);
  for(const h of p.sessions||[])await del('s:'+h);if(p.referral)await del('r:'+p.referral);
  const accounts=await get('auth:accounts')||[];await put('auth:accounts',accounts.filter(x=>x.id!==id));
  await put('auth:pending',(await get('auth:pending')||[]).filter(x=>x.id!==id&&!accounts.some(a=>a.id===id&&a.emailHash===x.emailHash)));
  const groups=await get('groups')||[],remainingGroups=[];
  for(const gid of groups){const key='g:'+gid,g=await get(key);if(!g)continue;if(g.owner===id){await del('i:'+g.invite);await del(key);continue;}const had=g.members.includes(id);const old=g.messages.length;g.messages=g.messages.filter(m=>m.user!==id);if(had||g.messages.length!==old){g.messages=g.messages.filter(m=>m.kind!=='ai');g.members=g.members.filter(x=>x!==id);delete g.last[id];g.aiConsent=[];g.aiMemory=[];g.aiEpoch=(g.aiEpoch||0)+1;g.aiRevision=(g.aiRevision||0)+1;await put(key,g);}remainingGroups.push(gid);}
  await put('groups',remainingGroups);
  const posts=await get('feed:ids')||[],remainingPosts=[];
  for(const pid of posts){const post=await get('post:'+pid);if(!post)continue;if(post.author===id){await del('post:'+pid);await del('feed:photo:'+pid);continue;}const old=(post.comments||[]).length+(post.reactions||[]).length;post.comments=(post.comments||[]).filter(c=>c.author!==id);post.reactions=(post.reactions||[]).filter(r=>r.user!==id);if(old!==post.comments.length+post.reactions.length)await put('post:'+pid,post);remainingPosts.push(pid);}
  await put('feed:ids',remainingPosts);
  for(const [key,t] of await tx.list({prefix:'dm:'})){if(Array.isArray(t.messages)&&key.split(':').slice(1).includes(id))await del(key);}
  for(const [key,q] of await tx.list({prefix:'p:'})){if(q.id===id||q.deleted)continue;let changed=false;for(const field of ['friends','incoming','outgoing','following','followers','blocked']){const arr=q[field]||[],next=arr.filter(x=>x!==id);if(next.length!==arr.length){q[field]=next;changed=true;}}const invites=q.groupInvites||[],next=invites.filter(x=>x.from!==id&&remainingGroups.includes(x.group));if(next.length!==invites.length){q.groupInvites=next;changed=true;}if(q.referredBy===id){q.referredBy=null;changed=true;}if(changed)await put(key,q);}
  for(const [key,items] of await tx.list({prefix:'notifications:'})){const next=items.filter(n=>n.from!==id);if(next.length!==items.length)await put(key,next);}
  for(const [key,items] of await tx.list({prefix:'feed:saved:'})){const next=items.filter(x=>remainingPosts.includes(x));if(next.length!==items.length)await put(key,next);}
  // Retain only a username tombstone so retired invitations cannot recreate this identity.
  // Safety reports are deliberately retained for operator review; third-party copies/backups are outside this operation.
  await put('p:'+id,{id,deleted:true});
  return json({ok:true});
 }
 if(b.op==='operatorRemoveReported'){
  if(id!=='owner')return err('Forbidden.',403);
  const reports=await get('reports')||[],r=reports.find(x=>x.id===d.report);if(!r||!hex(r.message)||r.kind&&r.kind!=='dm')return err('Reported message unavailable.',404);
  let removed=false;
  if(r.kind==='dm'){
   for(const [key,t] of await tx.list({prefix:'dm:'})){if(!Array.isArray(t.messages)||!key.split(':').slice(1).includes(r.by))continue;const m=t.messages.find(x=>x.id===r.message&&x.from===r.user);if(m){t.messages=t.messages.filter(x=>x.id!==r.message);await put(key,t);removed=true;break;}}
  }else{
   for(const gid of await get('groups')||[]){const key='g:'+gid,g=await get(key);if(!g||!g.messages.some(m=>m.id===r.message&&m.user===r.user))continue;g.messages=g.messages.filter(m=>m.id!==r.message);g.aiRevision=(g.aiRevision||0)+1;await put(key,g);removed=true;break;}
  }
  if(!removed)return err('Message already unavailable.',404);
  await eraseSourceEvents(tx,r.message);
  const log=await get('moderation:log')||[];log.push({action:'removeReportedMessage',report:r.id,at:now});await put('moderation:log',log.slice(-100));return json({ok:true});
 }
 if(b.op==='founderPause'){
  if(id!=='owner')return err('Forbidden.',403);
  if(!['registrationPaused','paidAIPaused'].includes(d.control)||typeof d.paused!=='boolean'||d.confirm!==(d.paused?'PAUSE':'RESUME'))return err('Confirm the requested control change.');
  const old=await get('founder:policy:v1')||{},policy={registrationPaused:old.registrationPaused===true,paidAIPaused:old.paidAIPaused===true,[d.control]:d.paused};
  await put('founder:policy:v1',policy);
  const log=await get('founder:audit:v1')||[];log.push({control:d.control,paused:d.paused,at:now});await put('founder:audit:v1',log.slice(-25));return json({policy});
 }
 if(b.op==='operatorStats'){
  if(id!=='owner')return err('Forbidden.',403);
  const profiles=[...(await tx.list({prefix:'p:'})).values()].filter(x=>!x.deleted);
  return json({accounts:profiles.length,visibleProfiles:profiles.filter(x=>x.visible&&!x.profileSuspended).length,registeredAccounts:(await get('auth:accounts')||[]).length,groups:(await get('groups')||[]).length,posts:(await get('feed:ids')||[]).length,openReports:(await get('reports')||[]).length,mode:'restricted beta',billingEnabled:false,policy:{registrationPaused:(await get('founder:policy:v1'))?.registrationPaused===true,paidAIPaused:(await get('founder:policy:v1'))?.paidAIPaused===true},audit:(await get('founder:audit:v1')||[]).slice(-10).reverse(),suspendedProfiles:profiles.filter(x=>x.profileSuspended===true).length});
 }
 return err('Unknown account action.',404);
}

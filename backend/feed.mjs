import {visiblePage,pageStaff,pageCanPost,feedCategories,localMatch} from './pages.mjs';
// V18 closed-beta feed. All operations run in the authenticated social storage transaction.
const validId=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const clean=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const err=(error,status=400)=>json({error},status);
export async function notify(tx,to,from,kind,ref,id,now){
 if(to===from)return;
 const key='notifications:'+to,items=await tx.get(key)||[];
 // Coalesce unread repeats for the same actor, event and destination.
 const remaining=items.filter(x=>x.read||x.from!==from||x.kind!==kind||x.ref!==ref);
 remaining.push({id,from,kind,ref,at:now,read:false});await tx.put(key,remaining.slice(-60));
}
function photoData(value){
 if(value===undefined||value==='')return '';
 if(typeof value!=='string'||value.length>28000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error('Choose a compressed JPEG photo.');
 const bytes=atob(value.slice(23));if(bytes.length<20||bytes.charCodeAt(0)!==255||bytes.charCodeAt(1)!==216||bytes.charCodeAt(bytes.length-2)!==255||bytes.charCodeAt(bytes.length-1)!==217)throw Error('Invalid JPEG photo.');
 return value;
}
export async function feedStore(tx,b,p,now){
 const id=p.id,d=b.data||{},get=k=>tx.get(k),put=(k,v)=>tx.put(k,v),del=k=>tx.delete(k);
 const ids=await get('feed:ids')||[], profiles=new Map([[id,p]]),saved=await get('feed:saved:'+id)||[];
 async function user(x){if(!b.active.includes(x))return null;if(!profiles.has(x))profiles.set(x,await get('p:'+x));return profiles.get(x);}
 function related(a,q){return !(a.blocked||[]).includes(q.id)&&!(q.blocked||[]).includes(a.id);}
 async function canSee(x){const q=await user(x);return !!q&&!q.deleted&&(x===id||(q.visible===true&&!q.profileSuspended&&related(p,q)));}
 async function postView(post){
  const q=await user(post.author);if(!q)return null;const page=post.page?await visiblePage(tx,b,p,post.page):null;if(post.page&&!page)return null;
  const reactors=[];for(const r of post.reactions||[])if(await canSee(r.user))reactors.push(r);
  const comments=[];for(const c of post.comments||[]){if(c.hidden||!await canSee(c.author))continue;const a=await user(c.author);comments.push({id:c.id,author:c.author,name:a.name,text:c.text,at:c.at,own:c.author===id,canDelete:c.author===id||post.author===id||pageStaff(page,id)});}
  const mine=reactors.find(r=>r.user===id)||{};
  return {id:post.id,author:post.author,name:q.name,avatar:q.avatar||'',page:page?{id:page.id,name:page.name,type:page.type,verified:!!page.verified,area:page.area||''}:null,text:post.text,photo:post.photo?await get('feed:photo:'+post.id)||'':'',saved:saved.includes(post.id),at:post.at,own:post.author===id,canDelete:post.author===id||pageStaff(page,id),canPin:pageStaff(page,id),pinned:page?.pinned===post.id,sparks:reactors.filter(r=>r.spark).length,relays:reactors.filter(r=>r.relay).length,agree:reactors.filter(r=>r.vote==='agree').length,disagree:reactors.filter(r=>r.vote==='disagree').length,mine:{spark:!!mine.spark,relay:!!mine.relay,vote:mine.vote||''},comments};
 }
 async function getPost(key){if(!validId(key))return null;return await get('post:'+key);}
 const publishAllowed=p.visible===true&&!p.profileSuspended;
 if(b.op==='feedList'){
  const mode=d.mode||'discover';if(!['discover','following','profile','saved','search','friends','public','community','business','news','page','custom','local'].includes(mode))return err('Unknown feed.');
  if(mode==='profile'&&!await canSee(d.username))return err('Profile unavailable.',404);
  const query=clean(d.query,100).toLowerCase();if(mode==='search'&&!query)return err('Enter a search term.');
  if(mode==='page'&&!await visiblePage(tx,b,p,d.page))return err('Page unavailable.',404);
  const prefs=await get('feed:preferences:'+id)||{categories:feedCategories,area:''};const area=clean(d.area,80)||prefs.area;
  const items=[];
  for(const key of ids.slice().reverse()){
   const post=await getPost(key);if(!post||post.hidden||!await canSee(post.author))continue;
   const page=post.page?await visiblePage(tx,b,p,post.page):null;if(post.page&&!page)continue;
   if(mode==='page'&&post.page!==d.page)continue;
   if(mode==='local'&&(!page||!localMatch(page.area,area)))continue;
   if(mode==='custom'){const cats=prefs.categories;if(page?!cats.includes(page.type)&&!(cats.includes('following')&&page.followers.includes(id)):!cats.includes('people')&&!(cats.includes('friends')&&(p.friends||[]).includes(post.author))&&!(cats.includes('following')&&(p.following||[]).includes(post.author)) )continue;}
   if(['public','community','business','news'].includes(mode)&&page?.type!==mode)continue;
   if(mode==='friends'&&(page||post.author!==id&&!(p.friends||[]).includes(post.author)))continue;
   let via=null,activityAt=post.at;
   if(mode==='profile'&&(post.author!==d.username||page))continue;
   if(mode==='saved'&&!saved.includes(post.id))continue;
   if(mode==='search'&&!post.text.toLowerCase().includes(query))continue;
   if(mode==='following'&&post.author!==id&&!(p.following||[]).includes(post.author)&&!page?.followers.includes(id)){
    for(const r of post.reactions||[])if(r.relay&&(p.following||[]).includes(r.user)&&await canSee(r.user)&&(!via||r.relayAt>activityAt)){via={username:r.user,name:(await user(r.user)).name};activityAt=r.relayAt;}
    if(!via)continue;
   }
   const v=await postView(post);if(v)items.push({...v,via,activityAt});
  }
  items.sort((a,c)=>(mode==='page'?Number(c.pinned)-Number(a.pinned):0)||c.activityAt-a.activityAt);return json({posts:items.slice(0,20),canPublish:publishAllowed,limited:items.length>20});
 }
 if(b.op==='feedCreate'){
  if(!publishAllowed)return err('Enable profile visibility before publishing to TRIN3OS.',403);
  let page=null;if(d.page){page=await visiblePage(tx,b,p,d.page);if(!page||!pageCanPost(page,id))return err('You cannot publish to this page.',403);}
  let photo;try{photo=photoData(d.photo);}catch(e){return err(e.message);}
  const text=clean(d.text,2000);if((!text&&!photo)||typeof d.text!=='string'||d.text.length>2000)return err('Write a post of up to 2,000 characters or attach a photo.');
  const existing=await getPost(b.random);if(existing){const originalPhoto=existing.photo?await get('feed:photo:'+existing.id)||'':'';if(existing.author!==id||existing.page!==(page?.id||null)||existing.text!==text||originalPhoto!==photo)return err('Submission identifier already used.',409);if(existing.hidden)return err('Post unavailable.',404);return json({post:await postView(existing),duplicate:true});}
  if(ids.length>=120)return err('Beta feed capacity reached. Delete an older post first.',429);
  const recent=await get('feed:last:'+id)||0;if(now-recent<1500)return err('Please slow down.',429);
  const post={id:b.random,author:id,page:page?.id||null,text,photo:!!photo,at:now,reactions:[],comments:[]};if(photo)await put('feed:photo:'+post.id,photo);
  await put('post:'+post.id,post);await put('feed:ids',[...ids,post.id]);await put('feed:last:'+id,now);
  if(page?.notifications)for(const uid of page.alerts){if(uid===id||!page.followers.includes(uid)||!b.active.includes(uid))continue;const q=await user(uid);if(q&&!q.deleted&&related(p,q)&&await visiblePage(tx,b,q,page.id))await notify(tx,uid,id,'pagePost',post.id,b.random,now);}
  return json({post:await postView(post)});
 }
 const post=await getPost(d.post);
 if(!post)return err('Post unavailable.',404);
 if(b.op==='feedModerate'){if(id!=='owner')return err('Forbidden.',403);if(typeof d.hidden!=='boolean')return err('Invalid moderation action.');post.hidden=d.hidden;await put('post:'+post.id,post);return json({ok:true});}
 if(b.op==='feedDelete'){if(post.author!==id&&(!post.page||!pageStaff(await get('socialPage:'+post.page),id)))return err('Only the author or page owner can delete this post.',403);await del('post:'+post.id);await del('feed:photo:'+post.id);await put('feed:ids',ids.filter(x=>x!==post.id));return json({ok:true});}
 if(b.op==='feedReportedPhoto'){if(id!=='owner')return err('Forbidden.',403);const reports=await get('reports')||[];if(!reports.some(r=>r.kind==='feedPost'&&r.post===post.id&&r.id===d.report))return err('Report unavailable.',404);return json({photo:await get('feed:photo:'+post.id)||''});}
 if(post.hidden||!await canSee(post.author)||post.page&&!await visiblePage(tx,b,p,post.page))return err('Post unavailable.',404);
 if(b.op==='feedGet')return json({post:await postView(post)});
 if(b.op==='feedSave'){if(typeof d.enabled!=='boolean')return err('Invalid save action.');const next=saved.filter(x=>x!==post.id&&ids.includes(x));if(d.enabled){if(next.length>=60)return err('Saved post limit reached.',429);next.push(post.id);}await put('feed:saved:'+id,next);return json({ok:true});}
 if(b.op==='feedReact'){
  if(post.page&&(await get('socialPage:'+post.page))?.banned?.includes(id))return err('You cannot participate in this group.',403);
  if(!publishAllowed)return err('Enable your profile before interacting.',403);
  if(!['spark','relay','agree','disagree'].includes(d.action)||typeof d.enabled!=='boolean')return err('Invalid reaction.');
  const r=post.reactions.find(x=>x.user===id)||{user:id,spark:false,relay:false,vote:'',relayAt:0};const changed=d.action==='spark'?!r.spark:d.action==='relay'?!r.relay:r.vote!==d.action;
  if(d.action==='spark')r.spark=d.enabled;
  else if(d.action==='relay'){if(d.enabled&&!r.relay)r.relayAt=now;r.relay=d.enabled;}
  else if(d.enabled)r.vote=d.action;else if(r.vote===d.action)r.vote='';
  post.reactions=post.reactions.filter(x=>x.user!==id);
  if(r.spark||r.relay||r.vote)post.reactions.push(r);
  await put('post:'+post.id,post);if(d.enabled&&changed)await notify(tx,post.author,id,d.action,post.id,b.random,now);return json({post:await postView(post)});
 }
 if(b.op==='feedComment'){
  if(post.page&&(await get('socialPage:'+post.page))?.banned?.includes(id))return err('You cannot participate in this group.',403);
  if(!publishAllowed)return err('Enable your profile before commenting.',403);
  const text=clean(d.text,500);if(!text||typeof d.text!=='string'||d.text.length>500)return err('Write a comment of up to 500 characters.');
  if(post.comments.length>=40)return err('Beta comment capacity reached.',429);
  const recent=await get('comment:last:'+id)||0;if(now-recent<1000)return err('Please slow down.',429);
  post.comments.push({id:b.random,author:id,text,at:now});await put('post:'+post.id,post);await put('comment:last:'+id,now);await notify(tx,post.author,id,'comment',post.id,b.random,now);return json({post:await postView(post)});
 }
 if(b.op==='feedCommentDelete'){
  const c=post.comments.find(x=>x.id===d.comment);if(!c)return err('Comment unavailable.',404);
  if(c.author!==id&&post.author!==id&&id!=='owner'&&!(post.page&&pageStaff(await get('socialPage:'+post.page),id)))return err('Forbidden.',403);
  post.comments=post.comments.filter(x=>x.id!==c.id);await put('post:'+post.id,post);return json({ok:true});
 }
 if(b.op==='feedReport'){
  const c=d.comment?post.comments.find(x=>x.id===d.comment&&!x.hidden):null;
  if(d.comment&&(!c||!await canSee(c.author)))return err('Comment unavailable.',404);
  const author=c?c.author:post.author;if(author===id)return err('Cannot report your own content.');
  const reason=clean(d.reason,200);if(!reason)return err('Enter a reason.');
  const reports=await get('reports')||[],kind=c?'feedComment':'feedPost';
  if(reports.some(x=>x.by===id&&x.kind===kind&&x.post===post.id&&x.comment===(c?.id||null)))return json({ok:true});
  if(reports.length>=50)return err('Report queue full. Contact the beta operator.',429);
  reports.push({id:b.random,kind,by:id,group:'TRIN3OS feed',user:author,post:post.id,comment:c?.id||null,text:c?c.text:post.text,photo:!c&&!!post.photo,reason,at:now});await put('reports',reports);return json({ok:true});
 }
 return err('Unknown feed operation.',404);
}

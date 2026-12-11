const types=['public','community','business','news'];
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const err=(error,status=400)=>json({error},status);
const key=id=>'socialPage:'+id;
export async function visiblePage(tx,b,p,id){
 if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))return null;
 const page=await tx.get(key(id));if(!page||page.hidden||!b.active.includes(page.owner))return null;
 const owner=await tx.get('p:'+page.owner);
 if(!owner||owner.deleted||!owner.visible||owner.profileSuspended||(p.blocked||[]).includes(owner.id)||(owner.blocked||[]).includes(p.id))return null;
 return page;
}
function view(page,id){return {id:page.id,name:page.name,description:page.description,type:page.type,owner:page.owner,own:page.owner===id,following:page.followers.includes(id),alerts:page.alerts.includes(id),notifications:page.notifications,followers:page.followers.length,canPost:page.owner===id||(['public','community'].includes(page.type)&&page.followers.includes(id))};}
export async function pagesStore(tx,b,p,now){
 const d=b.data||{},id=p.id;
 if(b.op==='pageList'){const pages=[];for(const [,item] of await tx.list({prefix:'socialPage:'})){const page=await visiblePage(tx,b,p,item.id);if(page)pages.push(view(page,id));}return json({pages});}
 if(b.op==='pageCreate'){
  if(!p.visible||p.profileSuspended)return err('Enable profile visibility first.',403);
  if(!types.includes(d.type)||typeof d.name!=='string'||!d.name.trim()||d.name.length>60||typeof d.description!=='string'||d.description.length>240||typeof d.notifications!=='boolean')return err('Check page details.');
  const all=await tx.list({prefix:'socialPage:'});if(all.size>=60||[...all.values()].filter(x=>x.owner===id).length>=5)return err('Beta page limit reached.',429);
  const page={id:b.random,owner:id,type:d.type,name:d.name.trim(),description:d.description.trim(),notifications:d.notifications,followers:[id],alerts:[],created:now};
  await tx.put(key(page.id),page);return json({page:view(page,id)});
 }
 if(b.op==='pageModerate'){if(id!=='owner')return err('Forbidden.',403);const page=await tx.get(key(d.page));if(!page)return err('Page unavailable.',404);page.hidden=true;await tx.put(key(page.id),page);return json({ok:true});}
 const page=await visiblePage(tx,b,p,d.page);if(!page)return err('Page unavailable.',404);
 if(b.op==='pageView')return json({page:view(page,id)});
 if(b.op==='pageFollow'){if(typeof d.follow!=='boolean'||page.owner===id)return err('Invalid follow action.');page.followers=page.followers.filter(x=>x!==id);if(d.follow)page.followers.push(id);else page.alerts=page.alerts.filter(x=>x!==id);}
 else if(b.op==='pageAlerts'){if(typeof d.enabled!=='boolean'||!page.notifications||!page.followers.includes(id))return err('Follow a page with notifications enabled first.',403);page.alerts=page.alerts.filter(x=>x!==id);if(d.enabled)page.alerts.push(id);}
 else if(b.op==='pageSettings'){if(page.owner!==id)return err('Forbidden.',403);if(typeof d.notifications!=='boolean')return err('Invalid setting.');page.notifications=d.notifications;if(!page.notifications)page.alerts=[];}
 else if(b.op==='pageReport'){if(page.owner===id)return err('Cannot report your own page.');const reason=typeof d.reason==='string'?d.reason.trim().slice(0,200):'';if(!reason)return err('Enter a reason.');const reports=await tx.get('reports')||[];if(reports.some(r=>r.kind==='page'&&r.page===page.id&&r.by===id))return json({ok:true});if(reports.length>=50)return err('Report queue full.',429);reports.push({id:b.random,kind:'page',page:page.id,by:id,user:page.owner,group:'Public page',text:page.name+' — '+page.description,reason,at:now});await tx.put('reports',reports);return json({ok:true});}
 else if(b.op==='pageDelete'){if(page.owner!==id)return err('Forbidden.',403);await removePage(tx,page);return json({ok:true});}
 else return err('Unknown page action.',404);
 await tx.put(key(page.id),page);return json({page:view(page,id)});
}
async function removePage(tx,page){const ids=await tx.get('feed:ids')||[],keep=[];for(const id of ids){const post=await tx.get('post:'+id);if(post?.page===page.id){await tx.delete('post:'+id);await tx.delete('feed:photo:'+id);}else keep.push(id);}await tx.put('feed:ids',keep);await tx.delete(key(page.id));}
export async function pageAccountData(tx,id){const result=[];for(const [,p] of await tx.list({prefix:'socialPage:'}))if(p.owner===id||p.followers.includes(id))result.push({id:p.id,name:p.name,type:p.type,own:p.owner===id,following:p.followers.includes(id),alerts:p.alerts.includes(id)});return result;}
export async function erasePageAccount(tx,id){for(const [k,p] of await tx.list({prefix:'socialPage:'})){if(p.owner===id){await removePage(tx,p);continue;}if(p.followers.includes(id)||p.alerts.includes(id)){p.followers=p.followers.filter(x=>x!==id);p.alerts=p.alerts.filter(x=>x!==id);await tx.put(k,p);}}}

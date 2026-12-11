// ATLAS / cinematic art. Original deterministic vector scenes; no external requests,
// raster screenshots, text baked into artwork, or dependence on a device pixel ratio.
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const n=x=>Number(x.toFixed(2));
function stars(seed,h,count,quiet=false){
 const r=rng(seed);let out='';
 for(let i=0;i<count;i++){const x=r()*800,y=r()*h;if(quiet&&y>83&&y<183&&x>120&&x<680)continue;const b=r(),rad=b>.97?.95:b>.8?.55:.22+r()*.25;
 out+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(rad)+'" fill="'+(i%5===0?'#8fbbef':'#dceeff')+'" opacity="'+n(.16+b*.72)+'"/>';
 if(b>.989)out+='<path d="M'+n(x-2.6)+' '+n(y)+'h5.2M'+n(x)+' '+n(y-2.6)+'v5.2" stroke="#a5d9ff" stroke-width=".3" opacity=".7"/>';
 }return out;
}
function dust(seed,h,count){
 const r=rng(seed);let out='';
 for(let i=0;i<count;i++){const x=r()*800,y=h*.58-65*Math.sin(x/800*Math.PI)+((r()+r()+r())-1.5)*55;const b=r();if(y<0||y>h)continue;out+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(.14+b*.48)+'" fill="'+(i%4===0?'#b3d9ff':'#3987d1')+'" opacity="'+n(.05+b*.28)+'"/>';}return out;
}
const defs='<defs>'+
 '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#010306"/><stop offset=".6" stop-color="#020812"/><stop offset="1" stop-color="#010204"/></linearGradient>'+
 '<radialGradient id="neb"><stop stop-color="#124888" stop-opacity=".32"/><stop offset=".42" stop-color="#08264b" stop-opacity=".21"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="halo"><stop stop-color="#e2faff" stop-opacity=".9"/><stop offset=".07" stop-color="#8de0ff" stop-opacity=".8"/><stop offset=".26" stop-color="#1685ff" stop-opacity=".27"/><stop offset="1" stop-color="#0067ff" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="ring" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#143b78" stop-opacity=".08"/><stop offset=".2" stop-color="#326cb8"/><stop offset=".46" stop-color="#d4f7ff"/><stop offset=".53" stop-color="#65c9ff"/><stop offset=".78" stop-color="#287ddb"/><stop offset="1" stop-color="#123463" stop-opacity=".1"/></linearGradient>'+
 '<linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#183c65"/><stop offset=".03" stop-color="#0a2140"/><stop offset=".24" stop-color="#020b17"/><stop offset="1" stop-color="#000103"/></linearGradient>'+
 '<linearGradient id="atmos" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#0a3f82" stop-opacity=".08"/><stop offset=".2" stop-color="#1677d5"/><stop offset=".48" stop-color="#d8f8ff"/><stop offset=".58" stop-color="#79d9ff"/><stop offset=".83" stop-color="#1a7be0"/><stop offset="1" stop-color="#0d437c" stop-opacity=".1"/></linearGradient>'+
 '<radialGradient id="sphere" cx=".32" cy=".2" r=".84"><stop stop-color="#9fc8e4"/><stop offset=".12" stop-color="#31577c"/><stop offset=".36" stop-color="#142c49"/><stop offset=".69" stop-color="#030c1b"/><stop offset=".91" stop-color="#06182d"/><stop offset="1" stop-color="#183f67"/></radialGradient>'+
 '<radialGradient id="shade" cx=".19" cy=".12" r=".95"><stop stop-color="#01040b" stop-opacity="0"/><stop offset=".43" stop-color="#01050d" stop-opacity=".08"/><stop offset=".85" stop-color="#00040c" stop-opacity=".74"/><stop offset="1" stop-color="#00040a" stop-opacity=".45"/></radialGradient>'+
 '<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e6faff"/><stop offset=".22" stop-color="#8ad8ff"/><stop offset=".52" stop-color="#174a91" stop-opacity=".3"/><stop offset=".8" stop-color="#2585da"/><stop offset="1" stop-color="#b7eaff"/></linearGradient>'+
 '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#010204" stop-opacity="0"/><stop offset=".68" stop-color="#010204" stop-opacity=".15"/><stop offset="1" stop-color="#010204"/></linearGradient>'+
 '<filter id="clouds" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".032 .048" numOctaves="4" seed="19" result="noise"/><feColorMatrix in="noise" type="matrix" values="0 0 0 0 .62 0 0 0 0 .78 0 0 0 0 .94 2.5 0 0 0 -1.15"/></filter>'+
 '<filter id="terrain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".019 .028" numOctaves="5" seed="33" result="noise"/><feColorMatrix in="noise" type="matrix" values="0 0 0 0 .22 0 0 0 0 .34 0 0 0 0 .45 2.7 0 0 0 -1.24"/></filter>'+
 '</defs>';
function star(x,y,r){return '<g transform="translate('+x+' '+y+')"><circle r="'+r*1.6+'" fill="url(#halo)"/><path d="M0 '+(-r)+' Q'+n(r*.08)+' '+n(-r*.16)+' '+r+' 0 Q'+n(r*.08)+' '+n(r*.16)+' 0 '+r+' Q'+n(-r*.08)+' '+n(r*.16)+' '+(-r)+' 0 Q'+n(-r*.08)+' '+n(-r*.16)+' 0 '+(-r)+'Z" fill="#dff7ff"/><path d="M0 '+(-r*.75)+' L0 '+r*.75+'M'+(-r*.75)+' 0H'+r*.75+'" stroke="#fff" stroke-width=".6" opacity=".85"/><circle r="2.2" fill="#fff"/></g>';}
function orbit(cx,cy,rx,ry,tilt,front){
 const d=front?'M'+(-rx)+' 0 A'+rx+' '+ry+' 0 0 0 '+rx+' 0':'M'+rx+' 0 A'+rx+' '+ry+' 0 0 0 '+(-rx)+' 0';
 return '<g transform="translate('+cx+' '+cy+') rotate('+tilt+')"><path d="'+d+'" fill="none" stroke="#176fd3" stroke-opacity=".09" stroke-width="13"/><path d="'+d+'" fill="none" stroke="#268bff" stroke-opacity=".19" stroke-width="6"/><path d="'+d+'" fill="none" stroke="url(#ring)" stroke-width="2.6"/><path d="'+d+'" fill="none" stroke="#ddf9ff" stroke-opacity=".56" stroke-width=".55"/></g>';
}
function horizon(id,cx,cy,r,w,h,opacity=1){
 const top=cy-r;const clip='<clipPath id="'+id+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/></clipPath>';
 const arc=(rr,colour,width,alpha)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+rr+'" fill="none" stroke="'+colour+'" stroke-width="'+width+'" opacity="'+alpha+'"/>';
 return '<g opacity="'+opacity+'">'+clip+'<g clip-path="url(#'+id+')"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#earth)"/><rect x="0" y="'+top+'" width="'+w+'" height="'+Math.max(1,h-top)+'" filter="url(#terrain)" opacity=".65"/><rect x="0" y="'+top+'" width="'+w+'" height="'+Math.max(1,h-top)+'" filter="url(#clouds)" opacity=".48"/><rect y="'+top+'" width="'+w+'" height="'+Math.max(1,h-top)+'" fill="url(#fade)"/></g>'+arc(r+6,'#0d55ae',12,.12)+arc(r+3,'#2388ed',6,.28)+arc(r+1,'url(#atmos)',2.5,.96)+arc(r-1,'#8bcaff',.7,.8)+'</g>';
}
function scene(w,h,body){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 800 '+h/2+'">'+defs+body+'</svg>';}
const header=scene(1600,512,'<rect width="800" height="256" fill="#000"/><ellipse cx="400" cy="52" rx="315" ry="86" fill="url(#neb)"/>'+stars(721,256,200,true)+orbit(400,49,207,30,-2,false)+orbit(400,49,207,30,-2,true)+star(400,45,43)+horizon('earthHeader',400,1483,1300,800,256)+'<rect y="238" width="800" height="18" fill="url(#fade)"/>');
const hero=scene(1600,444,'<rect width="800" height="222" fill="url(#bg)"/><ellipse cx="145" cy="83" rx="250" ry="105" fill="url(#neb)" transform="rotate(-22 145 83)"/><ellipse cx="657" cy="105" rx="260" ry="95" fill="url(#neb)" transform="rotate(-20 657 105)"/>'+stars(918,222,310)+dust(155,222,420)+horizon('earthRight',1000,677,560,800,222,.8)+orbit(400,106,225,54,-20,false)+'<circle cx="400" cy="103" r="102" fill="#167cdd" opacity=".07"/><clipPath id="globe"><circle cx="400" cy="103" r="96"/></clipPath><g clip-path="url(#globe)"><circle cx="400" cy="103" r="96" fill="url(#sphere)"/><rect x="304" y="7" width="192" height="192" filter="url(#terrain)" opacity=".8"/><rect x="304" y="7" width="192" height="192" filter="url(#clouds)" opacity=".58"/><circle cx="400" cy="103" r="96" fill="url(#shade)"/></g><circle cx="400" cy="103" r="96" fill="none" stroke="url(#rim)" stroke-width="3"/><circle cx="400" cy="103" r="97.8" fill="none" stroke="#398fe1" stroke-width=".9" opacity=".6"/><path d="M324 47 A96 96 0 0 1 383 8" fill="none" stroke="#d4f1ff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>'+orbit(400,106,225,54,-20,true)+star(400,102,50)+'<rect y="207" width="800" height="15" fill="url(#fade)"/>');
const uri=svg=>'data:image/svg+xml,'+encodeURIComponent(svg).replace(/'/g,'%27');
export const headerArt=uri(header);
export const heroArt=uri(hero);

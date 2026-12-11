// V32: bounded attachment validation. Raw files are never persisted.
export const ATTACHMENT_LIMIT=180000;
const JPEG_PREFIX='data:image/jpeg;base64,';
export function validateImage(value){
 if(typeof value!=='string'||!value.startsWith(JPEG_PREFIX)||value.length>ATTACHMENT_LIMIT)throw Error('Choose a smaller JPEG image.');
 const encoded=value.slice(JPEG_PREFIX.length);
 if(!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)||encoded.length%4!==0)throw Error('Invalid image encoding.');
 const raw=atob(encoded);
 if(raw.length<12||raw.charCodeAt(0)!==255||raw.charCodeAt(1)!==216||raw.charCodeAt(2)!==255||raw.charCodeAt(raw.length-2)!==255||raw.charCodeAt(raw.length-1)!==217)throw Error('Invalid JPEG image.');
 // Require a normal bounded frame dimension before forwarding to a decoder.
 let i=2,frame=false;
 while(i+4<raw.length){if(raw.charCodeAt(i++)!==255)throw Error('Invalid JPEG segment.');let marker=raw.charCodeAt(i++);while(marker===255&&i<raw.length)marker=raw.charCodeAt(i++);if(marker===218)break;if(marker===217)break;
  const n=raw.charCodeAt(i)*256+raw.charCodeAt(i+1);if(n<2||i+n>raw.length)throw Error('Invalid JPEG segment.');
  if([192,193,194].includes(marker)){if(n<8)throw Error('Invalid JPEG frame.');const h=raw.charCodeAt(i+3)*256+raw.charCodeAt(i+4),w=raw.charCodeAt(i+5)*256+raw.charCodeAt(i+6);if(!h||!w||h>1600||w>1600)throw Error('Image dimensions exceed the beta limit.');frame=true;}
  i+=n;
 }
 if(!frame)throw Error('Unsupported JPEG frame.');
 return value;
}
export function validateAttachment(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['kind','name','image','text','coverage'].includes(k)))throw Error('Invalid attachment.');
 if(typeof value.name!=='string'||!value.name.trim()||value.name.length>120||/[\u0000-\u001f\u007f]/.test(value.name))throw Error('Invalid attachment name.');
 const name=value.name.trim();
 if(value.coverage!==undefined&&(typeof value.coverage!=='string'||value.coverage.length>400||!value.coverage.trim()||/[\u0000-\u001f\u007f]/.test(value.coverage)))throw Error('Invalid document extraction coverage.');
 if(value.kind==='image'&&value.text===undefined&&value.coverage===undefined)return {kind:'image',name,image:validateImage(value.image)};
 if(value.kind==='text'&&value.image===undefined&&typeof value.text==='string'&&value.text.trim()&&value.text.length<=9000&&!value.text.includes('\u0000'))return {kind:'text',name,text:value.text,...(value.coverage?{coverage:value.coverage}:{})};
 throw Error('Unsupported or oversized attachment. Select an excerpt of up to 9,000 characters.');
}

// Browser-only, bounded extraction. No original document is uploaded.
// The factory is embedded into the existing inline ASTER client.
export function documentExtractor(){
 const MAX_FILE=8000000,MAX_ENTRY=2000000,MAX_EXPANDED=8000000,LIMIT=9000;
 const utf8=new TextDecoder('utf-8',{fatal:true});
 const local=(node,name)=>Array.from(node.getElementsByTagNameNS('*',name));
 const children=(node,name)=>Array.from(node.children).filter(n=>n.localName===name);
 function parseXML(bytes){
  const text=utf8.decode(bytes);
  if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('External entities are not supported.');
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagNameNS('*','parsererror').length)throw Error('This Office file contains invalid XML.');
  return doc;
 }
 async function openZip(bytes){
  if(bytes.length>MAX_FILE||bytes.length<22)throw Error('Choose an Office document under 8 MB.');
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===bytes.length){end=i;break;}
  if(end<0)throw Error('Invalid Office ZIP file.');
  const count=v.getUint16(end+10,true),size=v.getUint32(end+12,true),start=v.getUint32(end+16,true);
  if(v.getUint16(end+4,true)||v.getUint16(end+6,true)||v.getUint16(end+8,true)!==count||count>2048||start+size!==end)throw Error('Unsupported ZIP archive (split, ZIP64 or oversized).');
  const entries=new Map();let p=start,expanded=0;
  for(let i=0;i<count;i++){
   if(p+46>end||v.getUint32(p,true)!==0x02014b50)throw Error('Invalid ZIP directory.');
   const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),packed=v.getUint32(p+20,true),plain=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),offset=v.getUint32(p+42,true),crc=v.getUint32(p+16,true),next=p+46+nl+xl+cl;
   if(next>end||!nl||v.getUint16(p+34,true)||flags&1||packed===0xffffffff||plain===0xffffffff||offset===0xffffffff)throw Error('Encrypted or unsupported Office archive.');
   const name=utf8.decode(bytes.subarray(p+46,p+46+nl));
   if(name.includes('\\')||name.includes('\u0000')||name.startsWith('/')||name.split('/').includes('..')||entries.has(name))throw Error('Invalid ZIP entry name.');
   entries.set(name,{flags,method,packed,plain,offset,crc});p=next;
  }
  if(p!==end)throw Error('Invalid ZIP directory size.');
  // Only selected XML entries are expanded. Validate size and checksum before parsing.
  const cache=new Map();
  function crc32(data){let crc=0xffffffff;for(const b of data){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
  async function get(name){
   if(cache.has(name))return cache.get(name);
   const e=entries.get(name);if(!e)return null;
   if(e.plain>MAX_ENTRY||expanded+e.plain>MAX_EXPANDED||![0,8].includes(e.method)||e.offset+30>start||v.getUint32(e.offset,true)!==0x04034b50)throw Error('Office document exceeds safe extraction limits.');
   const n=v.getUint16(e.offset+26,true),x=v.getUint16(e.offset+28,true),dataAt=e.offset+30+n+x;
   if(dataAt+e.packed>start||v.getUint16(e.offset+8,true)!==e.method||utf8.decode(bytes.subarray(e.offset+30,e.offset+30+n))!==name)throw Error('Invalid ZIP local entry.');
   const compressed=bytes.subarray(dataAt,dataAt+e.packed);let result;
   if(e.method===0){result=compressed;if(e.packed!==e.plain)throw Error('Invalid ZIP stored size.');}
   else{
    let stream;try{stream=new DecompressionStream('deflate-raw');}catch{throw Error('This browser cannot unpack Office files. Use an updated browser or export as CSV/text.');}
    const reader=new Blob([compressed]).stream().pipeThrough(stream).getReader();const chunks=[];let len=0;
    try{for(;;){const {done,value}=await reader.read();if(done)break;len+=value.byteLength;if(len>e.plain||len>MAX_ENTRY){await reader.cancel();throw Error('Office archive expands beyond its declared size.');}chunks.push(value);}}finally{reader.releaseLock();}
    result=new Uint8Array(len);let at=0;for(const chunk of chunks){result.set(chunk,at);at+=chunk.length;}
   }
   if(result.length!==e.plain||crc32(result)!==e.crc)throw Error('Office file checksum failed.');
   expanded+=result.length;cache.set(name,result);return result;
  }
  return {get,has:name=>entries.has(name)};
 }
 function collector(){
  let text='',partial=false;
  return {add(line){const s=String(line||'').replace(/\u0000/g,'');if(!s.trim())return true;const sep=text?'\n':'';if(text.length+sep.length+s.length>LIMIT){const left=LIMIT-text.length-sep.length;if(left>0)text+=sep+s.slice(0,left);partial=true;return false;}text+=sep+s;return true;},get full(){return partial||text.length>=LIMIT;},finish(info,extraPartial=false){if(!text.trim())throw Error('No readable text was found. Scanned PDFs and image-only documents need OCR, which is not available yet.');return {text,partial:partial||extraPartial,info};}};
 }
 const paragraph=p=>local(p,'t').map(x=>x.textContent).join('');
 async function extractWord(zip){
  const raw=await zip.get('word/document.xml');if(!raw)throw Error('Not a supported DOCX document.');
  const doc=parseXML(raw),body=local(doc,'body')[0];if(!body)throw Error('No Word document body.');
  const out=collector();
  function walk(node){
   for(const child of node.children){
    if(out.full)return;
    if(child.localName==='p'){out.add(paragraph(child));}
    else if(child.localName==='tbl'){for(const row of children(child,'tr')){const cells=children(row,'tc').map(c=>local(c,'p').map(paragraph).join(' '));if(!out.add(cells.join(' | ')))return;}}
    else if(['sdt','sdtContent','customXml'].includes(child.localName))walk(child);
   }
  }
  walk(body);
  return out.finish('Word body text and tables (not page layout, headers, comments, images or footnotes).',out.full);
 }
 function resolveWorksheet(target){
  if(typeof target!=='string'||target.includes('\\')||target.includes(':')||target.includes('%')||target.includes('?')||target.includes('#'))return null;
  const full=target.startsWith('/')?target.slice(1):'xl/'+target;
  if(full.split('/').includes('..')||!/^xl\/worksheets\/[^/]+\.xml$/.test(full))return null;
  return full;
 }
 async function extractExcel(zip){
  const wb=await zip.get('xl/workbook.xml'),rels=await zip.get('xl/_rels/workbook.xml.rels');
  if(!wb||!rels)throw Error('Not a supported XLSX workbook.');
  const workbook=parseXML(wb),relations=parseXML(rels),targets=new Map();
  for(const r of local(relations,'Relationship')){if(r.getAttribute('TargetMode')==='External')continue;const path=resolveWorksheet(r.getAttribute('Target'));if(path)targets.set(r.getAttribute('Id'),path);}
  const sharedRaw=await zip.get('xl/sharedStrings.xml'),shared=sharedRaw?local(parseXML(sharedRaw),'si').map(si=>local(si,'t').map(t=>t.textContent).join('')):[];
  const sheets=local(workbook,'sheet'),out=collector();let processed=0,partial=false,skipped=0,cells=0;
  for(const sheet of sheets){
   if(processed>=12||out.full||cells>=2000){partial=true;break;}
   if(sheet.getAttribute('state')==='hidden'||sheet.getAttribute('state')==='veryHidden'){skipped++;continue;}
   const id=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sheet.getAttribute('r:id'),path=targets.get(id);
   if(!path){skipped++;continue;}
   const raw=await zip.get(path);if(!raw){skipped++;continue;}
   const doc=parseXML(raw);processed++;let sheetCells=0;
   const name=sheet.getAttribute('name')||'Sheet';
   for(const row of local(doc,'row')){
    const rowValues=[];
    for(const cell of children(row,'c')){
     if(++cells>2000){partial=true;break;}
     const addr=cell.getAttribute('r')||'?',type=cell.getAttribute('t')||'n',v=children(cell,'v')[0]?.textContent??'',f=children(cell,'f')[0];let value=v;
     if(type==='s'){const index=Number(v);value=/^\d+$/.test(v)&&Number.isSafeInteger(index)&&index<shared.length?shared[index]:'[unavailable shared string]';}
     else if(type==='inlineStr')value=local(cell,'t').map(t=>t.textContent).join('');
     else if(type==='b')value=v==='1'?'TRUE':v==='0'?'FALSE':v;
     if(f)value='='+f.textContent+(v!==''?' [cached: '+value+']':' [no cached value]');
     if(value!==''){rowValues.push(addr+': '+JSON.stringify(value));sheetCells++;}
    }
    if(rowValues.length){if(sheetCells===rowValues.length&&!out.add('Sheet: '+name))break;if(!out.add(rowValues.join(' | ')))break;}
    if(out.full||partial)break;
   }
  }
  if(!cells)throw Error('No readable cells found in the visible worksheets.');
  return out.finish('Excel visible worksheets; cell references, raw numeric values and formulas with cached values. Dates may be serial numbers; formulas are not executed. Hidden sheets skipped.',partial||skipped>0||out.full);
 }
 async function extractPDF(bytes,base){
  const signature=String.fromCharCode(...bytes.subarray(0,5));if(signature!=='%PDF-')throw Error('Invalid PDF file.');
  let pdfjs;try{pdfjs=await import(base+'pdf.mjs');}catch{throw Error('The PDF reader is not available on this deployment. Use a text export or update ASTER.');}
  pdfjs.GlobalWorkerOptions.workerSrc=base+'pdf.worker.mjs';
  const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,disableFontFace:true,useSystemFonts:false,useWasm:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',useWorkerFetch:true,stopAtErrors:true});
  let timer;const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{void task.destroy();reject(Error('PDF reading timed out. Try a smaller document.'));},25000);});
  try{
   return await Promise.race([(async()=>{
    const pdf=await task.promise,out=collector();let processed=0,blank=0;
    for(let n=1;n<=Math.min(pdf.numPages,20);n++){
     if(out.full)break;
     const page=await pdf.getPage(n);
     try{const content=await page.getTextContent(),lines=[];let line='';
      for(const item of content.items){if(typeof item.str!=='string')continue;line+=(line?' ':'')+item.str;if(item.hasEOL){lines.push(line);line='';}}
      if(line)lines.push(line);const text=lines.join('\n').trim();processed++;
      if(!text){blank++;continue;}if(!out.add('Page '+n+'\n'+text))break;
     }finally{page.cleanup();}
    }
    return out.finish('PDF text layer · '+processed+' of '+pdf.numPages+' pages read'+(blank?' · '+blank+' page(s) without readable text':'')+'. Reading order may differ from the page layout.',processed<pdf.numPages||blank>0||out.full);
   })(),timeout]);
  }catch(e){if(e?.name==='PasswordException')throw Error('Password-protected PDFs are not supported.');throw e;}
  finally{clearTimeout(timer);await task.destroy().catch(()=>{});}
 }
 async function extractDocument(file,base='/social/document-assets/pdfjs/'){
  if(file.size>MAX_FILE)throw Error('Choose a document under 8 MB.');
  const bytes=new Uint8Array(await file.arrayBuffer()),name=file.name.toLowerCase();
  if(name.endsWith('.pdf'))return extractPDF(bytes,base);
  if(name.endsWith('.docx'))return extractWord(await openZip(bytes));
  if(name.endsWith('.xlsx'))return extractExcel(await openZip(bytes));
  throw Error('Use PDF, DOCX or XLSX (older DOC/XLS formats are not supported).');
 }
 return {extractDocument,openZip};
}

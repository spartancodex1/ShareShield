// This function is serialized into a disposable worker. Keep it self-contained.
function locate(tsv,width,height){
 const rows=new Map(),out=[];
 for(const line of tsv.split('\n')){
  const p=line.split('\t'),text=p[11]?.trim();
  if(p[0]!=='5'||!text)continue;
  const [x,y,w,h]=p.slice(6,10).map(Number);
  if(![x,y,w,h].every(Number.isInteger)||w<=0||h<=0||x<0||y<0||x+w>width||y+h>height)continue;
  const key=p.slice(1,5).join('/');
  if(!rows.has(key))rows.set(key,[]);
  rows.get(key).push({x,y,right:x+w,bottom:y+h,text});
 }
 const bounds=words=>words.reduce((b,a)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),right:Math.max(a.right,b.right),bottom:Math.max(a.bottom,b.bottom)}));
 function add(kind,words){
  const b=bounds(words),m=Math.max(4,Math.ceil((b.bottom-b.y)*.35));
  const x=Math.max(0,b.x-m),y=Math.max(0,b.y-m);
  out.push({kind,box:[x,y,Math.min(width,b.right+m)-x,Math.min(height,b.bottom+m)-y]});
 }
 const lines=[...rows.values()].map(words=>{
  let text='';
  for(const word of words){
   if(text)text+=' ';
   word.start=text.length;text+=word.text;word.end=text.length;
  }
  return {...bounds(words),words,text};
 });
 const labels=lines.filter(r=>/^(?:(?:full|[‘’'\x60]?ull|first|last) name|name|nombre(?: completo)?)\s*:?$/i.test(r.text));
 for(const r of lines){
  const used=new Set();
  function collect(kind,re){
   for(const hit of r.text.matchAll(re)){
    const words=r.words.filter(w=>w.end>hit.index&&w.start<hit.index+hit[0].length);
    if(words.some(w=>used.has(w)))continue;
    words.forEach(w=>used.add(w));add(kind,words);
   }
  }
  // Allow OCR spacing around separators, but require an account and dotted domain.
  collect('mail',/(?<![\w.@+-])[\p{L}\d_%+'-]+(?:\.[\p{L}\d_%+'-]+)*\s*@\s*(?:[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?\s*\.\s*)+\p{L}{2,63}(?![\w@-])/giu);
  collect('phone',/(?<![\w-])(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?!\w)/g);
  collect('id',/(?<!\w)(?:[A-Z]{1,8}[-_])?\d{2,6}[- ]\d{4,10}(?!\w)|(?<!\w)(?:[A-Z]{1,8}[-_]?)?\d{6,}(?!\w)/gi);
  if(used.size)continue;
  const inline=/^(?:(?:full )?name|nombre(?: completo)?)\s*:\s*/i.exec(r.text);
  const name=r.text.slice(inline?.[0].length||0);
  if(!/^\p{L}[\p{L}\p{M}'’.-]*(?: \p{L}[\p{L}\p{M}'’.-]*){1,5}$/u.test(name)
   || /\b(email|correo|address|student|id|nombre|name|profile|perfil|estudiantil|teléfono|phone)\b/i.test(name))continue;
  if(inline||labels.some(a=>r.y>=a.bottom&&r.y-a.bottom<2.5*(a.bottom-a.y)&&Math.abs(a.x-r.x)<Math.max(18,a.bottom-a.y)))
   add('name',r.words.filter(w=>w.end>(inline?.[0].length||0)));
 }
 return out;
}
async function workerMain(){
 self.onmessage=async({data})=>{
  try{
   const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
   const m=await TesseractCore({wasmBinary:bytes(data.wasm),TesseractProgress(){},printErr(){}});
   const api=new m.TessBaseAPI();
   m.FS.writeFile('/eng.traineddata',bytes(data.model));
   if(api.Init('/','eng',1)!==0)throw Error();
   api.SetVariable('tessedit_pageseg_mode','11');
   m.FS.writeFile('/input',new Uint8Array(data.png));
   if(api.SetImageFile(1,0)===1)throw Error();
   api.Recognize(null);
   const found=locate(api.GetTSVText(0),data.w,data.h);
   api.End();self.postMessage(found)
  }catch{self.postMessage(null)}
 }
}
function localScan(png,w,h,signal){
 const url=URL.createObjectURL(new Blob([localCore,'\n',locate.toString(),'\n(',workerMain.toString(),')()'],{type:'text/javascript'}));
 return new Promise((resolve,reject)=>{
  let worker;
  const abort=()=>finish(null);
  const finish=value=>{signal?.removeEventListener("abort",abort);clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);Array.isArray(value)?resolve(value):reject(Error())};
  const timer=setTimeout(()=>finish(null),45000);
  if(signal?.aborted)return abort();
  signal?.addEventListener('abort',abort);
  try{worker=new Worker(url);worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish(null);
  worker.postMessage({png,w,h,wasm:localWasm,model:localEnglish},[png])}catch{finish(null)}
 })
}

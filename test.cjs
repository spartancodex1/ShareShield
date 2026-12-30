// Run with Node and @napi-rs/canvas installed. DOM stubs, real pixel and PNG operations.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),assert=require('node:assert');
const canvas=()=>{let c=createCanvas(1,1);c.toBlob=cb=>{let b=c.toBuffer('image/png');b.arrayBuffer=async()=>Uint8Array.from(b).buffer;cb(b)};return c};
const nodes={photo:canvas(),list:{items:[],replaceChildren(){this.items=[]},append(b){this.items.push(b)}}},window={},document={documentElement:{},getElementById:id=>nodes[id]??={append(){},replaceChildren(){}},createElement:type=>type==='canvas'?canvas():{append(){},setAttribute(){}}};
async function createImageBitmap(blob){let img=await loadImage(blob);img.close=()=>{};return img}
const vm=require('node:vm');
async function scanPng(png,w,h){
 const {localCore,localWasm,localEnglish}=vm.runInNewContext(fs.readFileSync('vendor/engine.js','utf8')+';({localCore,localWasm,localEnglish})');
 let response;
 const self={location:{href:'blob:test'},postMessage:r=>response=r};
 const env={self,WorkerGlobalScope:class {},atob,TextDecoder,TextEncoder,Uint8Array,console,performance,setTimeout,clearTimeout,URL,WebAssembly};
 vm.runInNewContext(localCore+'\n'+fs.readFileSync('detect.js','utf8')+';workerMain()',env);
 await self.onmessage({data:{wasm:localWasm,model:localEnglish,png,w,h}});
 return response
}
let localScan;
eval(fs.readFileSync('app.js','utf8')+`
(async()=>{
 const snap=n=>{if(process.env.FRAMES)fs.writeFileSync('/tmp/frame'+n+'.png',c.toBuffer('image/png'))}
 const found=await scanPng(raw.toBuffer('image/png'),raw.width,raw.height);
 console.log('Local scan',found);
 assert.deepEqual(Array.from(found,f=>f.kind).sort(),['id','mail','name']);
 localScan=async()=>found;
 $('list').items[0].onclick();
 assert($('warning').textContent.includes('2 of 3'));
 assert($('verify').disabled);
 $('review').checked=true;$('review').onchange();assert(!$('verify').disabled);
 $('undo').onclick();assert.equal(areas.length,0);
 $('redo').onclick();assert.equal(areas.length,1);assert($('verify').disabled);
 assert(covered([0,0,20,20],[[0,0,10,20],[10,0,10,10],[10,10,10,10]]));
 assert(!covered([0,0,20,20],[[0,0,10,20],[10,0,10,9],[10,10,10,10]]));
 let kSeed=27;for(let k=1;k<160;k++){
  const r=()=>{kSeed=(kSeed*16807)%2147483647;return kSeed%8};
  const boxes=Array.from({length:12},()=>[r(),r(),1+r(),1+r()]);
  let yes=true;
  for(let x=2;x<6;x++)for(let y=2;y<6;y++)if(!boxes.some(([a,b,w,h])=>a<=x&&x<a+w&&b<=y&&y<b+h))yes=false;
  assert.equal(covered([2,2,4,4],boxes),yes);
 }
 console.log('PASS: review gate, undo/redo, 159 coverage comparisons');
 await $('scan').onclick();await $('scan').onclick();
 assert.equal(areas.length,3);assert.equal($('list').items.length,3);
 assert.equal($('warning').textContent,'');
 $('list').items[1].onclick();await $('scan').onclick();
 assert.equal(areas.length,2);
 $('lang').onclick();assert.equal(areas.length,2);assert($('warning').textContent.includes('1 de 3'));
 $('all').onclick();assert.equal(areas.length,3);
 $('lang').onclick();await verify(false);assert(result.blob);
 const saved=new Blob([result.blob]);
 assert(await compareSaved(saved));
 const altered=new Uint8Array(await saved.arrayBuffer());altered[40]^=1;
 assert.strictEqual(await compareSaved(new Blob([altered])),false);
 assert.strictEqual(await compareSaved(new Blob(['abc'])),false);
 console.log('PASS: saved file comparison, one changed byte, wrong size');
 $('peek').onclick();assert($('verify').disabled);
 $('peek').onclick();$('list').items[0].onclick();assert(!result);
 reset();const pendingScan=$('scan').onclick();reset();await pendingScan;
 assert.equal(areas.length,0);assert(!scanning);
 console.log('PASS: partial coverage, repeated scans, language switch, preview, invalidation and reset');
 reset();
 areas=found.map(f=>f.box);change();
 if(process.env.FRAMES)fs.writeFileSync('/tmp/frame4.png',c.toBuffer('image/png'));
 inverse=true;areas=[enrollment];await verify(true);assert(result.bad);await verify(false);assert(result.blob);
 if(process.env.FRAMES)fs.writeFileSync("/tmp/frame5.png",result.blob);const decoded=await loadImage(result.blob);
 ctx.drawImage(decoded,0,0);
 assert.deepEqual([...ctx.getImageData(82,222,1,1).data],[20,33,58,255]);
 assert.deepEqual(ctx.getImageData(68,416,850,77).data,g.getImageData(68,416,850,77).data);
 assert(result.msg[0].includes('469,150'));console.log('PASS: keep only',result.msg[0]);
 reset();snap(0);fields.forEach((a,i)=>{remember();areas.push(a);change();snap(i+1)});
 await verify(true);console.log(result.msg[0]);assert(result.bad&&!result.blob&&result.msg[0].includes('1 mismatched'));
 await verify(false);console.log(result.msg[0]);assert(result.blob);assert(result.msg[0].includes((342*56+493*54+277*55).toLocaleString('en-US')));
 $('undo').onclick();assert(!result);
 areas=[[0,0,10,10],[5,5,10,10]];await verify(false);assert(result.msg[0].includes('175 of 175'));
 areas=[[989,539,1,1]];await verify(false);assert(result.msg[0].includes('1 of 1'));
 const pending=verify(false);reset();await pending;assert(!result);
 reset();
 $('list').items[1].onclick();$('review').checked=true;$('review').onchange();
 await verify(false);assert(result.blob);
 const exported=async()=>{
  const out=createCanvas(990,540),k=out.getContext('2d');
  k.drawImage(await loadImage(result.blob),0,0);
  return k.getImageData(...fields[1]).data
 };
 const firstEmail=await exported();
 assert(firstEmail.some((v,i)=>i%4===0&&v!==20));
 assert(firstEmail.every((v,i)=>i%4!==3||v===255));
 g.fillStyle='#f900ff';g.fillRect(...fields[1]);change();
 await verify(false);assert(result.blob);
 assert.deepEqual(firstEmail,await exported());
 $('plain').onclick();assert(!result);await verify(false);assert(result.blob);
 assert((await exported()).every((v,i)=>v===[20,33,58,255][i%4]));
 $('tags').onclick();assert(!result);$('lang').onclick();$('all').onclick();
 await verify(true);assert(result.bad&&!result.blob);await verify(false);assert(result.blob);
 assert(result.msg[1].includes('61,009'));
 console.log('PASS: independent email contents, alpha, style invalidation, solid and Spanish masks');
 console.log('PASS: PNG round trip, error blocking, undo, overlaps, boundary, stale result');
})().catch(e=>{console.error(e);process.exitCode=1})`)

const locateRow=vm.runInNewContext(fs.readFileSync('detect.js','utf8')+';locate');
function underLabel(text){
 const line=(i,y,s)=>[5,1,1,1,i,1,10,y,160,20,90,s].join('\t');
 return locateRow(line(1,10,'FULL NAME')+'\n'+line(2,40,text),300,100)
}
for(const fragment of ['po','ee)','Email address','STUDENT ID'])assert.equal(underLabel(fragment).length,0);
for(const name of ['Alex Rivera','María De León',"Ana O'Neil"])assert.equal(underLabel(name)[0].kind,'name');
console.log('PASS: label and OCR fragment regression tests')
function lineScan(words){
 const tsv=words.map((s,i)=>[5,1,1,1,1,i+1,i*110,10,100,20,90,s].join('\t')).join('\n');
 return Array.from(locateRow(tsv,1200,200));
}
for(const s of ['1 ene 2027 @ 12:45am AST','@ Public','exceptions @','@student','@','demo@localhost','demo@.org','demo@site.','1/1/2027','990 × 540','2026-12-31','305Hackathons.vercel.app']){
 assert.equal(lineScan(s.split(' ')).length,0,s);
}
for(const s of ['alex.rivera@example.org','alex+work @ example . org','ana@students.example.edu']){
 assert.equal(lineScan(s.split(' '))[0]?.kind,'mail',s);
}
const mixed=lineScan(['Contact','ana@example.org','or','bob@example.org','today']);
assert.equal(mixed.length,2);assert(mixed[0].box[0]>90&&mixed[1].box[0]>300);
assert.equal(lineScan(['(787)','555-0100'])[0].kind,'phone');
assert.equal(lineScan(['STU-305-1024'])[0].kind,'id');
console.log('PASS: dates, isolated @, domains, split addresses, word bounds, phones and IDs');

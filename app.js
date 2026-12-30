'use strict';
const $=id=>document.getElementById(id),c=$('photo'),ctx=c.getContext('2d'),raw=document.createElement('canvas'),g=raw.getContext('2d');
let controller,loading=false;
let inverse=false,suggestions=[],scanMsg=null,scanning=false,scanId=0;
let es=false,demo=true,areas=[],drag=null,original=false,revision=0,loadId=0,result=null;
const t=(a,b)=>es?b:a,ink='#14213a';
const enrollment=[68,416,850,77];
const fields=[[72,202,342,56],[72,314,493,54],[603,313,277,55]];
function sample(){
 raw.width=990;raw.height=540;
 g.fillStyle='white';g.fillRect(0,0,990,540);
 function text(s,x,y,size,color=ink,bold=false){
  g.fillStyle=color;g.font=(bold?'bold ':'')+size+'px Arial';g.fillText(s,x,y)
 }
 function path(color,points){
  g.fillStyle=color;g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()
 }
 const sky=g.createLinearGradient(440,0,990,0);
 sky.addColorStop(0,ink);sky.addColorStop(1,'#376487');
 g.fillStyle=sky;g.fillRect(0,0,990,94);
 g.fillStyle='#ffc38a';g.beginPath();g.arc(846,46,30,0,2*Math.PI);g.fill();
 path('#608a9e',[[530,94],[735,24],[828,67],[945,36],[990,54],[990,94]]);
 path('#315675',[[570,94],[676,42],[775,81],[894,49],[990,75],[990,94]]);
 path('#19304e',[[490,94],[622,56],[793,90],[990,56],[990,94]]);
 path('#fff',[[62,43],[87,29],[112,43],[87,56]]);
 path('#fff',[[71,53],[87,61],[103,53],[103,63],[87,71],[71,63]]);
 text('Campus Connect',128,59,31,'white',true);
 text(t('Student profile','Perfil de estudiante'),80,151,38,ink,true);
 text(t('DEMO ACCOUNT','CUENTA FICTICIA'),708,147,19,'#536783',true);
 for(const [j,s] of [t('FULL NAME','NOMBRE'),t('EMAIL','CORREO'),t('STUDENT ID','ID ESTUDIANTIL')].entries()){
  const [x,y]=fields[j];text(s,x+9,y-8,18,'#55657a',true);
  text(['Alex Rivera','alex.rivera@example.org','STU-305-1024'][j],x+9,y+38,31);
 }
 g.fillStyle='#e5f7f1';g.fillRect(...enrollment);
 text(t('✓   Course enrollment confirmed','✓   Matrícula confirmada'),92,464,27,'#086653',true)
}
// Draw on an opaque integer-aligned base before any anti-aliased decoration.
// No input image or recognized text is used to construct these labels.
let decorated=true;
function mask(k,a,plain=false){
 const [x,y,w,h]=a;
 k.fillStyle=ink;k.fillRect(x,y,w,h);
 if(plain||!decorated||h<14||w<18)return;
 const preset=fields.indexOf(a);
 const type=['name','mail','id'][preset]||suggestions.find(s=>s.box===a)?.kind;
 const caption=({
  name:t('Name hidden','Nombre oculto'),
  mail:t('Email hidden','Correo oculto'),
  id:t('ID hidden','ID oculto'),
  phone:t('Phone hidden','Teléfono oculto'),
  qr:t('QR hidden','QR oculto')
 })[type]||t('Hidden','Oculto');
 k.save();k.beginPath();k.rect(x,y,w,h);k.clip();
 k.translate(x+w/2,y+h/2);
 k.fillStyle='#e6eef6';k.fillRect(-w/2,-h/2,w,h);
 k.lineWidth=1.5;k.strokeStyle='#cedce9';k.beginPath();
 for(let i=-(w+h)/2;i<(w+h)/2;i+=12){
  k.moveTo(i-h/2,h/2);k.lineTo(i+h/2,-h/2)
 }
 k.stroke();
 const fs=Math.min(20,Math.floor(h*.38),Math.floor(w/9));
 const label=fs>=10;
 const size=label?fs:Math.min(18,w*.52,h*.55);
 k.font='bold '+size+'px Arial';
 const tw=label?k.measureText(caption).width:0;
 const r=size*.99,bw=label?tw+size*3.2:size*1.9;
 k.fillStyle=ink;k.beginPath();
 k.arc(-bw/2+r,0,r,Math.PI/2,1.5*Math.PI);
 k.arc(bw/2-r,0,r,-Math.PI/2,Math.PI/2);k.closePath();k.fill();
 if(label){
  k.fillStyle='#ffffff';k.textBaseline='middle';k.fillText(caption,-tw/2+size*.66,size*.06)
 }
 k.translate(label?-tw/2-size*.65:0,0);k.scale(size,size);
 k.strokeStyle='#6ee3cb';k.lineWidth=.125;k.beginPath();
 k.arc(0,-.15,.27,Math.PI,2*Math.PI);k.stroke();
 k.fillStyle='#6ee3cb';k.fillRect(-.425,-.15,.85,.62);
 k.fillStyle=ink;k.beginPath();k.arc(0,.115,.095,0,Math.PI*2);k.fill();k.fillRect(-.045,.12,.09,.19);
 k.restore()
}
function paint(k,boxes,keep){
 k.clearRect(0,0,raw.width,raw.height);
 if(!keep){k.drawImage(raw,0,0);boxes.forEach(a=>mask(k,a));return}
 mask(k,[0,0,raw.width,raw.height],true);
 for(const a of boxes){k.clearRect(...a);k.drawImage(raw,...a,...a)}
}
function draw(){paint(ctx,original?[]:areas,original?false:inverse&&areas.length>0);if(drag){ctx.fillStyle='#c3204499';ctx.fillRect(...rect(drag.start,drag.end))}}
const historyBack=[],historyNext=[];
let zoomed=false;
function remember(){
 historyBack.push(areas.slice());
 if(historyBack.length>50)historyBack.shift();
 historyNext.length=0
}
function move(from,to){
 if(!from.length||scanning||loading)return;
 to.push(areas);areas=from.pop();change()
}
function change(){
 revision++;result=null;original=false;drag=null;
 $('review').checked=false;$('match').textContent='';render()
}
// Is every scanline of the target covered by the union of the boxes?
function covered([x,y,w,h],boxes){
 const edges=new Set([y]);
 const hits=boxes.filter(([a,b,c,d])=>a<x+w&&a+c>x&&b<y+h&&b+d>y);
 for(const [,b,,d] of hits)if(b+d<y+h)edges.add(b+d);
 hits.sort((a,b)=>a[0]-b[0]);
 for(const row of edges){
  let end=x;
  for(const [a,b,c,d] of hits)if(a<=end&&b<=row&&row<b+d)end=Math.max(end,a+c);
  if(end<x+w)return false;
 }
 return true
}
function contains(a,b){return covered(b,[a])}
const labels={
 name:['Possible name','Posible nombre'],mail:['Email','Correo'],phone:['Phone','Teléfono'],
 id:['Number or ID','Número o ID'],qr:['QR code','Código QR']
};
const paths={
 open:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
 scan:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M2 12h20',
 undo:'M9 4 3 10l6 6M4 10h10q7 0 7 9',
 redo:'M15 4l6 6-6 6m5-6H10q-7 0-7 9',
 peek:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 verify:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
 save:'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4'
};
function set(id,en,spanish,icon){
 const el=$(id);el.textContent=t(en,spanish);
 if(icon&&document.createElementNS){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  for(const [k,v] of Object.entries({width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))svg.setAttribute(k,v);
  path.setAttribute('d',paths[icon]);svg.append(path);el.prepend(svg)
 }
}
function render(){
 document.documentElement.lang=es?'es':'en';
 const busy=loading||scanning||!!result?.busy;
 const targets=inverse?[]:[...(demo?fields:[]),...suggestions.map(s=>s.box).filter(a=>!fields.includes(a))];
 const missing=targets.filter(a=>!covered(a,areas)).length;
 const empty=inverse&&areas.length&&covered([0,0,c.width,c.height],areas);
 const needsReview=!!(areas.length&&(missing||!demo||inverse));
 const ready=!!result?.blob;
 set('lang','Español','English');
 set('privacy','On-device only','Solo en tu dispositivo');
 set('headline','Share just what matters.','Comparte solo lo necesario.');
 set('intro','Hide private details and check the final PNG before sharing.','Oculta información privada y revisa el PNG antes de compartir.');
 set('open','Open image','Abrir imagen','open');
 const size='  ·  '+raw.width+' × '+raw.height;
 set('source',(demo?'Sample profile':'Local image')+size,(demo?'Perfil de ejemplo':'Imagen local')+size);
 set('undo','Undo','Deshacer','undo');set('redo','Redo','Rehacer','redo');
 set('peek',original?'Back to preview':'Original',original?'Volver':'Original','peek');
 set('hint',original?'Original visible. Return to edit.':inverse?'Drag to keep only the selected area.':'Drag to hide details. Paste or drop an image to replace this one.',
 original?'Original visible. Vuelve para editar.':inverse?'Arrastra para mostrar solo lo seleccionado.':'Arrastra para ocultar. Pega o suelta otra imagen para reemplazar esta.');
 set('zoom',zoomed?'Fit image':'1:1',zoomed?'Ajustar':'1:1');
 $('mat').className=zoomed?'mat large':'mat';
 set('reset','Reset to sample','Volver al ejemplo');set('clear','Clear marks','Borrar marcas');
 set('how','What does verification prove?','¿Qué demuestra la verificación?');
 set('method','The editor reopens the PNG and checks that each hidden pixel matches an opaque mask drawn separately. A test changes one pixel in a temporary copy. Local OCR can miss text. Review faces, codes and everything left visible. Compare a saved file to check its exact bytes during this session.',
 'El editor abre el PNG y comprueba que cada píxel oculto coincida con una máscara opaca dibujada aparte. La prueba altera un píxel de una copia temporal. El lector local puede omitir texto. Revisa rostros, códigos y todo lo visible. Puedes comparar los bytes del archivo guardado durante esta sesión.');
 $('stylebar').hidden=inverse;
 set('styleTitle','Mask style','Máscara');
 set('tags','Labeled','Etiqueta');set('plain','Solid','Liso');
 for(const id of ['tags','plain']){
  const active=(id==='tags')===decorated;
  $(id).className=active?'active':'';
  if($(id).setAttribute)$(id).setAttribute('aria-pressed',active);
  $(id).disabled=busy;
 }
 set('label','Privacy controls','Controles de privacidad');
 set('hide','Hide details','Ocultar');set('mode','Keep only','Mostrar solo');
 for(const key of ['hide','mode']){
  const active=(key==='mode')===inverse;
  $(key).className=active?'active':'';
  if($(key).setAttribute)$(key).setAttribute('aria-pressed',active)
 }
 set('scan',scanning?'Reading locally…':'Find private details',scanning?'Leyendo en el dispositivo…':'Buscar datos privados','scan');
 $('scan').hidden=inverse;$('scan').disabled=busy;
 $('progress').textContent=scanMsg?t(...scanMsg):'';
 set('fields',inverse?'Visible areas':demo?'Sample fields':'Areas to hide',inverse?'Áreas visibles':demo?'Campos de ejemplo':'Áreas para ocultar');
 set('all','Cover all','Cubrir todo');$('all').hidden=inverse||!targets.length;$('all').disabled=!missing||busy;
 if($('list').replaceChildren)$('list').replaceChildren();else $('list').textContent='';
 function button(name,a){
  const b=document.createElement('button'),s=document.createElement('span');
  const selected=areas.includes(a),done=selected||covered(a,areas);
  b.textContent=name;s.textContent=selected?'✓':done?t('Covered','Cubierto'):'+';
  b.append(s);b.className=done?'on':'';b.setAttribute('aria-pressed',done);b.disabled=busy||(!selected&&done);
  b.onclick=()=>{remember();if(selected)areas.splice(areas.indexOf(a),1);else areas.push(a);change()};
  $('list').append(b)
 }
 if(inverse&&demo)button(t('Keep enrollment only','Mostrar solo matrícula'),enrollment);
 if(demo&&!inverse)fields.forEach((a,i)=>button(t(['Full name','Email address','Student ID'][i],['Nombre completo','Correo electrónico','ID estudiantil'][i]),a));
 suggestions.filter(s=>!fields.includes(s.box)).forEach(({box,kind},i)=>button(t(...labels[kind])+' · '+(i+1),box));
 areas.filter(a=>a!==enrollment&&!targets.includes(a)).forEach((a,i)=>button(t('Region ','Área ')+(i+1)+' · '+a[2]+' × '+a[3],a));
 set('limit',inverse?'Everything outside your selections will be hidden.':demo?'Use the sample shortcuts or try local text recognition.':'Review faces, text and codes. Detection can miss details.',
 inverse?'Todo lo que quede fuera se ocultará.':demo?'Usa los botones de ejemplo o prueba el lector local.':'Revisa rostros, texto y códigos. El lector puede omitir datos.');
 set('audit','Verify export','Verificar exportación');
 const warning=original?['Original visible','Original visible']:empty?['Nothing hidden. Reduce your selection.','Nada oculto. Reduce la selección.']:
 missing&&areas.length?['Not fully covered: '+missing+' of '+targets.length+'.','Sin cubrir por completo: '+missing+' de '+targets.length+'.']:['',''];
 set('warning',...warning);
 $('status').className=result?.bad?'bad':ready&&!missing?'ok':'';
 const msg=loading?['Opening image…','Abriendo imagen…']:result?result.msg:
 !areas.length?['Select an area to enable verification.','Marca un área para activar la verificación.']:
 ['Only hidden pixels will be checked.','Solo se comprobarán los píxeles ocultos.'];
 set('status',...msg);
 $('consent').hidden=!needsReview||!!empty||original;
 set('reviewText','I reviewed what will stay visible.','Revisé lo que quedará visible.');
 set('verify',ready?'Download verified PNG':'Verify PNG',ready?'Descargar PNG verificado':'Verificar PNG',ready?'save':'verify');
 set('fail','Test a 1-pixel error','Simular error de 1 píxel');
 set('compare','Compare saved PNG','Comparar PNG guardado');
 $('compare').hidden=!ready||original;
 $('verify').disabled=busy||!areas.length||!!empty||original||(needsReview&&!$('review').checked);
 $('fail').disabled=busy||!areas.length||!!empty||original;
 $('undo').disabled=!historyBack.length||busy;
 $('redo').disabled=!historyNext.length||busy;
 $('clear').disabled=$('peek').disabled=!areas.length||busy;
 draw()
}
function clearScan(){controller?.abort();scanId++;scanning=false;suggestions=[];scanMsg=null}
function init(){zoomed=false;historyBack.length=historyNext.length=0;clearScan();inverse=false;c.width=raw.width;c.height=raw.height;areas=[];change()}
function reset(){loading=false;loadId++;demo=true;sample();init()}
for(const id of ['tags','plain'])$(id).onclick=()=>{
 const next=id==='tags';
 if(next!==decorated){decorated=next;change()}
};
$('review').onchange=render;
$('zoom').onclick=()=>{zoomed=!zoomed;render()};
$('all').onclick=()=>{
 remember();
 for(const a of [...(demo?fields:[]),...suggestions.map(s=>s.box)])if(!covered(a,areas))areas.push(a);
 change()
};
$('reset').onclick=reset;
$('lang').onclick=()=>{es=!es;if(demo){sample();clearScan()}change()};
$('peek').onclick=()=>{original=!original;render()};
$('undo').onclick=()=>move(historyBack,historyNext);
$('redo').onclick=()=>move(historyNext,historyBack);
$('clear').onclick=()=>{remember();areas=[];change()};
window.onkeydown=e=>{
 if(e.key==='Escape'){original=false;drag=null;render()}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo').click()
 }
};
const point=e=>{let r=c.getBoundingClientRect();return [Math.max(0,Math.min(c.width,(e.clientX-r.left)*c.width/r.width)),Math.max(0,Math.min(c.height,(e.clientY-r.top)*c.height/r.height))]};
function rect(a,b){let x=Math.floor(Math.min(a[0],b[0])),y=Math.floor(Math.min(a[1],b[1]));return [x,y,Math.ceil(Math.max(a[0],b[0]))-x,Math.ceil(Math.max(a[1],b[1]))-y]}
c.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||loading||scanning||original||result?.busy||drag)return;const start=point(e);c.setPointerCapture(e.pointerId);drag={start,end:start,id:e.pointerId,clientX:e.clientX,clientY:e.clientY}};
c.onpointermove=e=>{if(drag&&drag.id===e.pointerId){drag.end=point(e);draw()}};
c.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;let a=rect(drag.start,point(e));if(a[2]&&a[3]&&(Math.abs(e.clientX-drag.clientX)>=2||Math.abs(e.clientY-drag.clientY)>=2)){remember();areas.push(a);change()}else{drag=null;draw()}};
c.onpointercancel=()=>{drag=null;draw()};
async function load(f){
 if(!f)return;let id=++loadId;loading=true;controller?.abort();scanId++;scanning=false;scanMsg=null;change();
 try{if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>15e6)throw Error();
 const img=await createImageBitmap(f);if(id!==loadId){img.close();return}
 if(img.width*img.height>12000000||Math.max(img.width,img.height)>8192){img.close();throw Error()}
 raw.width=img.width;raw.height=img.height;g.fillStyle="white";g.fillRect(0,0,img.width,img.height);g.drawImage(img,0,0);img.close();demo=false;loading=false;init()
 }catch{if(id===loadId){loading=false;render();alert(t('Use PNG, JPEG or WebP up to 15 MB, 12 MP and 8192 px per side.','Usa PNG, JPEG o WebP de hasta 15 MB, 12 MP y 8192 px por lado.'))}}
}
$('open').onclick=()=>$('file').click();$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
window.onpaste=e=>load(e.clipboardData.files[0]);window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])};
async function verify(test){
 const keep=inverse,id=++revision,w=c.width,h=c.height,boxes=areas.slice();
 result={busy:true,msg:['Checking PNG…','Verificando PNG…']};render();
 try{
 const out=document.createElement('canvas');out.width=w;out.height=h;
 const k=out.getContext('2d',{willReadFrequently:true});paint(k,boxes,keep);
 const selected=new Uint8Array(w*h);if(keep)selected.fill(1);
 for(const a of boxes){let [x,y,b,d]=a;for(let j=y;j<y+d;j++)selected.fill(keep?0:1,j*w+x,j*w+x+b)}
 // Render the expected pixels independently on a blank canvas.
 // If the renderer left a gap, alpha would be below 255 here.
 let reference=null;
 if(!keep&&decorated){
  const blank=document.createElement('canvas');blank.width=w;blank.height=h;
  const ref=blank.getContext('2d',{willReadFrequently:true});
  for(const box of boxes)mask(ref,box);
  reference=ref.getImageData(0,0,w,h).data;
  blank.width=blank.height=1
 }
 const first=selected.indexOf(1);
 if(first<0)throw Error();
 if(test){k.fillStyle=k.getImageData(first%w,Math.floor(first/w),1,1).data[0]===255?'black':'white';k.fillRect(first%w,Math.floor(first/w),1,1)}
 const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
 const image=await createImageBitmap(blob);if(image.width!==w||image.height!==h||id!==revision){image.close();throw Error()}
 k.clearRect(0,0,w,h);k.drawImage(image,0,0);image.close();
 const data=k.getImageData(0,0,w,h).data;
 let count=0,bad=0;
 for(let i=0;i<selected.length;i++)if(selected[i]){
  count++;
  const p=i*4;
  const wrong=reference?
   reference[p+3]!==255||data[p]!==reference[p]||data[p+1]!==reference[p+1]||data[p+2]!==reference[p+2]:
   data[p]!==20||data[p+1]!==33||data[p+2]!==58;
  if(wrong||data[p+3]!==255)bad++
 }
 if(id!==revision)return;
 if(!count)throw Error();
 let n=count.toLocaleString('en-US');
 result=bad||test?{bad:true,msg:[(test?'Test · ':'')+bad+' mismatched pixel(s) of '+n+'. Download blocked.',(test?'Prueba · ':'')+bad+' píxel(es) incorrectos de '+n+'. Descarga bloqueada.']}:{blob,msg:['✓ '+n+' of '+n+' covered pixels verified. Check the rest before sharing.','✓ '+n+' de '+n+' píxeles cubiertos verificados. Revisa el resto antes de compartir.']};
 }catch{if(id!==revision)return;result={bad:true,msg:['Verification failed. Download blocked.','Falló la verificación. Descarga bloqueada.']}}
 render()
}
$('fail').onclick=()=>verify(true);
$('verify').onclick=()=>{
 if($('verify').disabled||drag)return;
 if(!result?.blob)return verify(false);
 const link=document.createElement('a');
 link.href=URL.createObjectURL(result.blob);link.download='ShareShield.png';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};
let comparison=0;
async function compareSaved(file){
 const snapshot=result,request=++comparison;
 if(!file||!snapshot?.blob)return;
 try{
  const expected=snapshot.blob;
  let same=(file.size??file.length)===(expected.size??expected.length);
  if(same){
   const [a,b]=await Promise.all([file.arrayBuffer(),expected.arrayBuffer()]);
   const bytes=new Uint8Array(b);
   same=a.byteLength===b.byteLength&&new Uint8Array(a).every((v,i)=>v===bytes[i])
  }
  if(result!==snapshot||request!==comparison)return;
  $('match').className=same?'ok':'bad';
  if(same)set('match','Exact match. Every byte is identical.','Coincidencia exacta. Todos los bytes son idénticos.');
  else set('match','Different file. Check that you selected the saved PNG.','Archivo diferente. Comprueba que elegiste el PNG guardado.');
  return same
 }catch{
  if(result===snapshot&&request===comparison)set('match','Cannot read file.','No se pudo leer el archivo.')
 }
}
$('compare').onclick=()=>$('compareFile').click();
$('compareFile').onchange=e=>{compareSaved(e.target.files[0]);e.target.value=''};
function switchMode(keep){
 if(keep===inverse)return;
 if(areas.length&&!confirm(t('Switch modes and clear all marks?','¿Cambiar de modo y borrar las marcas?')))return;
 clearScan();inverse=keep;areas=[];historyBack.length=historyNext.length=0;change()
}
$('mode').onclick=()=>switchMode(true);
$('hide').onclick=()=>switchMode(false);
$('scan').onclick=async()=>{
 controller?.abort();controller=new AbortController();const signal=controller.signal;
 const token=++scanId;
 scanning=true;scanMsg=['Checking text on this device…','Buscando texto localmente…'];change();
 try{
  const image=await new Promise(resolve=>raw.toBlob(resolve,'image/png'));
  if(token!==scanId)return;
  const found=await localScan(await image.arrayBuffer(),raw.width,raw.height,signal);
  if(token!==scanId)return;
  let qr=false;
  if(typeof BarcodeDetector!=='undefined')try{
   const codes=await new BarcodeDetector({formats:['qr_code']}).detect(raw);
   if(token!==scanId)return;
   qr=true;
   for(const {boundingBox:b} of codes){
    const x=Math.max(0,Math.floor(b.x)-8),y=Math.max(0,Math.floor(b.y)-8);
    found.push({kind:'qr',box:[x,y,Math.min(raw.width,Math.ceil(b.right)+8)-x,Math.min(raw.height,Math.ceil(b.bottom)+8)-y]})
   }
  }catch{}
  if(token!==scanId)return;
  const next=[];const prior=areas.length;
  for(const {kind,box} of found){
   const [x,y,w,h]=box;
   if(!box.every(Number.isInteger)||x<0||y<0||w<=0||h<=0||x+w>raw.width||y+h>raw.height)continue;
   const preset=demo&&fields.find(([a,b,c,d])=>x>=a-8&&y>=b-8&&x+w<=a+c+8&&y+h<=b+d+8);
   const target=preset||box;
   if(next.some(s=>String(s.box)===String(target)))continue;
   const exact=areas.find(a=>String(a)===String(target));
   const existing=suggestions.find(s=>String(s.box)===String(target));
   const chosen=exact||existing?.box||target;
   next.push({kind,box:chosen});
   if(!existing&&!covered(chosen,areas))areas.push(chosen);
  }
  if(areas.length>prior){
   historyBack.push(areas.slice(0,prior));
   if(historyBack.length>50)historyBack.shift();
   historyNext.length=0
  }
  suggestions=next;
  const n=next.length;
  scanMsg=[(n?n+(n===1?' suggestion. ':' suggestions. '):'No matches. Review manually. ')+(qr?'QR scan ran.':'Check QR codes manually.'),(n?n+(n===1?' sugerencia. ':' sugerencias. '):'Sin coincidencias. Revisa a mano. ')+(qr?'Se buscaron códigos QR.':'Revisa los códigos QR manualmente.')];
 }catch{if(token!==scanId)return;scanMsg=['Scan unavailable. Draw masks by hand.','Búsqueda no disponible. Marca las áreas a mano.']}
 scanning=false;change()
};
reset();

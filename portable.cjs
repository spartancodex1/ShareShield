// Build a single HTML file with no external resources. Pin the inline scripts.
const fs=require('node:fs'),crypto=require('node:crypto');
const read=name=>fs.readFileSync(name,'utf8').replace(/\r\n/g,'\n');
let page=read('index.html');
function embed(kind,source){
 const digest=crypto.createHash('sha256').update(source).digest('base64');
 page=page.replace(kind+"-src 'self'",kind+"-src 'self' 'sha256-"+digest+"'");
}
const css=read('style.css');
embed('style',css);
page=page.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>');
for(const path of ['vendor/engine.js','detect.js','app.js']){
 const js=read(path);
 if(/<\/script/i.test(js))throw new Error('Unexpected closing tag');
 embed('script',js);
 page=page.replace('<script src="'+path+'"></script>',()=>'<script>'+js+'</script>');
}
for(const path of ['vendor/LICENSE.txt','vendor/eng-license.txt'])page+='\n<!-- '+read(path).replace(/--/g,'- -')+' -->';
fs.writeFileSync(process.argv[2]||'ShareShield.html',page);

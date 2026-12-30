const fs=require('fs'),dir=require('path').dirname(require.resolve('tesseract.js-core'))+'/tesseract-core-lstm';
const data=f=>fs.readFileSync(f).toString('base64');
fs.writeFileSync('vendor/engine.js','const localCore='+JSON.stringify(fs.readFileSync(dir+'.js','utf8'))+', localWasm="'+data(dir+'.wasm')+'",localEnglish="'+data(process.argv[2]||'/usr/share/tesseract-ocr/5/tessdata/eng.traineddata')+'";')

const fs=require('fs'),JSZip=require('jszip'),z=new JSZip()
for(let f of fs.readdirSync('.').filter(f=>/\.(glb|json|jpg|html|luau|md)$/.test(f)))z.file(f,fs.readFileSync(f))
z.file('Three-LICENSE.txt',fs.readFileSync('../../vendor/LICENSE'))
z.generateNodeStream({streamFiles:true,compression:'DEFLATE',compressionOptions:{level:3}}).pipe(fs.createWriteStream('Shop.zip')).on('finish',async()=>{let x=await JSZip.loadAsync(fs.readFileSync('Shop.zip'),{checkCRC32:true});console.log('CRC OK',Object.keys(x.files).length,fs.statSync('Shop.zip').size)})

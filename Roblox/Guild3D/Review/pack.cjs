const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8')
const js=p=>read(p).replace(/<\/script/gi,'<\\/script')
fs.writeFileSync('Library.html',read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace('<script src="resources.js"></script>',()=>'<script>'+js('resources.js')+'</script>').replace('<script defer src="app.js"></script>',()=>'<script>'+js('app.js')+'</script>')+'\n<!-- '+read('Three-LICENSE.txt')+' -->')


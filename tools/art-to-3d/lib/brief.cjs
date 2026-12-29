'use strict'
const fs=require('node:fs'),path=require('node:path')
function brief(job,design,asset,batch){
 const {seen,inferred,construction,material,motion,params}=design
 if(![seen,inferred,construction,material,motion].every(x=>typeof x==='string'&&x.trim()))throw Error('Missing analysis of '+job.id)
 const spec={...params,id:job.id,limit:job.triangleLimit,clips:job.clips,sheetFrame:asset.sheetFrame||[job.sheetSize,job.sheetSize]}
 const cam=batch.camera
 const angle=Math.atan2(cam.height,cam.distance)*180/Math.PI
 return [
  '# '+job.name+' · ТЗ для моделлера и Codex',
  '[Проекции]('+job.id+'.png) · [Модель]('+job.id+'.glb) · [Просмотр](index.html#'+job.id+')',
  '## Источник и художественное решение',
  job.references.map((p,i)=>'[Образец '+(i+1)+'](../../'+p.split('/').map(encodeURIComponent).join('/')+')').join(' · '),
  seen,inferred,
  'Лист '+job.sheetSize+' × '+job.sheetSize+' создан через Image Generation. Ракурсы по рядам слева направо — '+job.views.join(', ')+'. Перспектива отдельных граней на рисунке условна. Для размеров использовать числа ниже.',
  '## Геометрия и материалы',construction,material,
  'Ось Y направлена вверх, фасад обращён к +Z, ноль в центре опоры. Размеры в единицах эскиза умножаются на scale. sheetFrame задаёт систему пиксельных координат до вписывания листа в квадрат. Атлас UV0 со встроенной текстурой, мелкие детали рисуются на нём.',
  '```json\n'+JSON.stringify(spec,null,2)+'\n```',
  '## Движение и приёмка',motion,
  'Сверить силуэт во всех шести проекциях и с ортографической камеры под '+angle.toFixed(1)+'°. Проверить размер сетки до '+spec.limit+' треугольников, UV в [0, 1], отсутствие вырожденных граней и ошибок glTF. Числа итоговой сборки приведены в [отчёте](report.json).'
 ].join('\n\n')+'\n'
}
function readSpec(file){
 const block=fs.readFileSync(file,'utf8').match(/```json\s+([\s\S]*?)```/)
 if(!block) throw Error('Missing JSON spec: '+file)
 return JSON.parse(block[1])
}
module.exports={brief,readSpec}
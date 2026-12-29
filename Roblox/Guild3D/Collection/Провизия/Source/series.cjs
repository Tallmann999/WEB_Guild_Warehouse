// The catalogue has gaps. Use the same ordered list for packing, tests and sheets.
const all=Object.keys(require('./items.json')).map(Number)
const ids=all
const batch=start=>ids.slice(ids.indexOf(start),ids.indexOf(start)+(start>=69?4:5))
const from=start=>ids.slice(ids.indexOf(start))
module.exports={ids,batch,from}


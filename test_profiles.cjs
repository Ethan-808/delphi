const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['coverage','company'].map(x=>fs.readFileSync('site/'+x+'.js','utf8')).join(';')+`
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const secBase='https://www.sec.gov/Archives/edgar/data/'
const root='site/annual'
if(fs.existsSync(root)){
 const counts={issuers:0,overviews:0,product:0,revenue:0,risk:0,bytes:0}
 for(const [cik] of companies){
  const f=root+'/'+cik+'.json'
  if(!fs.existsSync(f))continue
  const records=JSON.parse(fs.readFileSync(f,'utf8')),r=records[0]
  assert(r.path.startsWith(cik+'/'))
  assert(annualMarkup(r).includes(secBase+r.path))
  assert(records.every((x,i)=>!i||x.day<=records[i-1].day))
  counts.bytes+=fs.statSync(f).size
  counts.issuers++
  if(r.version!==2)continue
  counts.overviews+=usefulPassage('overview',r.overview)
  counts.product+=usefulPassage('products',r.products)
  counts.revenue+=usefulPassage('model',r.model)
  counts.risk+=usefulPassage('risk',r.risk)
 }
 console.log('Profile check '+JSON.stringify(counts))
 assert(counts.issuers>0)
}
`)

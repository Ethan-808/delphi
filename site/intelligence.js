// All report comparisons are as of a filing date, never a fiscal period end.
function engine(documents,dealRows,sectorCount){
 const reports=documents.filter(x=>x.kind==='report'&&!x.partial).map(x=>({...x,time:Date.parse(x.day)/86400000})).sort((a,b)=>b.time-a.time)
 const byPath=new Map(documents.map(d=>[d.path,d]))
 const rate=(d,i)=>(d.hits[i]||0)*10000/d.words
 function compare(cut){
  const latest=new Map()
  for(const r of reports)if(r.time<=cut&&r.time>cut-150&&!latest.has(r.issuer))latest.set(r.issuer,r)
  const pairs=[]
  for(const r of latest.values()){
   const prior=reports.filter(p=>p.issuer===r.issuer&&p.form===r.form&&Math.abs(r.time-p.time-365)<=35).sort((a,b)=>Math.abs(r.time-a.time-365)-Math.abs(r.time-b.time-365))[0]
   if(prior)pairs.push({r,prior})
  }
  const mean=x=>x.reduce((a,b)=>a+b,0)/Math.max(1,x.length)
  const topics=Array.from({length:sectorCount},(_,i)=>{
   const sources=pairs.map(({r,prior})=>({r,prior,now:rate(r,i),then:rate(prior,i)})).map(a=>({...a,change:a.now-a.then})).sort((a,b)=>b.change-a.change)
   const up=sources.filter(s=>s.change>0).length,down=sources.filter(s=>s.change<0).length,n=up+down
   // Exact two-sided paired sign test, ties omitted. Bonferroni across topics.
   let mass=2**(-n),tail=mass
   for(let k=1;k<=Math.min(up,down);k++){mass*= (n-k+1)/k;tail+=mass}
   const p=Math.min(1,2*tail*sectorCount)
   return {i,sources,now:mean(sources.map(s=>s.now)),then:mean(sources.map(s=>s.then)),change:mean(sources.map(s=>s.change)),up,down,p,active:sources.filter(s=>s.now>0).length}
  }).sort((a,b)=>b.change-a.change||a.i-b.i)
  return {topics,n:pairs.length}
 }
 function replay(cut){
  const tests=[]
  for(let y=2024;y<=new Date(cut*86400000).getUTCFullYear();y++)for(let m=3;m<=12;m+=3){
   const finish=Date.UTC(y,m,0)/86400000,next=Date.UTC(y,m+3,0)/86400000
   if(next>cut)continue
   const {topics,n}=compare(finish)
   if(n<8)continue
   const picks=topics.filter(t=>t.change>0&&t.up>=2).slice(0,3).map(t=>t.i)
   const counts=new Map()
   for(const [when,i] of dealRows){const d=Date.parse(when)/86400000;if(d>finish-365&&d<=finish)counts.set(i,(counts.get(i)||0)+1)}
   const leaders=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0])
   const k=Math.min(picks.length,leaders.length)
   if(!k)continue
   const a=picks.slice(0,k),b=leaders.slice(0,k)
   const future=dealRows.filter(([when])=>{const d=Date.parse(when)/86400000;return d>finish&&d<=next})
   const hit=ids=>future.filter(d=>ids.includes(d[1])).length
   tests.push({finish,a,b,n,total:future.length,hits:hit(a),base:hit(b)})
  }
  return tests
 }
 // Concept TF-IDF uses aliases grouped in analyze.py, with no target labels as inputs.
 function neighbors(doc){
  const pool=documents.filter(r=>r.kind==='reviewed'&&r.day<=doc.day)
  const weights=Array.from({length:sectorCount},(_,i)=>1+Math.log((pool.length+1)/(1+pool.filter(r=>r.hits[i]).length)))
  const vector=d=>weights.map((w,i)=>w*Math.log1p(d.hits[i]||0))
  const a=vector(doc)
  return pool.filter(d=>d!==doc).map(d=>{
   const b=vector(d),score=a.reduce((sum,v,i)=>sum+v*b[i],0)/(Math.hypot(...a)*Math.hypot(...b)||1)
   return {d,score,common:a.map((v,i)=>v*b[i]?i:-1).filter(i=>i>=0)}
  }).filter(r=>r.score>.2&&r.common.length>=2).sort((a,b)=>b.score-a.score).slice(0,2)
 }
 return {compare,replay,neighbors,byPath,reports}
}

const assert=require('node:assert/strict'),fs=require('fs')
eval(fs.readFileSync('site/intelligence.js','utf8')+`
const panel=[]
for(let j=0;j<16;j++)for(const [day,hits] of [['2023-03-01',{0:1}],['2024-03-01',{0:4}],['2024-04-02',{1:80}]]){
 panel.push({day,hits,issuer:'issuer'+j,kind:'report',words:10000,form:'10-K'})
}
const data=engine(panel,[['2024-01-01',1],['2024-04-01',0],['2024-07-01',1]],12)
const c=data.compare(Date.UTC(2024,2,31)/86400000)
assert.equal(c.n,16);assert.equal(c.topics[0].change,3);assert(c.topics[0].p<.05);assert.equal(c.topics[1].change,0)
assert.equal(data.replay(Date.UTC(2024,5,29)/86400000).length,0)
const [r]=data.replay(Date.UTC(2024,5,30)/86400000)
assert.deepEqual(r.a,[0]);assert.equal(r.hits,1);assert.equal(r.base,0);assert.equal(r.total,1)
const pair=[{kind:'reviewed',day:'2024-01-01',hits:{1:3,2:5}},{kind:'reviewed',day:'2024-02-01',hits:{1:3,2:5}}]
assert.equal(engine(pair,[],12).neighbors(pair[0]).length,0)
assert.equal(engine(pair,[],12).neighbors(pair[1]).length,1)
console.log('Passed normalization, date cutoff, significance, baseline and similarity tests')
`)

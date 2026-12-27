let queued,calls=0;const fakeGL=new Proxy({createShader:()=>1,getShaderParameter:()=>true,getProgramParameter:()=>true,drawArrays:()=>calls++},{get:(o,p)=>o[p]||(()=>{})})
function requestAnimationFrame(fn){queued=fn;return 1}
function advance(n){while(n--&&queued){let next=queued;queued=null;next(globalThis.ts=(globalThis.ts||0)+16)}}
const assert=require('node:assert')
const stub=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,p)=>o[p]||(()=>{})})
class Element {
 constructor(){this.value='';this.children=[];this.style={};this.classList={toggle(){}};this.clientWidth=1066;this.clientHeight=726;this.offsetHeight=26}
 insertAdjacentHTML(){}
 insertBefore(){}
 addEventListener(){}
 get offsetWidth(){return this.textContent.length*8+14}
 getContext(key){return key==='webgl' ? (process.env.GPU?fakeGL:null) : stub}
 append(x){this.children.push(x)}
 add(x){this.append(x)}
 removeAttribute(){}
 click(){this.onclick?.()}
 scrollIntoView(){}
 setAttribute(){}
 showModal(){}
 querySelectorAll(){return []}
}
const store={},fn=n=>store[n]??=new Element(),document={addEventListener(){},getElementById:fn,querySelector:fn,createElement:()=>new Element(),querySelectorAll:()=>[]},Option=Element,matchMedia=()=>({matches:true}),devicePixelRatio=2,cancelAnimationFrame=()=>{},ResizeObserver=class{observe(){resize()}}
const window={scrollTo(){},addEventListener(){}},location={hash:'',pathname:'/site/index.html',search:''},history={replaceState(a,b,url){if(url.startsWith('#'))location.hash=url;else location.search='?'+url.split('?')[1]}}
const code=true?['records','filings','coverage','proxy-tags','proxies','events','research','intelligence','research-ui','company','delphi'].map(f=>require('fs').readFileSync('site/'+f+'.js','utf8')).join(';'):require('fs').readFileSync('Delphi.html','utf8').split('<script>')[1].split('</script>')[0]
eval(code+`
assert(real);assert(Object.keys(universe).length>=200);const results=archiveRows('2030-01-01');assert(results.length>0);assert.equal(results.length,Object.keys(disclosures).length);assert.equal(archiveRows('2022-12-31').length,0);assert(archiveRows('2030-01-01','',results[0].cik).some(r=>r.path===results[0].path));day=end;update();assert(researchView().includes('Historical replay'));assert(model().byPath.size);assert.equal(rows[7].list.length,3);assert.equal(rows[7].total,12100)
assert.equal(archiveRows('2099-01-01','','','','proxy').length,proxies.records.length)
assert(archiveRows('2019-12-31','','','','proxy').length===0)
assert(archiveRows('2026-12-26','9','Infinera','','proxy').length>0)
follow(url('companies'));assert.equal(route,'companies');assert.equal(companyData('MRVL').deals.length,2);assert(companyData('MRVL').pair);assert(companyData('MRVL').topics.every(t=>t.count>0));assert(companyData('NVDA').deals.length===0)
id('issuerChoice').onchange({target:{value:'CRM'}});assert.equal(company,'CRM');assert(id('content').innerHTML.includes('Informatica'));follow(url('atlas'))
assert(issuerOptions('Semiconductors','','industry').every(([,v])=>industryOf(v[2])==='Semiconductors'))
assert.equal(issuerOptions('Semiconductors','MRVL','name')[0][1][2],'MRVL')
assert(annualMarkup({path:'1/123/foo.htm',form:'10-K',day:'2026-01-01',version:2,overview:'A < B'}).includes('A &lt; B'))
assert(companies.every(([,v])=>issuerIndustries.filter(([,syms])=>syms.includes(v[2])).length===1))
assert(companyData('MRVL').peerSymbols.includes('AMD'))
assert(!companyData('MRVL').peerSymbols.includes('MRVL'))
assert(!companyData('MRVL').peerSymbols.includes('AMAT'))
assert(issuerOptions('','', 'industry').every((row,i,arr)=>i===0||industryOf(arr[i-1][1][2]).localeCompare(industryOf(row[1][2]))<=0))
assert.equal(industryOf('AAPL'),'Hardware & storage')
assert.equal(classified.length,inbox.records.length)
assert.equal(classified.filter(r=>r.target==='Lumentum').length,4)
assert.equal(actual.filter(t=>t.n.endsWith(' / Lumentum')).length,1)
assert.equal(classify(['2026-12-01','S-4/A','New','123/123/file']).stage,'amendment')
assert.equal(classify(['2026-12-01','S-1','New','123/123/file']).stage,'offering')
assert.equal(classify(['2026-12-01','8-K','New','123/123/file']).stage,'report')
follow(url('transactions',7,7));assert(id('ledger').innerHTML.includes('2 of 3 priced'));assert(id('ledger').innerHTML.includes('$6.05B'))
id('scan').value='cue';id('scan').onchange();assert(id('docs').innerHTML.includes(classified.filter(r=>r.doc?.cue).length+' matches'));id('scan').value=''
assert(!analysisText({hits:{1:3},terms:{1:'<script>'},day:'2025-01-01'}).includes('<script>'))
id('stage').onchange({target:{}});id('stage').value='linked';id('stage').onchange();assert(id('docs').innerHTML.includes('Lumentum'));id('stage').value=''
day=(Date.UTC(2025,11,31)-start)/DAY;select(4);update()
assert.equal(rows[4].total,57180);assert.equal(rows[4].list.length,3);assert.equal(actual.length,33)
assert.equal(new Set(actual.map(t=>t.path)).size,actual.length)
for(let t of actual)assert(filing(t.path).includes('https://www.sec.gov'))
follow(id('signals').href); assert(id('ranking').innerHTML.includes('Cybersecurity'))
follow(url('transactions',4,4));assert(id('ledger').innerHTML.includes('CyberArk'));assert(!id('ledger').innerHTML.includes('Aster'));id('issuer').value='CoreWeave';id('issuer').oninput();assert(id('docs').innerHTML.includes('CoreWeave'))
id('formtype').value='S-4';id('formtype').onchange();assert(!id('docs').innerHTML.includes('CoreWeave'))
follow(url('methodology'));assert(id('content').innerHTML.includes('2024'))
id('demo').onchange({target:{value:'demo'}});follow(url('atlas'));assert(!real);sel=0;update()
assert(motion);assert.equal(id('motion').textContent,'Motion on')
advance(80);assert.equal(anchors.length,12);assert(queued)
function checkRipples(){
 for(let [,g,x,z] of sectors){
 const p=grid[sampleIndex(x,z)]
 assert.equal(p.free,0);assert.equal(p.fade,1)
 const i=sectors.findIndex(s=>s[2]===x&&s[3]===z)
 assert.equal(p.to,rows[i].now/Math.max(1,...rows.map(r=>r.now)))
 }
 let peak=0
 const edge=grid.filter(p=>Math.abs(p.x)>=extent-.001||Math.abs(p.z)>=extent-.001)
 assert(edge.length>0&&edge.every(p=>p.fade===0))
 const middle=grid.filter(p=>Math.hypot(p.x,p.z)<1&&p.free>.9)
 console.log('valley height percentiles', [.1,.5,.9].map(q=>middle.map(p=>p.to).sort((a,b)=>a-b)[Math.floor(middle.length*q)]))
 for(const p of grid){p.y=p.to;for(let t of [0,1,2.4,4,7]){
 let height=surfaceHeight(p,t);assert(height>=0&&height<=1.00001);peak=Math.max(peak,Math.abs(height-p.to))
 }}
 console.log(N,peak);assert(peak>.02&&peak<.14)
}
checkRipples();id('motion').onclick();advance(2);assert(!queued);assert(grid.every(p=>surfaceHeight(p,5)===p.y))
setMotion(true);advance(2);scale(1.5);advance(3);assert(zoom>1&&zoom<1.5);advance(50);assert(Math.abs(zoom-1.5)<.001)
seek(1400);advance(6);assert(blend>0&&blend<1);const point=grid[300];let old=ease(point.from,point.to,blend);seek(1450);assert.equal(point.from,old)
advance(44);assert.equal(blend,1);setMotion(false);advance(2);assert(!queued);seek(end);advance(1)
console.log('zoom, interpolation, motion toggle passed',calls)
assert.equal(rows[0].total,4800);assert.equal(rows[0].delta,.5)
for(let d of [0,900,end])for(span of [30,90,365])for(value of [true,false]){
 seek(d);advance(2);for(let r of rows){let arr=deals.filter(t=>t.i===r.i&&t.d>=d-span+1&&t.d<=d);assert.deepEqual(arr,r.list);assert.equal(measure(arr),r.now)}
 assert(anchors.flat().every(Number.isFinite))
}

function follow(link){
 if(standalone)location.hash=link
 else {location.pathname='/site/'+link.split('?')[0]; location.search='?'+link.split('?')[1]}
 showPage()
}
day=end;span=90;value=false;select(0);update()
follow(id('signals').href);assert.equal(route,'signals');assert.equal(day,end);assert.equal(span,90);assert.equal($('main').hidden,true);assert.equal((id('ranking').innerHTML.match(/<tr>/g)||[]).length,13)
follow(url('transactions',0,0));assert.equal(route,'transactions');assert(id('ledger').innerHTML.includes('$4.8B'));assert(id('ledger').innerHTML.includes('12 of 12'))
id('search').oninput({target:{value:'Aster'}});assert(id('ledger').innerHTML.includes('1 of 1'))
id('search').oninput({target:{value:'xyz'}});assert(id('ledger').innerHTML.includes('No matches'))
id('search').oninput({target:{value:''}});id('filter').onchange({target:{value:-1}});id('next').onclick();assert.equal(page,2)
id('period').onchange({target:{value:30}});assert.equal(span,30)
follow(id('methodology').href);assert.equal(route,'methodology');assert(id('content').innerHTML.includes('Silicon photonics'))
follow(id('atlas').href);assert.equal(span,30);assert.equal(route,'atlas');assert.equal($('main').hidden,false)
console.log('Navigation, filters, numbers, pagination passed',standalone)`)

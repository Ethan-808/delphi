let researchModel
function model(){
 if(typeof research==='undefined')return null
 return researchModel??=engine(research.docs,reviewed,sectors.length)
}
const topicName=i=>sectors[i][0]
const signed=n=>(n>0?'+':'')+n.toFixed(2)
function fullPanel(t){
 return '<div class="pairs"><p>Mentions per 10,000 words · adjusted p '+(t.p<.001?'&lt; 0.001':'= '+t.p.toFixed(3))+'</p>'+t.sources.map(({r,prior,now,then,change})=>
 '<div><b>'+safe(r.issuer)+'</b> · '+safe(r.form)+' · '+signed(change)+'<br>'+prior.day+' '+filing(prior.path)+' '+then.toFixed(2)+' → '+r.day+' '+filing(r.path)+' '+now.toFixed(2)+'<br>'+safe(prior.terms[t.i]||'—')+' → '+safe(r.terms[t.i]||'—')+'</div>').join('')+'</div>'
}
function sourcePanel(t){
 return '<div class="sourceList" data-topic="'+t.i+'"></div>'
}
function bindSources(){
 for(const host of document.querySelectorAll('.sourceList')){
  host.parentElement.ontoggle=()=>{
   if(host.parentElement.open&&!host.innerHTML){
    const t=model().compare(start/DAY+day).topics.find(x=>x.i===Number(host.dataset.topic))
    host.innerHTML=fullPanel(t)
   }
  }
 }
}
function replayView(tests){
 const names=a=>a.map(topicName).join(' · ')
 const tally=key=>tests.reduce((sum,t)=>sum+t[key],0)
 return '<details class="replay"><summary>Historical replay · '+tests.length+' quarters</summary><p>Did the fastest rising themes capture more of the following quarter’s reviewed announcements than the most active deal sectors? Each side picks up to three sectors. The selected sample of '+reviewed.length+' deals is too small to establish predictive power.</p>'+
 (tests.length?'<div class="summary">'+stat('Language picks',tally('hits'),'Deals captured')+stat('Deal leaders',tally('base'),'Deals captured')+stat('Sample',tally('total'),'Deals in tested quarters')+'</div><div class="sheet"><table class="left"><thead><tr><th>Signal date</th><th>Language picks</th><th>Deal leaders</th><th>Next quarter deals</th></tr></thead><tbody>'+tests.map(t=>'<tr><td>'+iso(t.finish-start/DAY)+'<small>'+t.n+' issuers</small></td><td>'+t.hits+' matched<small>'+names(t.a)+'</small></td><td>'+t.base+' matched<small>'+names(t.b)+'</small></td><td>'+t.total+'</td></tr>').join('')+'</tbody></table></div>':'<p>No eligible completed quarter yet.</p>')+'</details>'
}
function leadFinding(t,n){
 if(n<2||t.change<=0)return ''
 const first=t.sources[0]
 const others=(t.change*n-first.change)/(n-1)
 return '<div class="finding"><div><span>Largest increase</span><strong>'+topicName(t.i)+'</strong>'+signed(t.change)+' mentions per 10,000 words</div><div><span>Largest contributor</span><strong>'+safe(first.r.issuer)+'</strong>'+signed(first.change)+' · '+safe(first.r.terms[t.i])+' '+filing(first.r.path)+'</div><div><span>Excluding '+safe(first.r.issuer)+'</span><strong>'+signed(others)+'</strong>Average change across '+(n-1)+' other issuers</div></div>'
}
function researchView(){
 const m=model()
 if(!m)return '<p>Report analysis unavailable.</p>'
 const cut=start/DAY+day,{topics,n}=m.compare(cut)
 const peak=Math.max(.001,...topics.map(t=>Math.abs(t.change)))
 return '<section class="pulse"><div class="eyebrow">Disclosure research &nbsp; / &nbsp; '+iso(day)+'</div><h2>Technology momentum</h2><p>'+n+' matched issuers of '+Object.keys(universe).length+' tracked · Mentions per 10,000 words in recent 10-K and 10-Q filings versus a year earlier. Select a theme to inspect the sources. Only the date affects this panel.</p>'+
 '<p class="note">'+m.reports.length+' complete reports in the archive · '+research.remaining+' documents awaiting analysis across all feeds. Historical comparisons can change as coverage fills in.</p>'+leadFinding(topics[0],n)+replayView(m.replay(cut))+
 (n?'<div class="sheet"><table><thead><tr><th>Theme</th><th>Prior year</th><th>Latest</th><th>Change</th><th>Issuers up</th></tr></thead><tbody>'+topics.map(t=>{
 const w=Math.abs(t.change)/peak*50
 return '<tr><td><details><summary>'+topicName(t.i)+'</summary>'+sourcePanel(t)+'</details></td><td>'+t.then.toFixed(2)+'</td><td>'+t.now.toFixed(2)+'</td><td class="'+(t.change<0?'negative':t.change>0?'positive':'')+'"><span class="meter"><i style="left:'+(t.change<0?50-w:50)+'%;width:'+w+'%"></i></span>'+signed(t.change)+'</td><td>'+t.up+' / '+n+(t.p<.05&&t.up>t.down&&t.change>0?'<small>Unusual rise</small>':'')+'</td></tr>'
 }).join('')+'</tbody></table></div>':'<p>No comparable filings at this date. Try a later date.</p>')+
 '<p class="note">Language can reflect risk disclosures or boilerplate. Unusual rises require an adjusted sign test below 0.05. <a href="'+url('methodology')+'">How it works ↗</a></p></section><h2>Deal activity</h2>'
}
function analysisText(d){
 if(!d)return ''
 const themes=Object.keys(d.hits).sort((a,b)=>d.hits[b]-d.hits[a]).slice(0,3)
 return '<div class="reading"><b>Text signals'+(d.partial?' · partial document':'')+'</b><p>'+(themes.map(i=>topicName(i)+' · '+safe(d.terms[i])+' × '+d.hits[i]).join('<br>')||'No tracked theme found')+'</p>'+
 (d.cue?'<p>'+safe(d.context)+' · “'+safe(d.quote)+'”</p>'+(d.amounts.length?'<p>Unverified dollar mentions · '+safe(d.amounts.join(' / '))+'</p>':''):'')+
 model().neighbors(d).map(({d:other,common})=>'<p>Related language · '+safe(other.issuer)+' '+filing(other.path)+'<br>'+common.map(topicName).join(' · ')+'</p>').join('')+'</div>'
}
function researchGuide(guide){
 return guide('05','Reading SEC text','<p>Delphi counts phrases grouped by technology, such as silicon photonics and optical interconnects. Each filing shows the most frequent phrase in each of its three leading themes and that theme’s total count. These clues can describe a customer, risk or competitor. Issuer tags and reviewed deal sectors stay separate.</p><p>Agreement wording triggers an excerpt and a search for nearby dollar amounts. Check the source for price, units and conditions. Partial documents can miss terms. Amendments stay in the inbox without a new text scan. Related announcements share at least two themes and exceed 0.2 cosine similarity using log counts and inverse document frequency across reviewed announcements through that date.</p>')+
 guide('06','Technology momentum','<p>For each tracked issuer, take the latest complete annual or quarterly report filed in the trailing 150 days. Match the closest same form filed 365 ± 35 days earlier. Compare theme hits per 10,000 words and average across paired issuers equally. The source list gives each period’s leading phrase.</p><p>A two-sided exact sign test counts increases and decreases, ignoring ties. Multiply p by 12 for the themes tested and cap at 1. Shared industry shocks can violate independence. The flag is exploratory.</p>')+
 guide('07','Historical replay','<p>At quarter end, require eight matched issuers. Pick up to three sectors with the largest positive changes and at least two issuers up. Compare with an equal number of active sectors ranked by trailing 365-day reviewed deal count. Ties use sector order. Count reviewed announcements in those sectors in the next completed quarter.</p><p>The issuer list, vocabulary and deals were selected retrospectively. Sparse coverage and selection bias limit this exercise. No forecast accuracy can be inferred.</p>')+guide('08','Filing archive','<p>The technology watchlist maps selected tickers to SEC identifiers. Sector tags describe a primary business chosen for research. Conglomerates can operate in multiple markets. The proxy search includes DEFM14A filings across all industries from quarterly indexes beginning in 2020, including delisted companies. Only selected historical filers have a sector assignment. The 8-K archive captures Item 2.01 from recent SEC submissions since 2023. Older filings can fall outside the available history. The watchlist includes foreign issuers that may report on other forms.</p><p>Each accession appears once. Acquisitions and dispositions can include sales or several assets. The archive uses filing dates and is separate from the announcement sample and replay. Announced deals count even if they later fall through. Check the latest filings for closing status.</p>')
}

// Item 2.01 is an issuer disclosure. Keep it out of reviewed deal counts and values.
function archiveRows(through,sector='',query='',evidence='',mode=''){
 const list=[]
 const proxy=mode==='proxy'
 const entries=proxy?proxies.records.map(([day,,name,path])=>[path.replace(/-index\.html?$/,'.txt'),day,name]):Object.entries(disclosures)
 for(const [path,when,reportedName] of entries){
  if(when>through)continue
  const cik=path.split('/')[0],entry=universe[cik]
  const [issuer,tag,symbol]=entry||['',-1,'']
  const name=reportedName||issuer
  const doc=model()?.byPath.get(path)
  const i=proxyTags[cik]?.[0]??(tag<0?coverage.findIndex(ids=>ids.includes(+cik)):tag)
  if(i<0&&evidence==='known')continue
  if(sector!==''&&i!==Number(sector))continue
  if(!(name+' '+symbol+' '+cik).toLowerCase().includes(query.toLowerCase().trim()))continue
  if(evidence==='cue'&&!doc?.cue||evidence==='read'&&!doc)continue
  list.push({path,when,name,i,symbol,cik,doc})
 }
 return list.sort((a,b)=>b.when.localeCompare(a.when)||a.name.localeCompare(b.name))
}
function archivePanel(){
 const total=archiveRows(iso(day)),mergers=archiveRows(iso(day),'','','','proxy')
 id('archive').innerHTML='<details class="replay"><summary>Filing archive · '+total.length+' acquisition or disposition filings · '+mergers.length+' merger proxies</summary><div class="filters"><select id="archiveMode" aria-label="Archive source"><option value="">8-K · Acquisitions and dispositions</option><option value="proxy">DEFM14A · Merger proxies</option></select><select id="archiveYear" aria-label="Filing year"><option value="">All filing years</option>'+Array.from({length:Number(iso(day).slice(0,4))-2019},(_,i)=>'<option>'+(Number(iso(day).slice(0,4))-i)+'</option>').join('')+'</select></div><p class="note" id="archiveHint"></p><div class="filters"><input type="search" id="companyLookup" placeholder="Company, ticker or CIK" aria-label="Company, ticker or CIK"><select id="groupLookup" aria-label="Filer sector"><option value="">All filer sectors</option>'+sectors.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')+'<option value="-1">Unclassified</option></select><select id="eventEvidence" aria-label="Evidence"><option value="">All disclosures</option><option value="known">Sector assigned</option><option value="read">Text available</option><option value="cue">Agreement language</option></select><button class="box" id="archiveExport">Export filings ↓</button></div><div id="archiveList"></div></details>'
 let limit=20
 function draw(){
  const mode=id('archiveMode').value,year=id('archiveYear').value
  id('archiveHint').textContent=(mode==='proxy'?'All industries since 2020 · '+proxies.quarters.length+' of '+proxies.expected+' quarterly indexes collected. A proxy may concern a proposal that never closed.':'Watchlist since 2023 · Item 2.01 can include asset sales or both parties to one transaction.')+' Through '+iso(day)+'. Sectors describe filers. The archive stays separate from reviewed deals.'
  const rows=archiveRows(iso(day),id('groupLookup').value,id('companyLookup').value,id('eventEvidence').value,mode).filter(r=>!year||r.when.startsWith(year))
  const unique=new Set(rows.map(r=>r.cik)).size
  id('archiveList').innerHTML='<div class="summary">'+stat('Filings',rows.length,'Unique accessions')+stat('Companies',unique,'Distinct filers')+stat('Text available',rows.filter(r=>r.doc).length,'Includes partial scans')+'</div><div class="sheet"><table class="left"><thead><tr><th>Filed</th><th>Company</th><th>Filer sector</th><th>Source</th></tr></thead><tbody>'+rows.slice(0,limit).map(r=>'<tr><td>'+r.when+'</td><td class="issuerCell">'+safe(r.name)+'<small>'+safe(r.symbol)+' · CIK '+r.cik+'</small>'+(r.doc?'<details class="scan"><summary>Inspect text</summary>'+analysisText(r.doc)+'</details>':'')+'</td><td>'+(r.i<0?'Unclassified':topicName(r.i))+'</td><td>'+filing(r.path.replace(/\.txt$/,'-index.html'))+'</td></tr>').join('')+'</tbody></table></div>'+(rows.length>limit?'<button class="box" id="loadEvents">Show more</button>':rows.length?'':'<p>No matching filings.</p>')
  if(rows.length>limit)id('loadEvents').onclick=()=>{limit+=20;draw()}
  id('archiveExport').disabled=!rows.length
  id('archiveExport').onclick=()=>{
   const quote=v=>'"'+String(v).replace(/^([ =+@-])/,"'$1").replaceAll('"','""')+'"'
   const csv=['Filed,Ticker,Filer,CIK,Issuer_sector,Source',...rows.map(r=>[r.when,r.symbol,r.name,r.cik,r.i<0?'Unclassified':topicName(r.i),secBase+r.path.replace(/\.txt$/,'-index.html')].map(quote).join(','))].join('\r\n')
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Delphi-'+(mode||'8K')+'-'+iso(day)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
 }
 id('archiveMode').onchange=()=>{for(const key of ['archiveYear','companyLookup','groupLookup','eventEvidence'])id(key).value='';limit=20;draw()}
 id('archiveYear').onchange=id('companyLookup').oninput=id('groupLookup').onchange=id('eventEvidence').onchange=()=>{limit=20;draw()}
 draw()
}

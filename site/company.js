// Explicit party aliases, independent of which party filed the exhibit.
const parties={HPE:'HPE',SNPS:'Synopsys',IBM:'IBM',CRM:'Salesforce',GOOGL:'Google',GPN:'Global Payments',PANW:'Palo Alto Networks',MRVL:'Marvell',DASH:'DoorDash',AMD:'AMD',NOW:'ServiceNow',RKT:'Rocket Companies',CRWV:'CoreWeave',CIEN:'Ciena',LSCC:'Lattice Semiconductor',PAYX:'Paychex',WDAY:'Workday',FFIV:'F5',LITE:'Lumentum',BRZE:'Braze',CART:'Instacart',BILL:'BILL',CORZ:'Core Scientific'}
let company='MRVL'
const companies=Object.entries(universe).filter(([,v])=>v[2]).sort((a,b)=>a[1][2].localeCompare(b[1][2]))
function companyData(symbol){
 const [cik,[name,sector]]=companies.find(([,v])=>v[2]===symbol)
 const cut=start/DAY+day, panel=model().compare(cut)
 const match=s=>s.r.path.split('/')[0]===cik
 const topics=panel.topics.map(t=>{
  const own=t.sources.find(match)
  if(!own)return null
  const peers=t.sources.filter(s=>!match(s)&&universe[s.r.path.split('/')[0]]?.[1]===sector)
  return {...own,i:t.i,count:peers.length,peer:peers.length?peers.reduce((a,b)=>a+b.change,0)/peers.length:null}
 }).filter(t=>t&&(t.now||t.then)).sort((a,b)=>b.change-a.change)
 const pair=panel.topics[0].sources.find(match)
 const deals=actual.filter(t=>t.d<=day&&t.n.split(' / ').includes(parties[symbol]))
 const docs=Object.entries(disclosures).filter(([path,when])=>path.startsWith(cik+'/')&&when<=iso(day)).sort((a,b)=>b[1].localeCompare(a[1]))
 return {name,sector,cik,topics,pair,deals,docs}
}
function companyPage(){
 const {name,sector,cik,topics,pair,deals,docs}=companyData(company)
 const lead=topics[0],max=Math.max(.01,...topics.map(t=>Math.abs(t.change)))
 const source=d=>safe(d.form)+' · '+d.day+' '+filing(d.path)
 const choices=entries=>entries.map(([,v])=>'<option value="'+v[2]+'">'+safe(v[2]+' · '+v[0])+'</option>').join('')
 const movement=t=>'<span class="'+(t>0?'positive':t<0?'negative':'')+'">'+signed(t)+'</span>'
 id('content').innerHTML='<div class="filters"><input type="search" aria-label="Find a company" placeholder="Find a company or ticker" id="companySearch"><select aria-label="Tracked company" id="issuerChoice">'+choices(companies)+'</select></div><section class="pulse"><div class="eyebrow">'+company+' · '+(sector>=0?topicName(sector):'Other')+' · CIK '+cik+'</div><h2>'+safe(name)+'</h2>'+
 (pair?'<p>'+source(pair.prior)+' &nbsp; → &nbsp; '+source(pair.r)+'</p>':'<p>No comparable pair of complete reports at this date. Try a later date or another company.</p>')+
 (lead?'<div class="finding"><div><span>'+(lead.change>0?'Largest increase':'Highest change')+'</span><strong>'+topicName(lead.i)+'</strong>'+signed(lead.change)+' per 10,000 words</div><div><span>Same-sector peers</span><strong>'+(lead.peer===null?'—':signed(lead.peer))+'</strong>Mean change across '+lead.count+' other filers</div><div><span>Reviewed announcements</span><strong>'+deals.length+'</strong>Through '+iso(day)+'</div></div><p>Mentions per 10,000 words. The phrase below each theme is its most common current match. Changes in risk disclosures can also drive these numbers.</p><div class="sheet"><table><thead><tr><th>Theme</th><th>Prior</th><th>Latest</th><th>Change</th><th>Peer change</th></tr></thead><tbody>'+topics.map(t=>{
 const w=50*Math.abs(t.change)/max
 return '<tr><td>'+topicName(t.i)+'<small>'+safe(t.r.terms[t.i]||'—')+'</small></td><td>'+t.then.toFixed(2)+'</td><td>'+t.now.toFixed(2)+'</td><td><span class="meter"><i style="background:'+(t.change<0?'#e99775':'var(--ice)')+';left:'+(t.change<0?50-w:50)+'%;width:'+w+'%"></i></span>'+movement(t.change)+'</td><td>'+(t.peer===null?'—':movement(t.peer))+'</td></tr>'
 }).join('')+'</tbody></table></div>':pair?'<p>No tracked phrases matched.</p>':'')+'</section><h2>Reviewed announcements</h2>'+
 (deals.length?deals.map(t=>'<div class="companyDeal"><small>'+iso(t.d)+' · '+topicName(t.i)+'</small><h3>'+safe(t.n)+' · '+money(t.v)+'</h3><p>'+safe(t.basis)+' · '+filing(t.path)+'</p><p>'+safe(t.question)+'</p></div>').join(''):'<p>No party match in the selected sample. Coverage is incomplete.</p>')+
 '<details class="replay"><summary>Acquisition and disposition filings · '+docs.length+'</summary><p>8-K Item 2.01 can include asset sales. Filing dates can differ from announcement dates.</p>'+docs.map(([path,when])=>'<div class="companyDeal">'+when+' · '+filing(path.replace(/\.txt$/,'-index.html'))+'</div>').join('')+'</details>'
 id('issuerChoice').value=company
 id('issuerChoice').onchange=e=>{if(e.target.value){company=e.target.value;sync();companyPage()}}
 id('companySearch').oninput=e=>{
 const q=e.target.value.toLowerCase().trim(),list=companies.filter(([c,v])=>(v[2]+' '+v[0]+' '+c).toLowerCase().includes(q))
 id('issuerChoice').innerHTML='<option value="">'+(list.length?'Choose from '+list.length+' matches':'No matches')+'</option>'+choices(list)
 }
 id('companySearch').onkeydown=e=>{if(e.key==='Enter'&&id('issuerChoice').options.length===2){id('issuerChoice').selectedIndex=1;id('issuerChoice').onchange({target:id('issuerChoice')})}}
}

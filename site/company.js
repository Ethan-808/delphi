// One primary industry per ticker for company screening. Atlas themes remain many-to-many.
const issuerIndustries=[
 ['Optics & photonics','COHR IPGP LASR AAOI FN POET LITE'],
 ['Semiconductors','AMD SWKS ADI DIOD INTC SMTC TXN MU CRUS QCOM SYNA MCHP POWI LSCC ALGM WOLF RMBS SLAB NVDA ON PI AMBA MPWR MXL AOSL NXPI SITM GFS AVGO NVTS MRVL INDI ARM MTSI'],
 ['Semiconductor equipment & services','AMAT COHU KLIC TER VECO KLAC LRCX PLAB AEIS FORM AMKR MKSI ENTG CAMT ACLS UCTT ICHR'],
 ['Hardware & storage','AAPL HPQ WDC NTAP STX SMCI DELL HPE'],
 ['Data centers & compute','EQIX APLD DLR NBIS VRT CRWV CIFR CORZ IREN'],
 ['Data & AI software','PLTR AI SNOW BBAI TDC MDB DDOG ESTC DT SOUN'],
 ['Cloud & IT infrastructure','IBM MSFT AMZN ORCL BOX DBX AKAM NET FSLY DOCN NTNX GTLB FROG RBRK UIS'],
 ['Cybersecurity','TLS GEN CHKP FFIV RDWR QLYS FTNT PANW VRNS CRWD RPD S OKTA TENB ZS SAIL'],
 ['Enterprise software','ADP PAYX ADBE TYL PRGS ROP INTU NICE PEGA DSGX MANH CRM DOCU BLKB FIVN WDAY NOW RNG HUBS APPF APPN WK TWLO ASAN FRSH INTA WIX ZM PAYC PCTY PCOR TEAM BL BRZE U KVYO MNDY PATH'],
 ['Design & engineering software','ADSK CDNS PTC SNPS BSY'],
 ['Industrial automation','HON CGNX TRMB ZBRA ROK SERV SYM RR IOT'],
 ['Mobility & autonomy','TSLA AEVA OUST AUR INVZ ARBE RIVN MBLY'],
 ['Aerospace & defense','KTOS AVAV'],
 ['Fintech & financial software','FICO SSNC QTWO GWRE ALKT NCNO IBKR UPST COIN LMND NU HOOD BILL ROOT SOFI AFRM HIPO CRCL SATS RKT'],
 ['Payments','AXP EEFT GPN FIS MA CPAY WEX WU GDOT V XYZ MQ FLYW PYPL TOST PAGS STNE RELY FOUR PAYO DLO'],
 ['Digital health & services','VEEV OMCL EHTH HQY TDOC DOCS OSCR EVH HIMS CERT ALHC'],
 ['Medical devices & life sciences','ISRG DXCM ILMN PACB VCYT TNDM SDGR GH RXRX NTRA ABCL TEM TXG'],
 ['Networking & communications equipment','ANET MSI ERIC CSCO VIAV NOK ADTN CIEN EXTR CALX UI KEYS'],
 ['Telecom & satellite','VZ T VSAT CHTR CMCSA TMUS GSAT IRDM ASTS'],
 ['Power & cooling equipment','HUBB MOD BELFB VICR JCI BDC PWR TT GNRC ETN NVT CARR GEV'],
 ['Energy & storage','NRG PLUG FSLR SEDG ENPH RUN BE VST STEM SHLS CEG FLNC'],
 ['Internet, advertising & media','GOOGL MTCH NFLX RBLX META BIDU PINS SNAP MGNI SPOT TTD RDDT GRND BMBL APP DUOL'],
 ['Marketplaces & commerce','MELI GLBE EBAY BKNG EXPE YELP ETSY CARG TRIP UBER JD ABNB BABA CART SHOP W ZG CVNA SE PDD LYFT CHWY DASH']
].map(([name,tickers])=>[name,tickers.split(' ')])
const industryOf=symbol=>issuerIndustries.find(([,syms])=>syms.includes(symbol))?.[0]||'Other'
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
  const peers=t.sources.filter(s=>!match(s)&&industryOf(universe[s.r.path.split('/')[0]]?.[2])===industryOf(symbol))
  return {...own,i:t.i,count:peers.length,peer:peers.length?peers.reduce((a,b)=>a+b.change,0)/peers.length:null}
 }).filter(t=>t&&(t.now||t.then)).sort((a,b)=>b.change-a.change)
 const pair=panel.topics[0].sources.find(match)
 const peerSymbols=panel.topics[0].sources.map(s=>universe[s.r.path.split('/')[0]]?.[2]).filter(sym=>sym&&sym!==symbol&&industryOf(sym)===industryOf(symbol)).sort()
 const deals=actual.filter(t=>t.d<=day&&t.n.split(' / ').includes(parties[symbol]))
 const docs=Object.entries(disclosures).filter(([path,when])=>path.startsWith(cik+'/')&&when<=iso(day)).sort((a,b)=>b[1].localeCompare(a[1]))
 return {name,sector,cik,topics,pair,deals,docs,peerSymbols}
}
function companyPage(){
 const {name,sector,cik,topics,pair,deals,docs,peerSymbols}=companyData(company)
 const lead=topics[0],max=Math.max(.01,...topics.map(t=>Math.abs(t.change)))
 const source=d=>safe(d.form)+' · '+d.day+' '+filing(d.path)
 const movement=t=>'<span class="'+(t>0?'positive':t<0?'negative':'')+'">'+signed(t)+'</span>'
 const groups=issuerIndustries.map(([name])=>({name,i:name})).sort((a,b)=>a.name.localeCompare(b.name))
 id('content').innerHTML='<div class="filters issuerControls"><input type="search" aria-label="Find a company" placeholder="Company, ticker or CIK" id="companySearch"><select id="issuerGroup" aria-label="Filter by industry"><option value="">All industries</option>'+groups.map(({name,i})=>'<option value="'+i+'">'+name+'</option>').join('')+'</select><select id="issuerOrder" aria-label="Sort companies"><option value="ticker">Sort by ticker</option><option value="name">Sort by name</option><option value="industry">Sort by industry</option></select><select aria-label="Tracked company" id="issuerChoice"></select></div><p class="note" id="issuerTotal" aria-live="polite"></p><section class="pulse"><div class="eyebrow">'+company+' · ' +industryOf(company)+' · CIK '+cik+'</div><h2>'+safe(name)+'</h2><div id="annualReport" aria-live="polite">Loading annual report…</div><h2>Technology mentions</h2>'+
 (pair?'<p>'+source(pair.prior)+' &nbsp; → &nbsp; '+source(pair.r)+'</p>':'<p>No comparable pair of complete reports at this date. Try a later date or another company.</p>')+
 (pair&&peerSymbols.length?'<details class="peerLinks"><summary>Compare with '+peerSymbols.length+' industry peers</summary><div>'+peerSymbols.map(sym=>'<a href="'+url('companies').replace(/company=[^&]+/,'company='+encodeURIComponent(sym))+'">'+safe(sym)+' ↗</a>').join('')+'</div></details>':'')+
 (lead?'<div class="finding"><div><span>'+(lead.change>0?'Largest increase':'Highest change')+'</span><strong>'+topicName(lead.i)+'</strong>'+signed(lead.change)+' per 10,000 words</div><div><span>Industry peers</span><strong>'+(lead.peer===null?'—':signed(lead.peer))+'</strong>Mean change across '+lead.count+' other filers</div><div><span>Reviewed announcements</span><strong>'+deals.length+'</strong>Through '+iso(day)+'</div></div><p>Mentions per 10,000 words. The phrase below each theme is its most common current match. Changes in risk disclosures can also drive these numbers.</p><div class="sheet"><table><thead><tr><th>Theme</th><th>Prior</th><th>Latest</th><th>Change</th><th>Peer change</th></tr></thead><tbody>'+topics.map(t=>{
 const w=50*Math.abs(t.change)/max
 return '<tr><td>'+topicName(t.i)+'<small>'+safe(t.r.terms[t.i]||'—')+'</small></td><td>'+t.then.toFixed(2)+'</td><td>'+t.now.toFixed(2)+'</td><td><span class="meter"><i style="background:'+(t.change<0?'#e99775':'var(--ice)')+';left:'+(t.change<0?50-w:50)+'%;width:'+w+'%"></i></span>'+movement(t.change)+'</td><td>'+(t.peer===null?'—':movement(t.peer))+'</td></tr>'
 }).join('')+'</tbody></table></div>':pair?'<p>No tracked phrases matched.</p>':'')+'</section><h2>Reviewed announcements</h2>'+
 (deals.length?deals.map(t=>'<div class="companyDeal"><small>'+iso(t.d)+' · '+topicName(t.i)+'</small><h3>'+safe(t.n)+' · '+money(t.v)+'</h3><p>'+safe(t.basis)+' · '+filing(t.path)+'</p><p>'+safe(t.question)+'</p></div>').join(''):'<p>No party match in the selected sample. Coverage is incomplete.</p>')+
 '<details class="replay"><summary>Acquisition and disposition filings · '+docs.length+'</summary><p>8-K Item 2.01 can include asset sales. Filing dates can differ from announcement dates.</p>'+docs.map(([path,when])=>'<div class="companyDeal">'+when+' · '+filing(path.replace(/\.txt$/,'-index.html'))+'</div>').join('')+'</details>'
 bindIssuerControls()
 annualPanel(cik,iso(day))
}
let groupFilter='',issuerOrder='ticker',issuerText=''
function issuerOptions(group,query,order){
 const q=query.toLowerCase().trim()
 return companies.filter(([c,[name,i,sym]])=>(group===''||group===industryOf(sym))&&
  (sym+' '+name+' '+c).toLowerCase().includes(q)).sort((a,b)=>{
  const [an,ai,as]=a[1],[bn,bi,bs]=b[1]
  if(order==='industry')return industryOf(as).localeCompare(industryOf(bs))||an.localeCompare(bn)
  return order==='name'?an.localeCompare(bn):as.localeCompare(bs)
 })
}
function bindIssuerControls(){
 const select=id('issuerChoice'),search=id('companySearch'),group=id('issuerGroup'),sort=id('issuerOrder')
 group.value=groupFilter;sort.value=issuerOrder;search.value=issuerText
 function refresh(){
  const list=issuerOptions(groupFilter,issuerText,issuerOrder)
  let last=null
  select.innerHTML='<option value="">'+(list.length?'Select a company':'No matches')+'</option>'+list.map(([,v])=>{
    const title=industryOf(v[2])
    const prefix=issuerOrder==='industry'&&last!==title?(last?'</optgroup>':'')+'<optgroup label="'+title+'">':''
    last=title
    return prefix+'<option value="'+v[2]+'">'+safe(v[2]+' · '+v[0])+'</option>'
  }).join('')+(issuerOrder==='industry'&&last?'</optgroup>':'')
  select.value=list.some(([,v])=>v[2]===company)?company:''
  id('issuerTotal').textContent=list.length+' of '+companies.length+' companies'+(!select.value?' · Choose a match to change the profile':'')
  return list
 }
 function choose(sym){
  if(!sym)return
  company=sym;issuerText='';sync();companyPage()
 }
 select.onchange=e=>choose(e.target.value)
 search.oninput=e=>{issuerText=e.target.value;refresh()}
 search.onkeydown=e=>{if(e.key==='Enter'){const list=refresh();choose(list.find(([,v])=>v[2]===issuerText.trim().toUpperCase())?.[1][2]||(list.length===1?list[0][1][2]:''))}}
 group.onchange=e=>{
  groupFilter=e.target.value;issuerText='';search.value=''
  const list=refresh()
  if(!select.value&&list.length)choose(list[0][1][2])
 }
 sort.onchange=e=>{issuerOrder=e.target.value;refresh()}
 refresh()
}
const annualCache=new Map()
function usefulPassage(key,text){
 if(!text)return false
 if(key==='model')return !/\b(?:depend\w*|declin\w*|subject to|fluctuat\w*|was lower|was higher|impact\w*|offset)\b/i.test(text)
 if(key==='risk')return /\b(?:could|may|might|adverse\w*|depend\w*|rely|failure|intense competition|vulnerable|materially harm|unabl\w*|negativ\w*|expos\w*|shortages?|disrupt\w*)\b/i.test(text)&&!/should not rely|cannot be relied|not necessarily indicative/i.test(text)
 return true
}
function annualMarkup(r){
 const base=secBase+r.path
 const fields=[['overview','Business'],['products','Products & services'],['model','Revenue & distribution'],['risk','Risk factor']]
 const items=fields.filter(([key])=>usefulPassage(key,r[key])&&r.version>=2).map(([key,label])=>{
  const q=r[key],text=encodeURIComponent(q).replaceAll('-','%2D')
  return '<div class="annualItem"><h3>'+label+'</h3><p>“'+safe(q)+'”</p><a href="'+base+'#:~:text='+text+'" target="_blank" rel="noopener noreferrer">Find in filing ↗</a></div>'
 }).join('')
 return '<div class="barrow"><h2>Annual report</h2><a class="box" href="'+base+'" target="_blank" rel="noopener noreferrer">Open '+safe(r.form)+' ↗</a></div><p class="note">Year ended '+safe(r.period||'—')+' · Filed '+safe(r.day)+(r.partial?' · Partial scan':'')+'</p>'+
 (items?'<div class="annualGrid">'+items+'</div><p class="note">Selected automatically from the filing. Missing topics had no reliable match. Your browser may open the filing without highlighting the passage.</p>':'<p>Open the filing to read the business description and risk factors. No excerpts available.</p>')
}
async function annualPanel(cik,asof){
 const node=id('annualReport')
 if(!node||typeof document==='undefined'||!document.baseURI)return
 const fallback='<a href="https://www.sec.gov/edgar/browse/?CIK='+cik+'&owner=exclude" target="_blank" rel="noopener noreferrer">Browse issuer filings ↗</a>'
 try{
  if(!annualCache.has(cik))annualCache.set(cik,fetch('annual/'+cik+'.json').then(r=>r.ok?r.json():[]))
  const reports=await annualCache.get(cik)
  const report=reports.find(r=>r.day<=asof&&/^\d+\/\d{18}\/[\w.-]+$/.test(r.path))
  node.innerHTML=report?annualMarkup(report):'<h2>Annual report</h2><p>No annual report cached for this date. '+fallback+'</p>'
 }catch{
  annualCache.delete(cik);node.innerHTML='<p>Annual report unavailable. '+fallback+'</p>'
 }
}

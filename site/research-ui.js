let researchModel
function model(){
 if(typeof research==='undefined')return null
 return researchModel??=engine(research.docs,reviewed,sectors.length)
}
const topicName=i=>sectors[i][0]
const signed=n=>(n>0?'+':'')+n.toFixed(2)
function sourcePanel(t){
 return '<div class="pairs"><p>Mentions per 10,000 words · adjusted p '+(t.p<.001?'&lt; 0.001':'= '+t.p.toFixed(3))+'</p>'+t.sources.map(({r,prior,now,then,change})=>
 '<div><b>'+safe(r.issuer)+'</b> · '+safe(r.form)+' · '+signed(change)+'<br>'+prior.day+' '+filing(prior.path)+' '+then.toFixed(2)+' → '+r.day+' '+filing(r.path)+' '+now.toFixed(2)+'<br>'+safe(prior.terms[t.i]||'—')+' → '+safe(r.terms[t.i]||'—')+'</div>').join('')+'</div>'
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
 return '<section class="pulse"><div class="eyebrow">Disclosure research &nbsp; / &nbsp; '+iso(day)+'</div><h2>Technology momentum</h2><p>'+n+' matched issuers of 16 · Mentions per 10,000 words in recent 10-K and 10-Q filings versus a year earlier. Select a theme to inspect the sources. Only the date affects this panel.</p>'+
 leadFinding(topics[0],n)+replayView(m.replay(cut))+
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
 guide('06','Technology momentum','<p>For each of 16 selected issuers, take the latest complete annual or quarterly report filed in the trailing 150 days. Match the closest same form filed 365 ± 35 days earlier. Compare theme hits per 10,000 words and average across paired issuers equally. The source list gives each period’s leading phrase.</p><p>A two-sided exact sign test counts increases and decreases, ignoring ties. Multiply p by 12 for the themes tested and cap at 1. Shared industry shocks can violate independence. The flag is exploratory.</p>')+
 guide('07','Historical replay','<p>At quarter end, require eight matched issuers. Pick up to three sectors with the largest positive changes and at least two issuers up. Compare with an equal number of active sectors ranked by trailing 365-day reviewed deal count. Ties use sector order. Count reviewed announcements in those sectors in the next completed quarter.</p><p>The issuer list, vocabulary and deals were selected retrospectively. Sparse coverage and selection bias limit this exercise. No forecast accuracy can be inferred.</p>')
}

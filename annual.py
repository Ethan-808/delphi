"""Small, attributable excerpts from SEC annual filings, keyed by filer and accession."""
import json, re, os, time
from concurrent.futures import ThreadPoolExecutor
from analyze import ROOT, HOST, request, clean
OUT=ROOT/'annual'
def sentences(text):
    for block in text.split(' ¶ '):
        for s in re.split(r'(?<=[.!?])\s+(?=[A-Z“])',block):
            s=s.strip(' •–—-')
            if not 60<=len(s)<=370 or s[-1:] not in '.!?':continue
            if re.search(r'forward.looking|table of contents|this (report|form)|refer to|see (item|note)|as discussed|our ability to|defined (here|below)|cautionary|^item |\.{3}|herein|described (below|above)|^\d+ |^\(|\b(?:Inc|Corp|e\.g|U\.S)\.$',s,re.I):continue
            yield s

def excerpts(raw,foreign=False):
    text=clean(re.sub(r'</(?:div|p|li|h[1-6]|tr)>',' ¶ ',raw,flags=re.I))
    flat=text.replace(' ¶ ',' ')
    def section(a,b):
        starts=list(re.finditer(a,flat,re.I))
        for m in starts:
            end=re.search(b,flat[m.end():],re.I)
            if end and end.start()>1500:
                part=flat[m.end():m.end()+end.start()]
                if len(part)>240000:continue
                # Recover paragraph boundaries without retaining the full document.
                words=part[0:95].strip()
                start=re.search(re.escape(words).replace(r'\ ',r'(?: ¶ | )'),text)
                if start:return text[start.start():start.start()+len(part)]
                return part
        return ''
    if foreign:
        biz=section(r'item\s+4\.?\s+information on the company',r'item\s+4a|item\s+5\b')
        risks=section(r'\bD\.?\s+risk factors\b',r'item\s+4\b')
    else:
        biz=section(r'\bitem\s+1\s*[.:–—-]*\s*business\b',r'\bitem\s+1a\b')
        risks=section(r'\bitem\s+1a\s*[.:–—-]*\s*risk factors\b',r'\bitem\s+(?:1b|1c|2)\b')
    lines=list(sentences(biz))
    result={}
    def choose(key,source,pattern):
        for s in source:
            if s in result.values() or not re.search(pattern,s,re.I):continue
            if key!='risk' and re.search(r'\b(may|could|risk|uncertain|adversely|believe|intend|will|would|expect)\b',s,re.I):continue
            result[key]=s
            break
    choose('overview',lines[:45],r'^(?:we (?:are |provide|design|develop|operate|sell|offer|build|manufacture|deliver|enable|specialize)|.{2,70} is (?:a |an |the |one )|our (?:business|company|mission|platform) )')
    choose('products',lines,r'^(?:our |we |[A-Z][\w-]+ (?:offers|provides))[^.]{0,100}\b(?:products?|solutions?|software|services?|platforms?|systems?|devices?|chips?|technologies|applications?|networks?)\b')
    choose('model',lines+list(sentences(text))[:2400],r'\b(?:derive[sd]?|generate[sd]?|earn[s]?)\b.{0,60}\b(?:revenues?|sales|fees|income)\b|\b(?:sales|revenues?) (?:are |is )?(?:primarily |mainly )?(?:consist|come|result|derive|generat|from the sale)|\b(?:subscription.based|subscription model|per.transaction fee|license fees|transaction fees)\b')
    choose('risk',sentences(risks),r'\b(?:depend|rely|competition|competitive|cyber|breach|concentrat|disruption|suppl|regulat|tariff|privacy|demand|third.part|customer|manufactur|intellectual property|infring|credit risk|failure to|competitors|obsolesc|retention|inventory|security|shortage)')
    return result

def collect(cik):
    raw,_=request(f'https://data.sec.gov/submissions/CIK{int(cik):010d}.json',agent,12000000)
    obj=json.loads(raw)
    data=obj['filings']['recent']
    out=OUT/(cik+'.json')
    saved=json.loads(out.read_text()) if out.exists() else []
    for i,form in enumerate(data['form']):
        if form not in ('10-K','20-F','40-F'):continue
        path=cik+'/'+data['accessionNumber'][i].replace('-','')+'/'+data['primaryDocument'][i]
        if not re.fullmatch(r'\d+/\d{18}/[\w.-]+',path):continue
        if any(x['path']==path for x in saved):return saved[0]
        report=dict(day=data['filingDate'][i],period=data['reportDate'][i],form=form,path=path,industry=obj.get('sicDescription',''))
        raw,partial=request(HOST+path,agent,7500000)
        report['partial']=partial
        if form!='40-F':report.update(excerpts(raw,form=='20-F'))
        saved.append(report)
        saved.sort(key=lambda r:r['day'],reverse=True)
        out.write_text(json.dumps(saved,separators=(',',':'),ensure_ascii=False))
        return report

if __name__=='__main__':
    agent=os.environ['SEC_USER_AGENT']
    OUT.mkdir(exist_ok=True)
    companies=json.loads((ROOT/'coverage.js').read_text().split('=',1)[1])
    started=time.monotonic()
    def scan(cik):
        if time.monotonic()-started>390:return
        try:return collect(cik)
        except (OSError,ValueError,KeyError):return
    with ThreadPoolExecutor(5) as pool:
        reports=[r for r in pool.map(scan,sorted(companies,key=lambda c:(OUT/(c+'.json')).exists())) if r]
    print('Annual coverage',len(reports),{k:sum(k in r for r in reports) for k in ['overview','products','model','risk']})
    if not any(OUT.glob('*.json')):raise RuntimeError('No annual reports')

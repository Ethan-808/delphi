"""Bounded SEC text collection. Persist features and short evidence, never full filings."""
import datetime as dt
import threading, universe
from concurrent.futures import ThreadPoolExecutor
gate=threading.Lock()
halt=threading.Event()
import html, re, os, time, json, urllib.request, urllib.error
from pathlib import Path
from collections import Counter
from zoneinfo import ZoneInfo

ROOT=Path(__file__).parent/'site'
OUT=ROOT/'research.js'
HOST='https://www.sec.gov/Archives/edgar/data/'
PANEL={1045810:'NVIDIA',2488:'AMD',1835632:'Marvell',1633978:'Lumentum',858877:'Cisco',
       789019:'Microsoft',1652044:'Alphabet',1018724:'Amazon',1108524:'Salesforce',
       1327567:'Palo Alto Networks',1136893:'FIS',1123360:'Global Payments',
       883241:'Synopsys',1326801:'Meta',1792789:'DoorDash',1373715:'ServiceNow'}
# The IDs refer to the fixed Atlas taxonomy. Phrases deliberately avoid single generic nouns.
LEX=[
 'silicon photonics|photonic interconnect|optical interconnect|co-packaged optics|optical engine',
 'semiconductor|integrated circuit|chip design|electronic design automation|custom silicon|system on chip|chiplet',
 'artificial intelligence|generative ai|machine learning|large language model|accelerated computing|ai infrastructure|gpu|deep learning|ai accelerator|data center',
 'cloud computing|hybrid cloud|multi-cloud|cloud service|cloud infrastructure|cloud platform|public cloud|infrastructure as a service',
 'cybersecurity|cyber security|network security|cloud security|identity security|endpoint protection|zero trust|threat detection|ransomware',
 'enterprise software|software as a service|saas|customer relationship management|enterprise application|workflow automation|enterprise resource planning',
 'robotics|autonomous vehicle|industrial automation|robotic process automation',
 'payment processing|merchant acquiring|digital payment|payment network|financial technology|payment solution|banking software|fintech',
 'digital health|healthcare software|electronic health record|clinical software|telehealth',
 'optical networking|optical communication|fiber optic|broadband|telecommunications|wireless network|optical transceiver',
 'power management|energy storage|renewable energy|liquid cooling|power generation|electric grid|power supply',
 'online marketplace|e-commerce|online commerce|delivery platform|digital marketplace|local commerce'
]
def pattern(phrases):
    return re.compile(r'\b(?:'+'|'.join(re.escape(p).replace(r'\ ',r'[ -]').replace(r'\-',r'[ -]') for p in phrases.split('|'))+r')s?\b',re.I)
RULES=list(map(pattern,LEX))
INTENT=re.compile(r'\b(?:agreed to acquire|definitive (?:merger )?agreement|agreement and plan of merger|merger consideration|will acquire|to be acquired by|business combination agreement)\b',re.I)
MONEY=re.compile(r'\$\s?\d[\d,]*(?:\.\d+)?\s?(?:billion|million|per (?:common )?share|a share)\b',re.I)
WHY=re.compile(r'\b(?:acquisition|combination|transaction|merger)\b.{0,85}?\b(?:accelerate|enhance|strengthen|expand|enable|bring|complement|create|extend|broaden|unlock|improve)\w*\b',re.I)
def clean(raw):
    raw=re.sub(r'<(script|style|ix:header|ix:hidden|head)\b[^>]*>.*?</\1\s*>',' ',raw,flags=re.I|re.S)
    raw=re.sub(r'</?(?:span|b|i|strong|font|ix:[\w]+)\b[^>]*>','',raw,flags=re.I)
    return ' '.join(html.unescape(re.sub('<[^>]+>',' ',raw)).replace('ﬁ','fi').replace('ﬂ','fl').split())
def excerpt(text,pos,before=7,length=19):
    a=text[max(0,pos-230):pos].split()[-before:]
    b=text[pos:pos+380].split()[:length-len(a)]
    return ' '.join(a+b)[:190]
def extract(text,report=False):
    words=len(text.split())
    if words<60: raise ValueError('Not enough text')
    hits={}; terms={}
    for i,rule in enumerate(RULES):
        freq=Counter(m.group().lower() for m in rule.finditer(text))
        if freq:
            hits[str(i)]=sum(freq.values())
            terms[str(i)]=freq.most_common(1)[0][0]
    result=dict(words=words,hits=hits,terms=terms)
    if report:return result
    intent=INTENT.search(text)
    if intent:
        result['cue']=intent.group()
        amounts=[]
        for m in MONEY.finditer(text):
            near=text[max(m.start()-105,0):m.end()+100]
            if re.search(r'per (?:common )?share|equity value|enterprise value|consideration|transaction valued|acquir|purchase price|cash transaction|merger',near,re.I):
                if m.group() not in amounts:amounts.append(m.group())
            if len(amounts)==3:break
        result['amounts']=amounts
        why=WHY.search(text)
        point=why or intent
        result['quote']=excerpt(text,point.start(),2 if why else 6)
        result['context']='Strategic language' if why else 'Agreement language'
    return result

def request(url,agent,limit=6000000):

    req=urllib.request.Request(url,headers={'User-Agent':agent,'Accept-Encoding':'identity'})
    for attempt in range(3):
        with gate:
            if halt.is_set():raise RuntimeError('SEC collection paused')
            time.sleep(.26)
        try:
            with urllib.request.urlopen(req,timeout=24) as r:
                data=r.read(limit+1)
                if b'Undeclared Automated Tool' in data[:5000]:halt.set();raise RuntimeError('SEC access limited')
                return data[:limit].decode('utf8','replace'),len(data)>limit
        except urllib.error.HTTPError as err:
            if err.code not in (403,429,500,502,503,504):raise
            if attempt==2:halt.set();raise RuntimeError('SEC rate limit or service outage') from None
            time.sleep(10*2**attempt)

def report_jobs(cik,name,agent):
    raw,_=request(f'https://data.sec.gov/submissions/CIK{cik:010d}.json',agent,12000000)
    recent=json.loads(raw)['filings']['recent']
    yield from submission_rows(cik,name,recent)

def submission_rows(cik,name,recent):
    for i,form in enumerate(recent['form']):
        if form=='8-K' and recent['filingDate'][i]>='2023-01-01' and '2.01' in recent['items'][i].replace(' ','').split(','):
            acc=recent['accessionNumber'][i]
            yield dict(day=recent['filingDate'][i],form=form,issuer=name,path=f"{cik}/{acc.replace('-','')}/{acc}.txt",kind='event')
            continue
        day=recent['filingDate'][i]
        if form not in ('10-Q','10-K') or day<'2023-01-01':continue
        accession=recent['accessionNumber'][i].replace('-','')
        path=f"{cik}/{accession}/{recent['primaryDocument'][i]}"
        yield dict(day=day,form=form,issuer=name,path=path,kind='report',accepted=recent['acceptanceDateTime'][i])

def jobs():
    for line in (ROOT/'records.js').read_text().splitlines():
        if not line.startswith("['20"):continue
        parts=line.split("'")
        yield dict(day=parts[1],issuer=parts[3]+' / '+parts[5],form='Announcement',path=parts[9],kind='reviewed')
    rows=json.loads((ROOT/'filings.js').read_text().split('=',1)[1])['records']
    for day,form,name,path in sorted(rows,key=lambda row:row[1] not in ['PREM14A','DEFM14A','S-4','8-K']):
        if form.endswith('/A'):continue
        yield dict(day=day,issuer=name,form=form,path=path.replace('-index.html','.txt').replace('-index.htm','.txt'),kind='inbox')

def process(job,agent):
    path=job['path']
    if not re.fullmatch(r'\d+/\d{18}/[\w.-]+',path):raise ValueError('Unexpected path')
    raw,partial=request(HOST+path,agent,9000000 if job['kind']=='report' else 3000000)
    if path.endswith('.txt'):
        docs=re.split(r'<DOCUMENT>',raw,flags=re.I)[1:]
        if not docs:raise ValueError('Missing SEC document')
        raw=' '.join(d.split('</DOCUMENT>')[0] for i,d in enumerate(docs) if i==0 or re.match(r'\s*<TYPE>EX-99\.1\s',d,re.I))
    text=clean(raw)
    return dict(**job,partial=partial,**extract(text,job['kind']=='report'))

def main():
    agent=os.environ['SEC_USER_AGENT']
    if '@' not in agent:raise ValueError('Contact missing')
    start=time.monotonic()
    old=json.loads(OUT.read_text().split('=',1)[1]) if OUT.exists() else {'docs':[]}
    cache={d['path']:d for d in old['docs']}
    if os.getenv('GITHUB_EVENT_NAME')=='push' and (ROOT/'events.js').exists():
        for j in jobs():
            if j['kind']=='reviewed' and j['path'] not in cache:
                try:cache[j['path']]=process(j,agent)
                except (OSError,ValueError):print('Deferred announcement',j['issuer'])
        if len(cache)!=len(old['docs']):
            old['docs']=list(cache.values())
            OUT.write_text('const research='+json.dumps(old,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')+'\n')
        return
    companies=universe.load(agent,request,PANEL)
    batch=list(jobs());errors=0
    proxyfile=ROOT/'proxies.js'
    if proxyfile.exists():
        for day,form,name,path in json.loads(proxyfile.read_text().split('=',1)[1])['records']:
            batch.append(dict(day=day,form=form,issuer=name,kind='proxy',path=path.replace('-index.html','.txt')))
    archive=ROOT/'events.js'
    events=json.loads(archive.read_text().split('=',1)[1]) if archive.exists() else {}
    def submissions(item):
        cik,(name,_,_)=item
        try:return list(report_jobs(cik,name,agent))
        except (OSError,ValueError,KeyError):return None
    with ThreadPoolExecutor(5) as pool:
        for docs in pool.map(submissions,companies.items()):
            if docs is None:errors+=1;continue
            for j in docs:
                if j['kind']=='event':events[j['path']]=j['day']
                else:batch.append(j)
    archive.write_text('const disclosures='+json.dumps(events,separators=(',',':')).replace('<','\\u003c')+'\n')
    print('Coverage',len(companies),'Item 2.01 filings',len(events),flush=True)
    for path,day in events.items():
        batch.append(dict(day=day,issuer=companies[int(path.split('/')[0])][0],form='8-K',kind='event',path=path))
    # Match the latest report first, then backfill other years. Interleave event evidence.
    today=dt.datetime.now(ZoneInfo('America/New_York')).date()
    pairs=set()
    groups={}
    for j in batch:
        if j['kind']=='report':groups.setdefault(j['issuer'],[]).append(j)
    for group in groups.values():
        latest=max(group,key=lambda j:j['day'])
        days=lambda j:(dt.date.fromisoformat(latest['day'])-dt.date.fromisoformat(j['day'])).days
        prior=min((j for j in group if j['form']==latest['form']),key=lambda j:abs(days(j)-365))
        if abs(days(prior)-365)<=35:pairs.update([prior['path'],latest['path']])
    def order(j):
        age=(today-dt.date.fromisoformat(j['day'])).days
        if j['kind']=='reviewed' or (j['kind']=='inbox' and age<10):return -1,age
        if j['path'] in pairs:return 0,j['issuer']
        if j['kind']=='event':return 1,age
        return 2,age
    pending={j['path']:j for j in batch if j['path'] not in cache}
    def read(j):
        if time.monotonic()-start>(670 if os.getenv('GITHUB_EVENT_NAME')!='push' else 310):return None
        try:return process(j,agent)
        except (OSError,ValueError,TimeoutError):return False
    with ThreadPoolExecutor(5) as pool:
        for result in pool.map(read,sorted(pending.values(),key=order)):
            if result is False:errors+=1
            elif result:cache[result['path']]=result
    if not cache:raise RuntimeError('No usable documents')
    data=dict(scanned=today.isoformat(),errors=errors,
              remaining=sum(path not in cache for path in pending),docs=list(cache.values()))
    print('Analyzed',Counter(d['kind'] for d in cache.values()),'unread',data['remaining'],'errors',errors)
    tmp=OUT.with_suffix('.tmp')
    tmp.write_text('const research='+json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')+'\n')
    tmp.replace(OUT)
if __name__=='__main__':main()

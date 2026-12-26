"""Refresh filing candidates. Reviewed announcements live separately in site/records.js."""
import datetime as dt
import json, os, re, time, urllib.request, urllib.error
from pathlib import Path
from zoneinfo import ZoneInfo

DEST = Path(__file__).parent / 'site' / 'filings.js'
FORMS = {'S-1','S-1/A','S-4','S-4/A','DEFM14A','PREM14A'}
WATCH = {1043604,883241,1720671,1841804,1108524,1366561,1701732,1652044,
         1136893,1598110,1835632,1769628,2488,51143,1327567,1645590,
         320193,789019,1018724,1045810,1326801,858877,1123360,1373715,1013462}
def parse(text,since,until):
    if 'CIK|Company Name|Form Type|Date Filed|Filename' not in text:
        raise ValueError('Unexpected EDGAR response')
    for line in text.splitlines():
        if not line[:1].isdigit(): continue
        cik,name,form,day,path=line.split('|')
        if not since<=day<=until: continue
        if form not in FORMS and not (form in {'8-K','8-K/A'} and int(cik) in WATCH): continue
        match=re.fullmatch(r'edgar/data/(\d+)/(\d{10}-\d{2}-\d{6})\.txt',path)
        if not match: raise ValueError('Unexpected filing path')
        folder,accession=match.groups()
        yield [day,form,name,folder+'/'+accession.replace('-','')+'/'+accession+'-index.html']

def merge(old,new):
    by_id={r[3].split('/')[1]:r for r in old}
    for row in new: by_id.setdefault(row[3].split('/')[1],row)
    return sorted(by_id.values(),key=lambda r:(r[0],r[3]),reverse=True)
def get(url,agent):
    for attempt in range(4):
        time.sleep(.5)
        try:
            request=urllib.request.Request(url,headers={'User-Agent':agent,'Accept-Encoding':'identity'})
            with urllib.request.urlopen(request,timeout=90) as response:
                return response.read().decode('latin-1')
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt==3: raise
            time.sleep(10*2**attempt)
def refresh(agent,today):
    if '@' not in agent: raise ValueError('Set SEC_USER_AGENT with a project name and contact email')
    data=json.loads(DEST.read_text().split('=',1)[1])
    last=dt.date.fromisoformat(data['through']) if data['through'] else today-dt.timedelta(days=30)
    first=last-dt.timedelta(days=5)
    quarters=sorted({(d.year,(d.month-1)//3+1) for d in (first+dt.timedelta(days=i) for i in range((today-first).days+1))})
    rows=data['records']
    for year,q in quarters:
        text=get(f'https://www.sec.gov/Archives/edgar/full-index/{year}/QTR{q}/master.idx',agent)
        rows=merge(rows,parse(text,first.isoformat(),today.isoformat()))
    data.update(through=today.isoformat(),records=rows)
    tmp=DEST.with_suffix('.tmp')
    tmp.write_text('const inbox='+json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')+'\n')
    tmp.replace(DEST)
if __name__=='__main__':
    refresh(os.getenv('SEC_USER_AGENT',''),dt.datetime.now(ZoneInfo('America/New_York')).date())

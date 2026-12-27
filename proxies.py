"""Retain historical definitive merger proxies separately from signed announcements."""
import datetime as dt
import json, os, re
from zoneinfo import ZoneInfo
from collect import get, parse, merge
from analyze import ROOT

def quarter_dates(today):
    for year in range(2020,today.year+1):
        for q in range(1,5):
            if dt.date(year,3*q-2,1)<=today:yield f'{year}/QTR{q}'

def extract_proxies(text,today):
    text='\n'.join(line for line in text.splitlines() if '|DEFM14A|' in line or line.startswith('CIK|'))
    return [row for row in parse(text,'2020-01-01',today.isoformat()) if row[1]=='DEFM14A']

def refresh(agent,today):
    out=ROOT/'proxies.js'
    data=json.loads(out.read_text().split('=',1)[1]) if out.exists() else dict(quarters=[],records=[])
    keys=list(quarter_dates(today))
    for key in reversed(keys):
        if key in data['quarters'] and key not in keys[-2:]:continue
        try:
            text=get(f'https://www.sec.gov/Archives/edgar/full-index/{key}/master.idx',agent)
            fresh=extract_proxies(text,today)
        except (ValueError,OSError):
            print('Unavailable index',key)
            continue
        data['records']=merge(data['records'],fresh)
        if key not in data['quarters']:data['quarters'].append(key)
    if not data['records']:raise ValueError('No merger proxies')
    print('Definitive merger proxies',len(data['records']),'quarters',len(data['quarters']))
    data['expected']=len(keys)
    out.write_text('const proxies='+json.dumps(data,separators=(',',':')).replace('<','\\u003c')+'\n')

if __name__=='__main__':refresh(os.environ['SEC_USER_AGENT'],dt.datetime.now(ZoneInfo('America/New_York')).date())

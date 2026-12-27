"""Resolve a fixed technology watchlist to SEC identifiers. No key or third-party feed."""
import json
from pathlib import Path
GROUPS = [
'COHR AAOI POET IPGP LASR MTSI FN',
'NVDA AMD INTC QCOM AVGO MU TXN ADI MRVL MCHP NXPI ON MPWR SWKS QRVO ALGM CRUS SLAB SITM DIOD RMBS AMBA LSCC SYNA POWI SMTC PI NVTS AOSL ACLS KLAC LRCX AMAT TER ENTG MKSI CAMT FORM AEIS COHU ICHR UCTT VECO PLAB KLIC AMKR GFS WOLF MXL INDI SOUN ARM',
'DELL HPE SMCI PSTG STX WDC NTAP ANET VRT CRWV APLD IREN CIFR CORZ NBIS DLR EQIX IBM HPQ SNOW AI PLTR PATH BBAI',
'MSFT AMZN GOOGL ORCL NET DDOG MDB ESTC CFLT AKAM FSLY DOCN GTLB FROG DT NTNX TDC DBX BOX RBRK',
'PANW CRWD FTNT ZS OKTA S TENB RPD QLYS VRNS CYBR GEN CHKP RDWR VRNT FFIV TLS SAIL',
'CRM NOW ADBE INTU WDAY HUBS ADSK SNPS CDNS PTC TEAM APPF PAYC PCTY DAY ADP PAYX BRZE DOCU VEEV ZM TWLO RNG ZI ASAN MNDY BL NICE MANH GWRE TYL PEGA APPN QTWO ALKT WK WIX APP U DUOL KVYO PRGS BSY ROP SSNC FICO CWAN NCNO PCOR ALTR AI PATH DSGX FIVN IOT INTA FRSH BILL BLKB TOST',
'ISRG SYM ROK ZBRA CGNX TRMB HON TSLA RIVN MBLY AUR SERV OUST LAZR INVZ AEVA ARBE RR AVAV KTOS TER',
'V MA AXP PYPL XYZ AFRM UPST COIN HOOD SOFI FI FIS GPN CPAY FOUR WEX PAYO FLYW RELY DLO MQ LC IBKR LMND ROOT HIPO PAGS STNE NU MELI WU EEFT GDOT CRCL GLBE',
'TDOC DOCS HIMS TEM GH EXAS ILMN DXCM TNDM RXRX VCYT SDGR OMCL HQY EHTH OSCR ALHC CERT EVH ABCL NTRA PACB TXG',
'CSCO LITE CIEN CALX ADTN VIAV EXTR COMM MSI NOK ERIC T VZ TMUS CHTR CMCSA GSAT IRDM VSAT ASTS SATS UIS UI HPE CSCO KEYS ZM',
'ETN GEV PWR NVT CEG VST NRG FSLR ENPH SEDG FLNC BE PLUG STEM SHLS RUN GNRC TT CARR MOD JCI BELFB VICR BDC HUBB',
'META AAPL NFLX DASH ABNB BKNG EXPE TRIP EBAY ETSY CHWY SHOP W CART LYFT RBLX SNAP PINS RDDT ROKU TTD MGNI CARG CVNA ZG RDFN RKT YELP MTCH BMBL GRND SPOT DUOL EB TOST SE PDD BABA JD BIDU UBER'
]
def resolve(entries,original):
    tags={sym:i for i,g in reversed(list(enumerate(GROUPS))) for sym in g.split()}
    result={}
    for entry in entries.values():
        sym=entry['ticker']
        if sym not in tags:continue
        cik=int(entry['cik_str'])
        result[cik]=[original.get(cik,entry['title']),tags[sym],sym]
    for cik,name in original.items():result.setdefault(cik,[name,-1,''])
    return result
def load(agent,request,original):
    path=Path(__file__).parent/'site'/'coverage.js'
    if path.exists():
        return {int(k):v for k,v in json.loads(path.read_text().split('=',1)[1]).items()}
    raw,_=request('https://www.sec.gov/files/company_tickers.json',agent)
    companies=resolve(json.loads(raw),original)
    if len(companies)<200:raise ValueError('Incomplete ticker mapping')
    path.write_text('const universe='+json.dumps(companies,separators=(',',':')).replace('<','\\u003c')+'\n')
    return companies

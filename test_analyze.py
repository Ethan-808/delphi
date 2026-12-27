import unittest
from analyze import clean,extract,jobs
class TestNLP(unittest.TestCase):
    def test_terms(self):
        result=extract(clean('<style>gpu</style><ix:hidden>GPU</ix:hidden>Our definitive agreement to acquire a cloud security provider for $14 billion in cash. The acquisition will strengthen zero trust. '+(' context '*70)))
        self.assertEqual(result['amounts'],['$14 billion'])
        self.assertEqual(result['hits'],{'4':2})
        self.assertEqual(result['context'],'Strategic language')
    def test_no_intent(self):
        r=extract('Our revenue was $15 billion. '+'hybrid cloud '*40)
        self.assertNotIn('cue',r)
        self.assertEqual(r['hits']['3'],40)
    def test_jobs(self):
        self.assertEqual(sum(j['kind']=='reviewed' for j in jobs()),33)
        for j in jobs():self.assertFalse(j['form'].endswith('/A'))
    def test_archive(self):
        from analyze import submission_rows
        from universe import resolve
        sample=dict(form=['8-K','8-K','8-K'],items=['1.01, 2.01','1.01','12.01'],filingDate=['2025-11-01']*3,accessionNumber=['0000000001-25-000010']*3)
        rows=list(submission_rows(1,'Example',sample))
        self.assertEqual(len(rows),1)
        self.assertEqual(rows[0]['path'],'1/000000000125000010/0000000001-25-000010.txt')
        self.assertEqual(resolve({'1':dict(ticker='AMD',title='Example',cik_str=1)},{1:'AMD'})[1],['AMD',1,'AMD'])

    def test_proxy_source(self):
        from proxies import extract_proxies,quarter_dates
        import datetime
        today=datetime.date(2026,2,1)
        self.assertEqual(list(quarter_dates(today))[-1],'2026/QTR1')
        text='CIK|Company Name|Form Type|Date Filed|Filename\n'
        for form in ('DEFM14A','PREM14A','DEF 14A'):
            text+=f'10|Test|{form}|2025-04-01|edgar/data/10/0000000010-25-000123.txt\n'
        self.assertEqual(len(extract_proxies(text,today)),1)

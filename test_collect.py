import unittest, tempfile
from unittest.mock import patch
from pathlib import Path
import collect as c
header='CIK|Company Name|Form Type|Date Filed|Filename\n'
def row(form,n,cik=2488):
    return f'{cik}|Example|{form}|2025-05-02|edgar/data/{cik}/0000002488-25-{n:06}.txt\n'
class Collector(unittest.TestCase):
    def test_filter(self):
        sample=header+row('S-1',1)+row('S-4/A',2)+row('8-K',3)+row('8-K',4,999)+row('10-K',5)
        result=list(c.parse(sample,'2025-05-01','2025-05-03'))
        self.assertEqual(len(result),3)
        self.assertEqual(len(c.merge(result,result)),3)
        self.assertEqual(list(c.parse(sample,'2025-05-03','2025-05-05')),[])
    def test_snapshot(self):
        with tempfile.TemporaryDirectory() as folder,patch.object(c,'DEST',Path(folder)/'filings.js'):
            c.DEST.write_text('const inbox={"records":[],"through":null}')
            with patch.object(c,'get',return_value=header+row('S-4',3)):
                for _ in range(2):c.refresh('Test demo@example.org',c.dt.date(2025,5,15))
            saved=c.DEST.read_text()
            self.assertEqual(saved.count('S-4'),1)
            with patch.object(c,'get',return_value='error page'),self.assertRaises(ValueError):
                c.refresh('Test demo@example.org',c.dt.date(2025,5,16))
            self.assertEqual(c.DEST.read_text(),saved)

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
        self.assertEqual(sum(j['kind']=='reviewed' for j in jobs()),19)
        for j in jobs():self.assertFalse(j['form'].endswith('/A'))

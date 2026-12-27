import unittest
from annual import excerpts
class TestAnnual(unittest.TestCase):
    def test_sections(self):
        block='<div>Example filler. </div>'*130
        raw='Item 1. Business Item 1A. Risk Factors Item 1B. Item 1. Business <p>We are a manufacturer of custom processors used in cloud data centers.</p><p>Our products include networking cards and low power embedded chips.</p><p>We derive our revenue primarily from sales of integrated circuits.</p>'+block+'Item 1A. Risk Factors <p>Our dependence on a single supplier could delay customer deliveries.</p>'+block+'Item 1B.'
        self.assertEqual(set(excerpts(raw)),{'overview','products','model','risk'})
        self.assertFalse(excerpts('Missing sections'))
    def test_false_matches(self):
        result=excerpts('<p>Competitors pursuing this model also earn revenue from services integrated with the hardware.</p>')
        self.assertNotIn('model',result)

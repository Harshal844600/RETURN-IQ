import unittest
import sys
import os

# Add parent directory to path so we can import classifier
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from classifier import rule_based_classify

class TestClassifier(unittest.TestCase):
    def test_rule_based_sizing(self):
        result = rule_based_classify("changed_mind", "It runs way too small and tight. Size chart is off.")
        self.assertEqual(result["true_reason_category"], "sizing_fit_issue")
        self.assertEqual(result["true_reason_subcategory"], "runs_small")
        self.assertTrue(result["is_sizing_issue"])
        self.assertIn("small", result["extracted_keywords"])

    def test_rule_based_defect(self):
        result = rule_based_classify("changed_mind", "The zipper broke off the very first time I wore it.")
        self.assertEqual(result["true_reason_category"], "defective_or_damaged")
        self.assertEqual(result["true_reason_subcategory"], "broken_or_torn")
        self.assertTrue(result["is_quality_defect"])

    def test_rule_based_description_mismatch(self):
        result = rule_based_classify("changed_mind", "Color is much darker in person than in the photo shown on description.")
        self.assertEqual(result["true_reason_category"], "not_as_described")
        self.assertTrue(result["is_expectation_mismatch"])

    def test_rule_based_cheaper_elsewhere(self):
        result = rule_based_classify("changed_mind", "Found it cheaper on Amazon.")
        self.assertEqual(result["true_reason_category"], "found_cheaper_elsewhere")

    def test_rule_based_late_delivery(self):
        result = rule_based_classify("changed_mind", "Shipping took two weeks and it arrived late after the event.")
        self.assertEqual(result["true_reason_category"], "late_delivery")
        self.assertTrue(result["is_shipping_issue"])

    def test_rule_based_fallback_to_stated(self):
        result = rule_based_classify("sizing_fit_issue", "")
        self.assertEqual(result["true_reason_category"], "sizing_fit_issue")

if __name__ == '__main__':
    unittest.main()

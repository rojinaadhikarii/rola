import unittest

from server import Product, Request, recommend


class RecommendationTests(unittest.TestCase):
    def test_dry_skin_and_budget(self):
        result = recommend(Request(prompt="Dry skin, glowing everyday look, at most 40", products=[]))
        self.assertEqual(result["skin"], "dry")
        self.assertIn("$40", result["keywords"])
        self.assertIn("glow", result["tip"])

    def test_ranking(self):
        def product(name, tags, rating=0, saved=False):
            return Product(id=name, tags=tags, rating=rating, saved=saved, preference=0, penalty=0)
        products = [product("neutral", []), product("glow", ["dewy"]),
                    product("saved", [], saved=True), product("avoid", ["dewy"], -1)]
        scores = recommend(Request(prompt="everyday look", skin="dry", products=products))["scores"]
        self.assertGreater(scores["glow"], scores["neutral"])
        self.assertGreater(scores["saved"], scores["neutral"])
        self.assertLess(scores["avoid"], scores["neutral"])

    def test_negation(self):
        result = recommend(Request(prompt="without glass skin", products=[]))
        self.assertIn("avoid dewy", result["keywords"])
        self.assertEqual(result["tip"], "")

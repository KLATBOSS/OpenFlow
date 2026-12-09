"""Validate the published practice bank using the Python standard library."""
import json
import shutil
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

CONTENT = Path(__file__).resolve().parents[1] / "content"


class CatalogTest(unittest.TestCase):
    def test_content_contract(self):
        ids = set()
        for name, track in [("dsa", "DSA"), ("aptitude", "Aptitude"), ("cs", "CS fundamentals")]:
            questions = json.loads((CONTENT / f"{name}.json").read_text(encoding="utf-8"))
            self.assertGreaterEqual(len(questions), 3)
            for q in questions:
                with self.subTest(id=q["id"]):
                    self.assertTrue(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", q["id"]))
                    self.assertNotIn(q["id"], ids)
                    ids.add(q["id"])
                    self.assertEqual(q["track"], track)
                    for field in ["title", "topic", "prompt", "explanation"]:
                        self.assertTrue(q[field].strip())
                    if name == "dsa":
                        self.assertIn(q["level"], ["Easy", "Medium", "Hard"])
                        for field in ["code", "hint", "complexity"]:
                            self.assertTrue(q[field].strip())
                        self.assertGreaterEqual(len(q["examples"]), 2)
                    else:
                        self.assertEqual(len(q["options"]), 4)
                        self.assertEqual(len(set(q["options"])), 4)
                        self.assertTrue(all(option.strip() for option in q["options"]))
                        self.assertIs(type(q["answer"]), int)
                        self.assertIn(q["answer"], range(4))

    def test_reference_solutions(self):
        harness = """
import json, sys
for args, expected in json.load(sys.stdin):
    actual = solve(*args)
    if actual != expected or type(actual) is not type(expected):
        raise AssertionError(f"{args!r}: expected {expected!r}, got {actual!r}")
"""
        for q in json.loads((CONTENT / "dsa.json").read_text(encoding="utf-8")):
            with self.subTest(id=q["id"]):
                subprocess.run([sys.executable, "-I", "-c", q["code"] + "\n" + harness],
                               input=json.dumps(q["examples"]), text=True, check=True, timeout=5)

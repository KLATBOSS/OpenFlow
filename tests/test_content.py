"""Validate the published practice bank using the Python standard library."""
import json
import sqlite3
from pathlib import Path
import re
import subprocess
import sys
import unittest

CONTENT = Path(__file__).resolve().parents[1] / "content"

# Query-writing entries carry their own fixture instead of four options.
SQL_FIELDS = ["schema", "rows", "referenceSql", "explanation"]


def is_sql(question):
    return question.get("format") == "sql"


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
                    elif is_sql(q):
                        for field in SQL_FIELDS:
                            self.assertTrue(q[field].strip(), field)
                        self.assertNotIn("options", q)
                        self.assertNotIn("answer", q)
                        self.assertGreaterEqual(len(q["columns"]), 1)
                        self.assertGreaterEqual(len(q["expected"]), 1)
                        self.assertLessEqual(len(q["expected"]), 5)
                        for row in q["expected"]:
                            self.assertEqual(len(row), len(q["columns"]))
                        # A fixture with no rows would make any query trivially correct.
                        self.assertIn("INSERT", q["rows"].upper())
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

    def test_sql_exercises_run_against_their_fixture(self):
        """Every published SQL query must actually produce the published rows.

        The fixture is built in memory from the schema and sample rows, then the
        reference query runs against it. A mismatch means the exercise cannot be
        solved as written, which is worse than a typo in an explanation.
        """
        questions = json.loads((CONTENT / "cs.json").read_text(encoding="utf-8"))
        sql_questions = [q for q in questions if is_sql(q)]
        self.assertGreaterEqual(len(sql_questions), 2)

        for q in sql_questions:
            with self.subTest(id=q["id"]):
                conn = sqlite3.connect(":memory:")
                try:
                    conn.executescript(q["schema"])
                    conn.executescript(q["rows"])
                    cursor = conn.execute(q["referenceSql"])
                    actual = [list(row) for row in cursor.fetchall()]
                finally:
                    conn.close()
                self.assertEqual(actual, q["expected"])

    def test_sql_fixtures_cover_a_missing_value(self):
        """The bank is supposed to include a NULL and an unmatched row."""
        questions = json.loads((CONTENT / "cs.json").read_text(encoding="utf-8"))
        sql_questions = [q for q in questions if is_sql(q)]
        fixtures = " ".join(q["rows"] for q in sql_questions).upper()
        self.assertIn("NULL", fixtures, "expected at least one NULL in a fixture")

        # An unmatched row means a customer row with no corresponding order.
        unmatched = [
            q for q in sql_questions
            if "left join" in q["referenceSql"].lower() or "not exists" in q["referenceSql"].lower()
        ]
        self.assertTrue(unmatched, "expected a query that has to handle an unmatched row")


if __name__ == "__main__":
    unittest.main()

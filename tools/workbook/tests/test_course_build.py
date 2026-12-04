import sys
import unittest
import copy
import json
import tempfile
from unittest.mock import patch
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_course import Fragment, validate_content, chapter_page, private_page, catalog
import build_course
import build_onedrive_reader

CHAPTER = {
    "id": "ch01", "number": 1, "tier": "T1 Essentials", "context": "Foundations",
    "title": "A chapter", "hours": "0.5", "tags": ["HMI"], "prerequisites": [],
    "topics": [{"id": "ch01-t01"}],
}
SOURCES = {"test": {"title": "Documentation", "url": "https://example.com/doc", "version": "1.8", "status": "reviewed-documentation"}}
PUBLIC = '''<section data-topic="ch01-t01" data-title="First idea" data-kind="concept" data-objective="Explain cause and effect" data-sources="test">
<article class="slide" id="ch01-t01-s01"><h2>One idea</h2><p class="claim">A source value changes a displayed value through a configured connection. The screen is not the source of the process value.</p><figure data-scene="2x1"><ul data-actors><li data-id="src" data-at="1,1" data-shape="node" data-value="40">Source <em>Tank1.Level</em></li><li data-id="ui" data-at="2,1" data-shape="screen">Display</li></ul><ul data-wires><li data-from="src" data-to="ui">link</li></ul><ol data-steps><li data-act="set src 42">Source changes</li><li data-act="flow src ui 42; set ui 42">Display follows</li></ol><figcaption>Follow the value.</figcaption></figure><p class="takeaway">Check the direction.</p></article></section>'''
PRIVATE = '''<section data-slide="ch01-t01-s01"><h3>Teach</h3><p>PRIVATE_SENTINEL_7924: Ask the learner to distinguish the source from its display. Explain the configured direction of the connection using a tank level and a gauge. Predict what changes when the source changes, then demonstrate.</p></section>'''
SECOND = CHAPTER | {"id": "ch02", "number": 2, "title": "Second chapter", "prerequisites": ["ch01"], "topics": [{"id": "ch02-t01"}]}


def scene_errors(old, new):
    try:
        validate_content(CHAPTER, PUBLIC.replace(old, new, 1), PRIVATE, SOURCES)
    except ValueError as error:
        return str(error)
    return ""


class BuildTests(unittest.TestCase):
    def test_public_and_private_generation_are_separate(self):
        topics, notes = validate_content(CHAPTER, PUBLIC, PRIVATE, SOURCES)
        public = chapter_page(CHAPTER, topics, [CHAPTER], SOURCES)
        companion = private_page(CHAPTER, topics, notes)
        self.assertNotIn("PRIVATE_SENTINEL_7924", public)
        self.assertIn("PRIVATE_SENTINEL_7924", companion)
        self.assertNotIn("PRIVATE_SENTINEL_7924", catalog([CHAPTER]))
        self.assertIn('id="ch01-t01-s01"', public)

    def test_orphan_notes_and_missing_concept_scene_are_rejected(self):
        legacy = PUBLIC.replace('<figure data-scene="2x1">', '<figure data-scene="2x1" data-visual="steps">')
        static = PUBLIC.split("<figure")[0] + '<figure><ol><li>Source changes</li></ol><figcaption>Static.</figcaption></figure><p class="takeaway">Check the direction.</p></article></section>'
        for content, notes in ((PUBLIC, PRIVATE.replace("ch01-t01-s01", "ch01-t01-s02")),
                               (PUBLIC.replace("figure", "div"), PRIVATE), (legacy, PRIVATE), (static, PRIVATE)):
            with self.subTest(content=content), self.assertRaises(ValueError):
                validate_content(CHAPTER, content, notes, SOURCES)

    def test_invalid_scenes_are_rejected(self):
        cases = {
            "unknown verb": ('data-act="set src 42"', 'data-act="jump src"'),
            "unknown actor": ('data-act="set src 42"', 'data-act="glow pump"'),
            "missing wire": ('<ul data-wires><li data-from="src" data-to="ui">link</li></ul>', ""),
            "outside grid": ('data-at="2,1"', 'data-at="3,1"'),
            "overlap": ('data-at="2,1"', 'data-at="1,1"'),
            "unknown shape": ('data-shape="screen"', 'data-shape="robot"'),
            "long text": ('set src 42', 'set src ' + "x" * 19),
            "one step": ('<li data-act="set src 42">Source changes</li>', ""),
            "unknown demo": ('data-scene="2x1"', 'data-scene="2x1" data-demo="rocket"'),
            "bad grid": ('data-scene="2x1"', 'data-scene="7x1"'),
            "child order": ('<figcaption>Follow the value.</figcaption>', ""),
        }
        for name, (old, new) in cases.items():
            with self.subTest(name):
                self.assertIn(old, PUBLIC)
                self.assertTrue(scene_errors(old, new))
        self.assertEqual(scene_errors("", ""), "")

    def test_prerequisite_dialog_has_one_button_and_new_tab_links(self):
        topics, _ = validate_content(CHAPTER, PUBLIC, PRIVATE, SOURCES)
        first = chapter_page(CHAPTER, topics, [CHAPTER, SECOND], SOURCES)
        second = chapter_page(SECOND, topics, [CHAPTER, SECOND], SOURCES)
        self.assertNotIn("<dialog class=\"prerequisites\"", first)
        dialog = second.split('<dialog class="prerequisites"', 1)[1].split("</dialog>", 1)[0]
        self.assertEqual(dialog.count("<button"), 1)
        self.assertIn(">I understand</button>", dialog)
        self.assertIn('href="ch01.html" target="_blank" rel="noopener"', dialog)
        home = catalog([CHAPTER, SECOND])
        self.assertIn('href="chapters/ch01.html" target="_blank" rel="noopener"', home)
        self.assertIn("1 topic &middot;", home)

    def test_wrong_identity_and_unregistered_sources_fail(self):
        for old, new in (("ch01-t01", "ch01-t02"), ('data-sources="test"', 'data-sources="unknown"')):
            with self.subTest(old=old), self.assertRaises(ValueError):
                validate_content(CHAPTER, PUBLIC.replace(old, new), PRIVATE, SOURCES)

    def test_no_scripts_event_handlers_or_unclosed_markup(self):
        for content in ('<script>alert(1)</script>', '<p onclick="alert(1)">bad</p>', '<p>open', '<a href="javascript:bad()">bad</a>'):
            with self.subTest(content=content), self.assertRaises(ValueError):
                Fragment(content)

    def test_encoded_code_and_attributes_roundtrip(self):
        fragment = Fragment('<pre><code>Get&lt;Folder&gt;("Model")</code></pre><p title="a &amp; b">C#</p>')
        self.assertIn('Get&lt;Folder&gt;', fragment.root.render())
        self.assertIn('title="a &amp; b"', fragment.root.render())

    def test_complete_generation_is_deterministic_and_never_indexes_notes(self):
        chapter = copy.deepcopy(CHAPTER)
        chapter["topics"][0].update(fingerprint="fixture-fingerprint", subpoints=["Source and destination"], raw="Source and destination")
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name, content in {
                "course/curriculum.csv": "fixture",
                "course/en/chapters/ch01.html": PUBLIC,
                "course/en/notes/ch01.html": PRIVATE,
                "workbook/assets/course.css": "body {color: black;}",
            }.items():
                file = root.joinpath(*name.split("/"))
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text(content, encoding="utf-8")
            with patch.object(build_course, "ROOT", root), patch.object(build_course, "load_curriculum", return_value=[chapter]), patch.object(build_course, "sources_registry", return_value=SOURCES):
                outputs = build_course.build()
                self.assertEqual(outputs, build_course.build())
                search_data = outputs["workbook/assets/course-data.js"]
                self.assertIn("First idea", search_data)
                self.assertNotIn("configured connection", search_data)
                self.assertNotIn("workbook/assets/search-index.js", outputs)
                for path, text in outputs.items():
                    if path.startswith("workbook/"):
                        self.assertNotIn("PRIVATE_SENTINEL_7924", text, path)
                lock = json.loads(outputs["course/curriculum-lock.json"])
                lock[0]["topics"][0] = "reordered-or-replaced-topic"
                (root / "course" / "curriculum-lock.json").write_text(json.dumps(lock))
                with self.assertRaisesRegex(ValueError, "Curriculum identity changed"):
                    build_course.build()
            with patch.object(build_onedrive_reader, "ROOT", root), patch.object(build_onedrive_reader, "load_curriculum", return_value=[chapter]), patch.object(build_onedrive_reader, "sources_registry", return_value=SOURCES):
                reader = build_onedrive_reader.build()
                self.assertNotIn("PRIVATE_SENTINEL_7924", reader)
                self.assertNotIn("<script", reader)
                self.assertIn('id="ch01-t01-s01"', reader)


if __name__ == "__main__":
    unittest.main()

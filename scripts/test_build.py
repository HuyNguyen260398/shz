import base64
import hashlib
import io
import json
import re
from contextlib import redirect_stderr
import unittest

from build import ROOT, SITE, build, conversations, load, vocabulary


class LessonTests(unittest.TestCase):
    def test_vocabulary_edit_keeps_the_correct_example_and_recording(self):
        source = "01. TEST\n我 - wǒ - đại từ - tôi\n你 - nǐ - đại từ - bạn"
        examples = {"我": dict(z="我是学生。", py="Wǒ shì xuésheng.", v="Tôi là học sinh.")}
        with redirect_stderr(io.StringIO()):
            result = vocabulary(source.replace("tôi", "mình"), examples, {"我"})
        self.assertEqual(result["cards"][0]["vi"], "mình")
        self.assertEqual(result["cards"][0]["a"], "我")
        self.assertEqual(result["cards"][0]["z"], "我是学生。")
        self.assertNotIn("a", result["cards"][1])

    def test_invalid_vocabulary(self):
        for rows in ["我 - wǒ", "我 - wǒ - đại từ - tôi\n我 - wǒ - đại từ - mình"]:
            with self.assertRaises(ValueError), redirect_stderr(io.StringIO()):
                vocabulary("01. TEST\n" + rows, {}, set())

    def test_alternatives_and_slashes_in_vietnamese(self):
        text = "Hội thoại 1\n\nA: 你好！／您好！\nNǐ hǎo! / Nín hǎo!\nChào bạn! / Chào anh/chị!"
        lesson = conversations(text, {}, {"speech": {}, "pinyin": {}})[0]
        self.assertEqual(lesson["lines"][0]["c"][1]["v"], "Chào anh/chị!")
        with self.assertRaises(ValueError):
            conversations(text.splitlines()[0] + "\n\nA: 你好！\nNǐ hǎo!", {}, {})

    def test_service_worker_covers_every_page_file(self):
        generated = build()
        worker = generated[ROOT / "sw.js"]
        shell = json.loads(re.search(r"const SHELL = (\{.*?\});", worker, re.S)[1])
        for name, expected in shell.items():
            path = ROOT / name
            content = generated[path].encode() if path in generated else path.read_bytes()
            self.assertEqual(expected, base64.b64encode(hashlib.sha256(content).digest()).decode())
        page = (SITE / "index.html").read_text(encoding="utf-8")
        for link in re.findall(r'(?:<script[^>]* src|<link[^>]* href)="([^"]+)"', page):
            self.assertIn((SITE / link).resolve().relative_to(ROOT).as_posix(), shell)
        manifest = load(ROOT / "manifest.webmanifest")
        for icon in manifest["icons"]:
            self.assertIn(icon["src"], shell)

    def test_site_references(self):
        generated = build()

        def bundle(name):
            content = generated[SITE / "data" / (name + ".js")]
            return json.loads(content.split(" = ", 1)[1].strip().removesuffix(";"))

        offline, art = bundle("offline"), bundle("hinh")
        for name in ("tu-vung", "hoi-thoai", "pinyin", "bai-nghe"):
            self.assertEqual(offline[name], load(SITE / "data" / (name + ".json")))
        for lesson in offline["hoi-thoai"]["out"]:
            for line in lesson["lines"]:
                for role in line["r"]:
                    self.assertIn(role, lesson["vai"])
                    self.assertIn(role, lesson["hinh"])
        for i, (_, tracks) in enumerate(offline["bai-nghe"]["D"], 1):
            for j, track in enumerate(tracks, 1):
                self.assertTrue((SITE / "nghe" / f"{i}-{j:02}.mp3").is_file())
                background, *people = offline["bai-nghe"]["PD"][track[0]]["canh"].split()
                self.assertIn(background, art["CANH"]["B"])
                for person in people:
                    self.assertIn(person, art["CANH"]["N"])

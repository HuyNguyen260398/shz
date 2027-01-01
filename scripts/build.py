"""Build the HSK 1 site data from UTF-8 lessons and SVGs. No third-party packages."""
import argparse
import base64
import hashlib
import json
import re
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "hsk1"
SOURCE = ROOT / "source/hsk1"


def read(path):
    return path.read_text(encoding="utf-8-sig").strip()


def load(path):
    return json.loads(read(path))


def blocks(text):
    return re.split(r"\n\s*\n", text.strip())


def vocabulary(text, examples, recordings):
    topics = ["Tất cả chủ đề"]
    cards, seen = [], set()
    for n, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or (n <= 2 and line.startswith(("TỪ VỰNG ", "Chữ Hán - "))):
            continue
        title = re.fullmatch(r"(\d+)\.\s+(.+)", line)
        if title:
            if int(title[1]) != len(topics):
                raise ValueError(f"tu-vung.txt:{n} – số chủ đề không liên tiếp")
            topics.append(f"{len(topics):02}. {title[2].capitalize()}")
            continue
        fields = [v.strip() for v in line.split(" - ", 3)]
        if len(topics) < 2 or len(fields) != 4 or not all(fields):
            raise ValueError(f"tu-vung.txt:{n} – cần chủ đề và đủ bốn trường")
        w, p, pos, vi = fields
        if w in seen:
            raise ValueError(f"tu-vung.txt:{n} – từ trùng {w}")
        seen.add(w)
        card = dict(g=len(topics) - 1, w=w, p=p, pos=pos, vi=vi)
        if w in examples:
            extra = examples[w]
            if not all(extra.get(k) for k in ("z", "py", "v")):
                raise ValueError(f"Ví dụ thiếu dữ liệu cho {w}")
            card.update({k: extra[k] for k in ("z", "py", "v", "l", "m") if k in extra})
        else:
            print(f"Chưa có ví dụ cho {w}", file=sys.stderr)
            card.update(z="", py="", v="")
        audio = re.sub(r"[ ？…]", "", w)
        if audio in recordings:
            card["a"] = audio
        cards.append(card)
    if not cards:
        raise ValueError("Không tìm thấy từ vựng")
    return dict(topics=topics, cards=cards)


def readings(rows, spoken):
    if len(rows) != 3 or not all(rows):
        raise ValueError(f"Cần đủ ba dòng chữ Hán, pinyin và nghĩa: {rows}")
    z, p, v = rows
    p = spoken["pinyin"].get(p, p)
    if "（不）" in z and "(bú)" in p and "(không)" in v:
        columns = [
            [s.replace(token, "").replace("  ", " "), s.replace(token, token[1:-1])]
            for s, token in zip((z, p, v), ("（不）", "(bú)", "(không)"))
        ]
    else:
        columns = [z.split("／"), p.split(" / "), v.split(" / ")]
    if len({len(col) for col in columns}) != 1:
        raise ValueError(f"Số cách nói không khớp: {z}")
    out = []
    for han, py, vi in zip(*columns):
        c = dict(z=han.strip(), p=py.strip(), v=vi.strip())
        if not all(c.values()):
            raise ValueError(f"Cách nói trống: {z}")
        if c["z"] in spoken["speech"]:
            c["s"] = spoken["speech"][c["z"]]
        out.append(c)
    return out


def conversations(text, roles, spoken):
    sections = re.split(r"(?m)^Hội thoại (\d+)[ \t]*$", text)
    if sections[0].strip() or len(sections) < 3:
        raise ValueError("Thiếu tiêu đề Hội thoại 1")
    result = []
    for key, body in zip(sections[1::2], sections[2::2]):
        if int(key) != len(result) + 1:
            raise ValueError(f"Số hội thoại không liên tiếp: {key}")
        scene = dict(so=int(key), ten=f"Hội thoại {key}", vai={}, hinh={}, lines=[], ghi=[])
        scene.update(roles.get(key, {}))
        scene["vai"], scene["hinh"] = dict(scene["vai"]), dict(scene["hinh"])
        note = alternative = None
        for block in blocks(body):
            rows = block.splitlines()
            if block.startswith("Ghi chú: "):
                scene["ghi"].append({"t": block.removeprefix("Ghi chú: ")})
            elif block.startswith("Câu chào "):
                note = block
            elif note:
                scene["ghi"].append(dict(t=note, **readings(rows, spoken)[0]))
                note = None
            elif block.startswith("A là ") and "B là " in block:
                continue  # Display names and portraits come from vai.json.
            elif block.startswith("Cách trả lời khi "):
                alternative = block.removeprefix("Cách trả lời ")
            else:
                role, sep, rows[0] = rows[0].partition(": ")
                if not sep or not re.fullmatch("[A-Z]", role):
                    raise ValueError(f"Hội thoại {key} – sai định dạng: {block[:80]}")
                scene["vai"].setdefault(role, f"Bạn {role}")
                scene["hinh"].setdefault(role, "boyA")
                choices = readings(rows, spoken)
                if alternative:
                    target = next((line for line in reversed(scene["lines"]) if line["r"] == role), None)
                    if not target:
                        raise ValueError(f"Hội thoại {key} – thiếu câu gốc cho vai {role}")
                    choices[0]["note"] = alternative[0].upper() + alternative[1:]
                    target["c"].extend(choices)
                    alternative = None
                else:
                    scene["lines"].append(dict(r=role, c=choices))
        if note or alternative or not scene["lines"]:
            raise ValueError(f"Hội thoại {key} chưa đầy đủ")
        result.append(scene)
    return result


def scenarios(text, config, index, spoken):
    scenes, notes = [], []
    for block in blocks(text):
        if block.lower().startswith(("luyện đổi vai", "từ và cụm từ ôn tập")):
            break
        rows = block.splitlines()
        title = re.fullmatch(r"(\d+)\. (.+)", rows[0])
        if title:
            number = len(scenes) + 1
            if number != int(title[1]) or number > len(config["scenes"]):
                raise ValueError(f"{config['file']} – kiểm tra cảnh {title[1]}")
            meta = config["scenes"][number - 1].copy()
            aliases = meta.pop("aliases", {})
            scene = dict(so=number, kb=index, ten=title[2], lines=[], ghi=notes, **meta)
            scenes.append(scene)
            notes = []
            roles = {name: {"r": key} for key, name in scene["vai"].items()}
            roles.update(aliases)
        elif block.startswith(("(", "Bối cảnh: ")):
            entry = {"t": block[1:-1] if block.startswith("(") else block.removeprefix("Bối cảnh: ")}
            if scenes:
                if scene["lines"]:
                    entry["i"] = len(scene["lines"])
                scene["ghi"].append(entry)
            else:
                notes.append(entry)
        elif scenes:
            name, sep, rows[0] = rows[0].partition(": ")
            if not sep or name not in roles:
                raise ValueError(f"{config['file']} – kiểm tra vai {name}")
            scene["lines"].append(dict(**roles[name], c=readings(rows, spoken)))
    if len(scenes) != len(config["scenes"]) or any(not s["lines"] for s in scenes):
        raise ValueError(f"{config['file']} – thiếu cảnh hoặc lời thoại")
    return scenes


def images(folder):
    out = {}
    for path in sorted((SITE / "images" / folder).glob("*.svg")):
        svg = read(path)
        ET.fromstring(svg)
        out[path.stem] = svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg', 1)
    return out


def service_worker(generated):
    """Fill source/sw.js with the hashes that tell installed apps what has changed."""
    files = [ROOT / "index.html", ROOT / "manifest.webmanifest", SITE / "index.html"]
    files += sorted((ROOT / "logo").glob("*.*")) + sorted((SITE / "css").glob("*.css"))
    files += sorted((SITE / "js").glob("*.js")) + [SITE / "data/hinh.js"]
    files += [SITE / "data" / (name + ".json") for name in ("tu-vung", "hoi-thoai", "pinyin", "bai-nghe")]
    shell = {}
    for path in files:
        if path.name == "chia-se.png" or path.name.startswith("."):
            continue  # The link preview picture is only for chat apps.
        content = generated[path].encode() if path in generated else path.read_bytes()
        shell[path.relative_to(ROOT).as_posix()] = base64.b64encode(hashlib.sha256(content).digest()).decode()
    audio = {}
    for folder in ("am", "tu", "nghe"):
        digest = hashlib.sha256()
        for path in sorted((SITE / folder).glob("*.mp3")):
            digest.update(path.name.encode() + b"\0" + hashlib.sha256(path.read_bytes()).digest())
        audio[folder] = digest.hexdigest()[:12]
    text = read(ROOT / "source/sw.js")
    for token, value in (("__SHELL__", shell), ("__AUDIO__", audio)):
        text = text.replace(token, json.dumps(value, indent=2, ensure_ascii=False))
    return text + "\n"


def build():
    recordings = {p.stem for p in (SITE / "tu").glob("*.mp3")}
    vocab = vocabulary(read(SITE / "tu-vung.txt"), load(SOURCE / "vi-du.json"), recordings)
    spoken = load(SOURCE / "phat-am.json")
    lessons = conversations(read(SITE / "hoi-thoai.txt"), load(SOURCE / "vai.json"), spoken)
    scripts = load(SOURCE / "kich-ban.json")
    for i, config in enumerate(scripts):
        text = read(ROOT / "hội thoại" / config["file"])
        lessons.extend(scenarios(text, config, i, spoken))

    talk = {"out": lessons, "kb": [s["title"] for s in scripts]}
    pictures = images("tu-vung")
    faces = images("nhan-vat")
    backgrounds = {"N": {}, "B": {}}
    for key, svg in images("bai-nghe").items():
        group, name = key.split("-", 1)
        backgrounds[group][name] = svg.split(">", 1)[1].removesuffix("</svg>")
    for c in vocab["cards"]:
        if c["w"] not in pictures:
            print(f"Chưa có hình cho {c['w']}", file=sys.stderr)
    for scene in lessons:
        for role, name in scene["hinh"].items():
            if name not in faces and name + role not in faces:
                raise ValueError(f"Thiếu hình {name} cho vai {role}")
    art = dict(cards=pictures, face=faces, CANH=backgrounds)
    data = {"tu-vung": vocab, "hoi-thoai": talk}
    output = {name + ".json": json.dumps(obj, indent=2, ensure_ascii=False) for name, obj in data.items()}
    for name in ("pinyin", "bai-nghe"):
        data[name] = load(SITE / "data" / (name + ".json"))
    # A single graphics bundle keeps the embedded SVG fonts and avoids hundreds of requests.
    for name, variable, obj in [("hinh", "HSK_IMAGES", art), ("offline", "HSK_OFFLINE", data)]:
        packed = json.dumps(obj, ensure_ascii=False, indent=2)
        output[name + ".js"] = f"// Generated by scripts/build.py\nwindow.{variable} = {packed};"
    generated = {SITE / "data" / name: content + "\n" for name, content in output.items()}
    generated[ROOT / "sw.js"] = service_worker(generated)
    return generated


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Check generated files without writing")
    args = parser.parse_args()
    for path, content in build().items():
        if args.check:
            if not path.exists() or path.read_bytes() != content.encode():
                sys.exit(f"{path.name} chưa cập nhật. Chạy python3 scripts/build.py")
        else:
            path.write_bytes(content.encode())
        print(path.relative_to(ROOT))

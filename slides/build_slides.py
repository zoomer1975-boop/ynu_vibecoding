"""슬라이드 빌드 (FR-040, TD-006).

사용: python slides/build_slides.py [day1 sample ...]   (인자 없으면 slides/content/day*.yaml 전부)
입력: curriculum/curriculum.yaml + slides/content/<덱>.yaml
출력: slides/out/<덱>.pptx
종료 코드: 0 성공 · 1 내용 오류(빈 노트, 차시 순서·시간 불일치 등, 파일을 쓰지 않음)

content 파일 형식:
  day: 1                  # 커리큘럼 일차
  footer: "DAY 1"         # 꼬리말 앞부분(선택). 장마다 footer를 주면 "DAY 1 · <footer>"
  slides:
    - {layout: title, title, subtitle, day_label?, notes}
    - {layout: section, session: d1-s5, hours?, notes}   # 차시명·시간·목표는 curriculum.yaml에서 가져온다
    - {layout: bullets, title, message, bullets: [최대 3개], notes}
    - {layout: code, title, caption?, code, notes}
    - {layout: practice, title, prompt, checkpoint, guide, prompt_label?, notes}   # prompt_label: 입력 대상 도구 이름표
    - {layout: image, title, image(저장소 기준 경로), caption, notes}
    - {layout: warning, title, message, bullets: [최대 3개], mark?, notes}
dayN 덱은 그날의 모든 차시 section 장이 curriculum 순서대로 있어야 한다. 다른 덱(sample 등)은 순서만 맞으면 된다.
"""
import pathlib
import re
import sys

import yaml

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import layouts as L  # noqa: E402

ROOT = L.ROOT
CONTENT = ROOT / "slides" / "content"
OUT = ROOT / "slides" / "out"
REQUIRED = {
    "title": ["title", "subtitle"],
    "section": ["session"],
    "bullets": ["title", "message", "bullets"],
    "code": ["title", "code"],
    "practice": ["title", "prompt", "checkpoint", "guide"],
    "image": ["title", "image", "caption"],
    "warning": ["title", "message", "bullets"],
}


def load_sessions():
    data = yaml.safe_load((ROOT / "curriculum" / "curriculum.yaml").read_text(encoding="utf-8"))
    sessions = {}
    for day in data["days"]:
        for order, s in enumerate(day["sessions"]):
            sessions[s["id"]] = {**s, "day": day["day"], "order": order}
    return sessions


def validate(deck, spec, sessions):
    """내용 오류 목록을 돌려준다(빈 목록이면 통과)."""
    errors = []
    slides = spec.get("slides") or []
    if not slides:
        errors.append("slides가 비어 있습니다")
    seen = []
    for i, s in enumerate(slides, 1):
        layout = s.get("layout")
        if layout not in REQUIRED:
            errors.append(f"{i}장: 알 수 없는 layout '{layout}'")
            continue
        if not str(s.get("notes") or "").strip():
            errors.append(f"{i}장({layout}): 발표자 노트(notes)가 비어 있습니다")
        for key in REQUIRED[layout]:
            if not s.get(key):
                errors.append(f"{i}장({layout}): '{key}'가 없습니다")
        if layout in ("bullets", "warning") and len(s.get("bullets") or []) > 3:
            errors.append(f"{i}장({layout}): 글머리는 3개 이하여야 합니다")
        if layout == "image" and s.get("image") and not (ROOT / s["image"]).is_file():
            errors.append(f"{i}장(image): 이미지 파일이 없습니다 — {s['image']}")
        if layout == "section" and s.get("session"):
            sid = s["session"]
            cur = sessions.get(sid)
            if cur is None:
                errors.append(f"{i}장(section): curriculum에 없는 차시 '{sid}'")
                continue
            if "hours" in s and float(s["hours"]) != float(cur["hours"]):
                errors.append(f"{i}장(section): {sid} 시간 {s['hours']} ≠ curriculum {cur['hours']}")
            seen.append(sid)
            errors += [f"{i}장(section): {e}" for e in fit_section(cur)]
        errors += [f"{i}장({layout}): {e}" for e in fit_slide(s)]
    errors += check_section_order(deck, seen, sessions)
    return errors


def fit_section(cur):
    return L.fit_errors("section_title", cur["title"]) + L.fit_errors("goals", "\n".join("✓\t" + g for g in cur["goals"]))


def fit_slide(s):
    """글자 넘침 어림(layouts.FIT). 정확한 확인은 render.ps1 PNG로 한다."""
    layout, errs = s.get("layout"), []
    fields = {
        "title": [("cover_title", "title"), ("subtitle", "subtitle")],
        "bullets": [("title", "title"), ("message", "message")],
        "code": [("title", "title"), ("caption", "caption")],
        "practice": [("title", "title"), ("row", "checkpoint"), ("row", "guide")],
        "image": [("title", "title"), ("caption", "caption")],
        "warning": [("title", "title"), ("warn_message", "message")],
    }.get(layout, [])
    for kind, key in fields:
        if s.get(key):
            errs += L.fit_errors(kind, s[key])
    if layout == "practice" and s.get("prompt") and L.prompt_style(str(s["prompt"])) is None:
        errs.append(f"prompt 글이 길어 넘칠 수 있습니다(24pt 6줄 초과): {str(s['prompt'])[:30]!r}")
    if layout == "bullets":
        for b in s.get("bullets") or []:
            errs += L.fit_errors("bullet", b)
    if layout == "warning" and s.get("bullets"):
        errs += L.fit_errors("warn_bullets", "\n".join("•\t" + b for b in s["bullets"]))
    if layout == "code" and s.get("code"):
        lines = str(s["code"]).rstrip("\n").split("\n")
        if len(lines) > L.CODE_MAX_LINES:
            errs.append(f"코드가 {len(lines)}줄입니다(최대 {L.CODE_MAX_LINES}줄)")
        for line in lines:
            errs += L.fit_errors("code_line", line)
    return errs


def check_section_order(deck, seen, sessions):
    """section 장의 차시 순서를 curriculum과 맞춘다. check_slides.py도 같은 규칙을 쓴다."""
    errors = []
    m = re.fullmatch(r"day(\d+)", deck)
    if m:
        expected = [sid for sid, s in sessions.items() if s["day"] == int(m.group(1))]
        if seen != expected:
            errors.append(f"section 장 차시 순서가 curriculum과 다릅니다: {seen} ≠ {expected}")
    else:
        keys = [(sessions[sid]["day"], sessions[sid]["order"]) for sid in seen if sid in sessions]
        if keys != sorted(keys) or len(set(seen)) != len(seen):
            errors.append(f"section 장 차시 순서가 curriculum 순서가 아닙니다: {seen}")
    return errors


def build(deck, spec, sessions):
    prs = L.new_presentation()
    footer_head = spec.get("footer") or (f"DAY {spec['day']}" if spec.get("day") else deck)
    for s in spec["slides"]:
        kind, notes = s["layout"], s["notes"]
        footer = f"{footer_head} · {s['footer']}" if s.get("footer") else footer_head
        if kind == "title":
            L.title_slide(prs, s["title"], s["subtitle"], notes, s.get("day_label", ""))
        elif kind == "section":
            cur = sessions[s["session"]]
            footer = f"{footer_head} · {cur['title'].split('(')[0].strip()}"  # 꼬리말은 괄호 설명을 뺀다
            L.section_slide(prs, cur["id"], cur["title"], cur["hours"], cur["goals"], notes, footer)
        elif kind == "bullets":
            L.bullets_slide(prs, s["title"], s["message"], s["bullets"], notes, footer)
        elif kind == "code":
            L.code_slide(prs, s["title"], s["code"], notes, footer, s.get("caption", ""))
        elif kind == "practice":
            L.practice_slide(prs, s["title"], s["prompt"], s["checkpoint"], s["guide"], notes, footer,
                             s.get("prompt_label") or L.DEFAULT_PROMPT_LABEL)
        elif kind == "image":
            L.image_slide(prs, s["title"], s["image"], s["caption"], notes, footer)
        elif kind == "warning":
            L.warning_slide(prs, s["title"], s["message"], s["bullets"], notes, footer, s.get("mark", "🔒"))
    return prs


def main(argv):
    decks = argv or sorted(p.stem for p in CONTENT.glob("day*.yaml"))
    if not decks:
        print("[build] slides/content/day*.yaml 이 없습니다")
        return 1
    sessions = load_sessions()
    failed = False
    OUT.mkdir(parents=True, exist_ok=True)
    for deck in decks:
        path = CONTENT / f"{deck}.yaml"
        if not path.is_file():
            print(f"[build] {deck}: {path.relative_to(ROOT)} 이 없습니다")
            failed = True
            continue
        spec = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        errors = validate(deck, spec, sessions)
        if errors:
            failed = True
            for e in errors:
                print(f"[build] {deck}: {e}")
            print(f"[build] {deck}: FAIL — 파일을 만들지 않았습니다")
            continue
        out = OUT / f"{deck}.pptx"
        build(deck, spec, sessions).save(out)
        print(f"[build] {deck}: {len(spec['slides'])}장 → {out.relative_to(ROOT).as_posix()}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

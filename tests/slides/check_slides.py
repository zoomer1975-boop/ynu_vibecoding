"""unit(slides) 게이트: 슬라이드 덱 검사 (FR-040, FR-001, TD-006, DESIGN 시각 품질 기준).

사용: python tests/slides/check_slides.py                → slides/out/day*.pptx
      python tests/slides/check_slides.py --deck sample  → slides/out/sample.pptx (여러 번 줄 수 있음, 경로도 됨)
      python tests/slides/check_slides.py --dump         → 검사 대신 덱별 장 수와 section 장 목록을 JSON으로 출력
                                                           (tests/unit/consistency.test.mjs가 쓴다)
검사: 장 수 1 이상 · 발표자 노트 빈 장 0 · 글자 크기(본문 24pt, 코드 18pt 이상) · section 장 차시 순서·시간이 curriculum.yaml과 일치
      · dayN 덱: curriculum.yaml links.slides("dayN:<시작>-<끝>")가 실제 장 범위와 일치
      · code-* 도형(코드 장)에는 프롬프트·터미널 명령만: 함수·API 이름(FORBIDDEN_NAMES)과 SQL·JS·HTML·CSS 코드 모양(CODE_SHAPES)이 없다
        (NFR-009 수용 기준 3, PRD 추가 1)
        (시작 = 그 차시 section 장, 끝 = 다음 section 장 바로 앞, 마지막 차시는 덱 끝)
글자 크기 역할은 도형 이름 접두어로 정한다(slides/layouts.py): code-* 18pt · meta-*/logo-* 제외 · 그 밖 24pt.
종료 코드: 0 통과 · 1 문제 · 3 검사 대상 없음(통과 아님)
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "slides" / "out"
MIN_BODY_PT, MIN_CODE_PT = 24, 18

# NFR-009: 슬라이드 code 장 금지어. 가이드 검사(tests/unit/beginner.test.mjs FORBIDDEN_NAMES·FORBIDDEN_SQL)와 같은 목록을 유지한다.
FORBIDDEN_NAMES = [
    "isPlaceholderConfig", "isValidTodo", "onAuthStateChange", "signInWithOAuth", "signOut", "redirectTo",
    "location.origin", "auth.uid()", "security_invoker", "rowsecurity", "pg_tables", "user_metadata", "getSession",
    "insert(", ".from(",
    "drawLotto", "nextMolePosition", "hitMole", "isHit", "tick()", "game.status",
    "addEventListener", "getElementById", "setInterval", "clearInterval", "textContent", "isComposing", "trim()",
    "Math.random", "new Set(", "sort((", "createClient", ".eq(", ".select(", ".delete(", ".update(",
]
# 코드 모양(SQL·JS·HTML·CSS). 프롬프트(한국어 문장)·터미널 명령(git, claude, irm …)·URL은 걸리지 않는다.
CODE_SHAPES = [
    ("SQL 문", re.compile(r"\b(create|alter|drop)\s+(table|policy|view|function)\b", re.I)),
    ("SQL select", re.compile(r"\bselect\b[\s\S]{0,200}?\bfrom\b", re.I)),
    ("SQL insert", re.compile(r"\binsert\s+into\b", re.I)),
    ("SQL grant", re.compile(r"\bgrant\s+(select|insert|update|delete|all|usage)\b", re.I)),
    ("SQL RLS 문", re.compile(r"\benable\s+row\s+level\s+security\b", re.I)),
    ("SQL 정책 조건", re.compile(r"\b(using|with\s+check)\s*\(", re.I)),
    ("JS function", re.compile(r"\bfunction\s*\w*\s*\(")),
    ("JS 변수", re.compile(r"\b(const|let|var)\s+[\w{\[]")),
    ("JS =>", re.compile(r"=>")),
    ("JS await", re.compile(r"\bawait\s")),
    ("HTML 태그", re.compile(r"</?[a-zA-Z][a-zA-Z0-9-]*(\s[^<>]*)?/?>")),
    ("CSS·JS 줄 끝 { ; }", re.compile(r"[{;}]\s*$", re.M)),
]


def load_sessions():
    import yaml

    data = yaml.safe_load((ROOT / "curriculum" / "curriculum.yaml").read_text(encoding="utf-8"))
    sessions = {}
    for day in data["days"]:
        for order, s in enumerate(day["sessions"]):
            sessions[s["id"]] = {**s, "day": day["day"], "order": order}
    return sessions


def _shapes(shapes):
    for sh in shapes:
        if sh.shape_type == 6:  # 그룹
            yield from _shapes(sh.shapes)
        else:
            yield sh


def _min_pt(name):
    if name.startswith(("meta-", "logo-")):
        return None
    return MIN_CODE_PT if name.startswith("code-") else MIN_BODY_PT


def check_deck(path, sessions):
    """문제 목록을 돌려준다(빈 목록이면 통과)."""
    from pptx import Presentation

    path = pathlib.Path(path)
    prs = Presentation(path)
    problems = []
    if len(prs.slides) == 0:
        problems.append(f"{path.name}: 장이 없습니다")
    sections = []  # (장 번호, 차시 id, 제목, 시간 글자)
    for i, slide in enumerate(prs.slides, 1):
        notes = slide.notes_slide.notes_text_frame.text.strip() if slide.has_notes_slide else ""
        if not notes:
            problems.append(f"{path.name} {i}장: 발표자 노트가 비어 있습니다")
        sec = {}
        for sh in _shapes(slide.shapes):
            if sh.name.startswith("title-section:"):
                # 긴 차시명은 문단 안 줄바꿈(\v)으로 두 줄에 나눠 쓴다(layouts.section_title_lines) — 비교할 땐 한 칸으로
                sec["id"], sec["title"] = sh.name.split(":", 1)[1], sh.text_frame.text.replace("\v", " ").strip()
            elif sh.name == "body-hours":
                sec["hours"] = sh.text_frame.text.strip()
            if not sh.has_text_frame:
                continue
            if sh.name.startswith("code-"):
                problems += [f"{path.name} {i}장 '{sh.name}': {p}" for p in code_text_problems(sh.text_frame.text)]
            need = _min_pt(sh.name)
            if need is None:
                continue
            for p in sh.text_frame.paragraphs:
                for r in p.runs:
                    if not r.text.strip():
                        continue
                    size = r.font.size.pt if r.font.size is not None else None
                    if size is None:
                        problems.append(f"{path.name} {i}장 '{sh.name}': 글자 크기가 지정되지 않았습니다 — {r.text[:20]!r}")
                    elif size < need:
                        kind = "코드" if need == MIN_CODE_PT else "본문"
                        problems.append(f"{path.name} {i}장 '{sh.name}': {kind} {size:g}pt < {need}pt — {r.text[:20]!r}")
        if sec:
            sections.append((i, sec))
    problems += check_sections(path, sections, sessions)
    problems += check_links(path, sections, len(prs.slides), sessions)
    return problems


def code_text_problems(text):
    """code 장 글에서 금지 이름·코드 모양을 찾아 설명 목록으로 돌려준다(NFR-009)."""
    found = [f"금지 이름 {w}" for w in FORBIDDEN_NAMES if w in text]
    found += [f"코드 모양({label})" for label, rx in CODE_SHAPES if rx.search(text)]
    return found


def check_sections(path, sections, sessions):
    problems = []
    ids = []
    for i, sec in sections:
        sid = sec.get("id")
        cur = sessions.get(sid)
        if cur is None:
            problems.append(f"{path.name} {i}장: curriculum에 없는 차시 '{sid}'")
            continue
        ids.append(sid)
        if sec.get("title") != cur["title"]:
            problems.append(f"{path.name} {i}장: 차시명 '{sec.get('title')}' ≠ curriculum '{cur['title']}'")
        m = re.fullmatch(r"([\d.]+)시간", sec.get("hours", ""))
        if not m or float(m.group(1)) != float(cur["hours"]):
            problems.append(f"{path.name} {i}장: {sid} 시간 '{sec.get('hours')}' ≠ curriculum {cur['hours']}시간")
    m = re.fullmatch(r"day(\d+)", path.stem)
    if m:
        expected = [sid for sid, s in sessions.items() if s["day"] == int(m.group(1))]
        if ids != expected:
            problems.append(f"{path.name}: section 장 차시 순서가 curriculum과 다릅니다: {ids} ≠ {expected}")
    else:
        keys = [(sessions[s]["day"], sessions[s]["order"]) for s in ids]
        if keys != sorted(keys) or len(set(ids)) != len(ids):
            problems.append(f"{path.name}: section 장 차시 순서가 curriculum 순서가 아닙니다: {ids}")
    return problems


def check_links(path, sections, n_slides, sessions):
    """dayN 덱의 차시별 장 범위를 curriculum.yaml links.slides(정본)와 맞춘다."""
    if not re.fullmatch(r"day\d+", path.stem):
        return []
    problems = []
    starts = [(i, sec["id"]) for i, sec in sections if sec.get("id") in sessions]
    for k, (i, sid) in enumerate(starts):
        end = starts[k + 1][0] - 1 if k + 1 < len(starts) else n_slides
        want = f"{path.stem}:{i}-{end}"
        got = (sessions[sid].get("links") or {}).get("slides")
        if got != want:
            problems.append(f"{path.name} {i}장: {sid} links.slides '{got}' ≠ 실제 장 범위 '{want}' — curriculum.yaml을 고치세요")
    return problems


def dump_deck(path):
    """{"slides": 장 수, "sections": [{"slide", "id", "title", "hours"}]} — section 장 해석은 check_deck과 같다."""
    from pptx import Presentation

    prs = Presentation(path)
    sections = []
    for i, slide in enumerate(prs.slides, 1):
        sec = {}
        for sh in _shapes(slide.shapes):
            if sh.name.startswith("title-section:"):
                sec["id"], sec["title"] = sh.name.split(":", 1)[1], sh.text_frame.text.replace("\v", " ").strip()
            elif sh.name == "body-hours":
                sec["hours"] = sh.text_frame.text.strip()
        if sec:
            sections.append({"slide": i, **sec})
    return {"slides": len(prs.slides), "sections": sections}


def resolve(arg):
    p = pathlib.Path(arg)
    if p.suffix == ".pptx":
        return p if p.is_absolute() else ROOT / p
    return OUT / f"{arg}.pptx"


def main(argv):
    names = [argv[i + 1] for i, a in enumerate(argv) if a == "--deck" and i + 1 < len(argv)]
    decks = [resolve(n) for n in names] if names else sorted(OUT.glob("day*.pptx"))
    decks = [d for d in decks if d.is_file()]
    if not decks:
        target = ", ".join(names) if names else "slides/out/day*.pptx"
        print(f"[slides] NO_TARGETS — {target} 가 없습니다. 통과가 아닙니다.")
        return 3
    if "--dump" in argv:
        sys.stdout.reconfigure(encoding="utf-8")
        print(json.dumps({d.stem: dump_deck(d) for d in decks}, ensure_ascii=False))
        return 0
    sessions = load_sessions()
    problems = []
    for deck in decks:
        problems += check_deck(deck, sessions)
    for p in problems:
        print("[slides]", p)
    print("[slides]", "FAIL" if problems else "PASS", f"— 파일 {len(decks)}개: {', '.join(d.name for d in decks)}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

"""check_slides.py·build_slides.py 음성 확인 (FR-040, phase-06-task-01).

실행: .venv\\Scripts\\python.exe -m unittest discover -s tests/slides -v
"""
import copy
import pathlib
import sys
import tempfile
import unittest

from pptx.util import Pt

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(HERE), str(ROOT / "slides")]
import build_slides  # noqa: E402
import check_slides  # noqa: E402
import layouts as L  # noqa: E402

SESSIONS = check_slides.load_sessions()


def ok_deck():
    """검사를 통과해야 하는 최소 덱."""
    prs = L.new_presentation()
    L.title_slide(prs, "제목", "부제", "노트")
    L.bullets_slide(prs, "글머리", "핵심", ["하나", "둘"], "노트", "DAY 1")
    L.code_slide(prs, "코드", "# 터미널\nclaude --version\n로또 추첨기를 만들어 줘", "노트", "DAY 1")
    return prs


class CheckSlidesTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = pathlib.Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def save(self, prs, name="t.pptx"):
        path = self.dir / name
        prs.save(path)
        return path

    def test_ok_deck_passes(self):
        self.assertEqual(check_slides.check_deck(self.save(ok_deck()), SESSIONS), [])

    def test_empty_notes_fails(self):
        prs = ok_deck()
        prs.slides[1].notes_slide.notes_text_frame.text = "  "
        problems = check_slides.check_deck(self.save(prs), SESSIONS)
        self.assertTrue(any("2장: 발표자 노트가 비어" in p for p in problems), problems)

    def test_body_20pt_fails(self):
        prs = ok_deck()
        body = next(sh for sh in prs.slides[1].shapes if sh.name == "body-item-1")
        body.text_frame.paragraphs[0].runs[0].font.size = Pt(20)
        problems = check_slides.check_deck(self.save(prs), SESSIONS)
        self.assertTrue(any("본문 20pt < 24pt" in p for p in problems), problems)

    def test_code_16pt_fails_but_18pt_passes(self):
        prs = ok_deck()
        run = next(sh for sh in prs.slides[2].shapes if sh.name == "code-block").text_frame.paragraphs[0].runs[0]
        run.font.size = Pt(18)
        self.assertEqual(check_slides.check_deck(self.save(prs, "a.pptx"), SESSIONS), [])
        run.font.size = Pt(16)
        problems = check_slides.check_deck(self.save(prs, "b.pptx"), SESSIONS)
        self.assertTrue(any("코드 16pt < 18pt" in p for p in problems), problems)

    def test_unsized_run_fails(self):
        prs = ok_deck()
        prs.slides[1].shapes.add_textbox(0, 0, 100, 100).text_frame.text = "크기 없음"
        problems = check_slides.check_deck(self.save(prs), SESSIONS)
        self.assertTrue(any("지정되지 않았습니다" in p for p in problems), problems)

    def test_section_hours_mismatch_fails(self):
        prs = ok_deck()
        L.section_slide(prs, "d1-s5", "로또", 2, ["목표"], "노트", "DAY 1")  # curriculum은 1시간
        problems = check_slides.check_deck(self.save(prs), SESSIONS)
        self.assertTrue(any("d1-s5 시간" in p for p in problems), problems)

    def test_day_deck_section_order_fails(self):
        prs = L.new_presentation()
        for sid in ("d1-s2", "d1-s1"):
            s = SESSIONS[sid]
            L.section_slide(prs, sid, s["title"], s["hours"], s["goals"], "노트", "DAY 1")
        problems = check_slides.check_deck(self.save(prs, "day1.pptx"), SESSIONS)
        self.assertTrue(any("차시 순서가 curriculum과 다릅니다" in p for p in problems), problems)

    def day1_sections_deck(self):
        """표지 1장 + 1일차 차시마다 section 1장(차시 k의 범위는 k+1장 하나)."""
        prs = L.new_presentation()
        L.title_slide(prs, "제목", "부제", "노트")
        for sid in [k for k, s in SESSIONS.items() if s["day"] == 1]:
            s = SESSIONS[sid]
            L.section_slide(prs, sid, s["title"], s["hours"], s["goals"], "노트", "DAY 1")
        return prs

    def test_day_deck_links_match_passes(self):
        sessions = copy.deepcopy(SESSIONS)
        for k, sid in enumerate([k for k, s in sessions.items() if s["day"] == 1], 2):
            sessions[sid]["links"]["slides"] = f"day1:{k}-{k}"
        self.assertEqual(check_slides.check_deck(self.save(self.day1_sections_deck(), "day1.pptx"), sessions), [])

    def test_day_deck_links_mismatch_fails(self):
        sessions = copy.deepcopy(SESSIONS)
        for k, sid in enumerate([k for k, s in sessions.items() if s["day"] == 1], 2):
            sessions[sid]["links"]["slides"] = f"day1:{k}-{k}"
        sessions["d1-s7"]["links"]["slides"] = "day1"  # 장 범위 없음
        sessions["d1-s3"]["links"]["slides"] = "day1:4-5"  # 실제는 4-4
        problems = check_slides.check_deck(self.save(self.day1_sections_deck(), "day1.pptx"), sessions)
        self.assertTrue(any("d1-s7 links.slides 'day1' ≠ 실제 장 범위 'day1:8-8'" in p for p in problems), problems)
        self.assertTrue(any("d1-s3 links.slides 'day1:4-5' ≠ 실제 장 범위 'day1:4-4'" in p for p in problems), problems)
        self.assertEqual(len([p for p in problems if "links.slides" in p]), 2, problems)

    # NFR-009: code 장에는 프롬프트·터미널 명령만 (PRD 추가 1)
    def code_problems(self, code):
        prs = ok_deck()
        L.code_slide(prs, "코드", code, "노트", "DAY 1")
        return [p for p in check_slides.check_deck(self.save(prs), SESSIONS) if "4장 'code-block'" in p]

    def test_code_slide_prompt_and_terminal_pass(self):
        for code in [
            "로그인 버튼을 누르면 Google 로그인 화면으로 갔다가\n지금 보던 페이지로 돌아오게 해 줘",
            "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘",
            "irm https://claude.ai/install.ps1 | iex\ncd C:\\vibe\\hello\ncode .\ngit push -u origin main",
            "# Google Cloud → 승인된 리디렉션 URI\nhttps://<프로젝트>.supabase.co/auth/v1/callback",
        ]:
            self.assertEqual(self.code_problems(code), [], code)

    def test_code_slide_forbidden_name_fails(self):
        problems = self.code_problems("redirectTo는 지금 주소로 하고 onAuthStateChange로 이름을 보여 줘")
        self.assertTrue(any("금지 이름 redirectTo" in p for p in problems), problems)
        self.assertTrue(any("금지 이름 onAuthStateChange" in p for p in problems), problems)

    def test_code_slide_code_shapes_fail(self):
        cases = {
            "create table public.todos (id bigint);": "SQL 문",
            "select tablename\n  from pg_tables;": "SQL select",
            "function drawLotto() {": "JS function",
            "const sb = 1": "JS 변수",
            "list.sort((a, b) => a - b)": "JS =>",
            '<button id="go">뽑기</button>': "HTML 태그",
            ".btn {\n  color: #fff;\n}": "CSS·JS 줄 끝",
        }
        for code, label in cases.items():
            problems = self.code_problems(code)
            self.assertTrue(any(f"코드 모양({label}" in p for p in problems), (code, problems))


class PracticeLabelTest(unittest.TestCase):
    def label_text(self, **kwargs):
        prs = L.new_presentation()
        L.practice_slide(prs, "실습", "요청", "examples/x", "/guide", "노트", "DAY 4", **kwargs)
        return next(sh for sh in prs.slides[0].shapes if sh.name == "meta-prompt-label").text_frame.text

    def test_prompt_label_default_and_override(self):
        self.assertEqual(self.label_text(), L.DEFAULT_PROMPT_LABEL)
        self.assertEqual(self.label_text(prompt_label="프롬프트 예시 — Claude Design에 입력"),
                         "프롬프트 예시 — Claude Design에 입력")
        spec = {"day": 4, "slides": [{"layout": "practice", "title": "t", "prompt": "p", "checkpoint": "c",
                                      "guide": "g", "prompt_label": "프롬프트 예시 — Claude Design에 입력", "notes": "n"}]}
        prs = build_slides.build("sample", spec, SESSIONS)
        label = next(sh for sh in prs.slides[0].shapes if sh.name == "meta-prompt-label").text_frame.text
        self.assertEqual(label, "프롬프트 예시 — Claude Design에 입력")


class BuildSlidesTest(unittest.TestCase):
    def spec(self, **extra):
        slide = {"layout": "bullets", "title": "t", "message": "m", "bullets": ["a"], "notes": "n"}
        slide.update(extra)
        return {"day": 1, "slides": [slide]}

    def test_valid_spec(self):
        self.assertEqual(build_slides.validate("sample", self.spec(), SESSIONS), [])

    def test_empty_notes_fails_build(self):
        errors = build_slides.validate("sample", self.spec(notes=""), SESSIONS)
        self.assertTrue(any("notes" in e for e in errors), errors)

    def test_too_many_bullets_fails_build(self):
        errors = build_slides.validate("sample", self.spec(bullets=["a", "b", "c", "d"]), SESSIONS)
        self.assertTrue(any("3개 이하" in e for e in errors), errors)

    def test_section_order_and_hours_fail_build(self):
        spec = {"day": 1, "slides": [
            {"layout": "section", "session": "d1-s5", "notes": "n"},
            {"layout": "section", "session": "d1-s1", "hours": 2, "notes": "n"},
        ]}
        errors = build_slides.validate("sample", spec, SESSIONS)
        self.assertTrue(any("시간" in e for e in errors), errors)
        self.assertTrue(any("순서" in e for e in errors), errors)
        errors = build_slides.validate("day1", spec, SESSIONS)
        self.assertTrue(any("curriculum과 다릅니다" in e for e in errors), errors)


if __name__ == "__main__":
    unittest.main()

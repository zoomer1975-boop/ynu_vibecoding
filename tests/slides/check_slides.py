"""unit(slides) 게이트 진입점. 상세 검사(빈 노트·글자 크기·YAML 일치)는 phase-06-task-01에서 채운다.
종료 코드: 0 통과 · 1 문제 · 3 검사 대상 없음(통과 아님)
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
decks = sorted((ROOT / "slides" / "out").glob("day*.pptx"))
if not decks:
    print("[slides] NO_TARGETS — slides/out/day*.pptx 가 없습니다. 통과가 아닙니다.")
    sys.exit(3)

from pptx import Presentation  # noqa: E402

problems = []
for deck in decks:
    prs = Presentation(deck)
    for i, slide in enumerate(prs.slides, 1):
        notes = slide.notes_slide.notes_text_frame.text.strip() if slide.has_notes_slide else ""
        if not notes:
            problems.append(f"{deck.name} {i}장: 발표자 노트가 비어 있습니다")
for p in problems:
    print("[slides]", p)
print("[slides]", "FAIL" if problems else "PASS", f"— 파일 {len(decks)}개")
sys.exit(1 if problems else 0)

"""시안 A(YU 클래식) 슬라이드 레이아웃 7종 (FR-040, TD-006, DESIGN).

16:9(13.333×7.5in), 흰 바탕, YU Blue 제목, Sky Blue 띠, 서체 Pretendard.

글자 크기 검사 규칙 — 도형 이름 접두어로 역할을 표시한다(tests/slides/check_slides.py가 읽음).
  code-*  코드 글자: 18pt 이상
  meta-*  꼬리말·작은 이름표(“DAY 1 · 실습”, “프롬프트 예시”): 검사 제외
  logo-*  로고 그림: 글자 없음
  그 밖   제목·본문: 24pt 이상
모든 글자 런은 크기를 직접 지정한다(미지정이면 검사 실패).
차시 시작 장의 제목 도형 이름은 `title-section:<차시 id>`, 시간 도형은 `body-hours`다.
"""
import pathlib

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs" / "design" / "assets" / "yu"

SLIDE_W, SLIDE_H = Inches(13.333), Inches(7.5)

# 시안 A 색 (docs/design/preview/preview.html body.a)
YU_BLUE = RGBColor(0x15, 0x39, 0x74)
YU_SKY = RGBColor(0x00, 0xAA, 0xCA)
YU_YELLOW = RGBColor(0xF0, 0xEC, 0x8F)
TEXT = RGBColor(0x1B, 0x24, 0x33)
MUTED = RGBColor(0x5B, 0x65, 0x75)
HL = RGBColor(0xE6, 0xF6, 0xFA)
SURFACE = RGBColor(0xF7, 0xF4, 0xEC)
LINE = RGBColor(0xE4, 0xE7, 0xEC)
CODE_BG = RGBColor(0x10, 0x26, 0x4D)
CODE_TEXT = RGBColor(0xE8, 0xEE, 0xF8)
CODE_COMMENT = RGBColor(0xA9, 0xBB, 0xD6)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

FONT = "Pretendard"
# JetBrains Mono가 제작 PC에 설치되어 있지 않아 Consolas로 지정한다(한글은 Pretendard로 표시).
CODE_FONT = "Consolas"

BODY_PT = 24
CODE_PT = 20
META_PT = 12

# 본문 장 공통 영역
MARGIN = Inches(0.7)
CONTENT_TOP = Inches(1.55)
CONTENT_W = SLIDE_W - 2 * MARGIN
FOOTER_Y = Inches(6.85)
CONTENT_BOTTOM = Inches(6.7)


def new_presentation():
    prs = Presentation()
    prs.slide_width, prs.slide_height = SLIDE_W, SLIDE_H
    return prs


# ---------- 기본 도구 ----------

def _blank(prs):
    return prs.slides.add_slide(prs.slide_layouts[6])  # 빈 레이아웃(자리표시자 없음)


def _set_font(run, size, color, bold=False, font=FONT):
    f = run.font
    f.size = Pt(size)
    f.bold = bold
    f.color.rgb = color
    f.name = font
    # 한글(동아시아) 글꼴도 지정해야 PowerPoint가 맑은 고딕으로 바꾸지 않는다
    rpr = run._r.get_or_add_rPr()
    for tag in ("a:ea", "a:cs"):
        el = rpr.find(qn(tag))
        if el is None:
            el = rpr.makeelement(qn(tag), {})
            rpr.append(el)
        el.set("typeface", FONT)


def _textbox(slide, name, x, y, w, h, anchor=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(x, y, w, h)
    box.name = name
    tf = box.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = Inches(0.05)
    tf.margin_top = tf.margin_bottom = Inches(0.03)
    return box


def _write(box, lines, size, color, bold=False, font=FONT, align=None, spacing=1.15, space_after=0, hanging=0):
    """lines: 문자열 또는 문자열 목록. 한 줄이 한 문단. hanging: 둘째 줄 들여쓰기(EMU, 글머리 표식 폭)."""
    if isinstance(lines, str):
        lines = [lines]
    tf = box.text_frame
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.line_spacing = spacing
        p.space_after = Pt(space_after)
        if hanging:
            ppr = p._p.get_or_add_pPr()
            ppr.set("marL", str(int(hanging)))
            ppr.set("indent", str(-int(hanging)))
        if align is not None:
            p.alignment = align
        run = p.add_run()
        run.text = line
        _set_font(run, size, color, bold, font)
    return box


def _rect(slide, name, x, y, w, h, fill, shape=MSO_SHAPE.RECTANGLE):
    s = slide.shapes.add_shape(shape, x, y, w, h)
    s.name = name
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    s.line.fill.background()
    s.shadow.inherit = False
    return s


def _picture_fit(slide, name, path, x, y, max_w, max_h, align="left"):
    """비율을 유지한 채 상자 안에 맞춘다(원본 이미지는 고치지 않는다)."""
    pic = slide.shapes.add_picture(str(path), x, y)
    ratio = min(max_w / pic.width, max_h / pic.height)
    pic.width, pic.height = int(pic.width * ratio), int(pic.height * ratio)
    if align == "right":
        pic.left = x + max_w - pic.width
    elif align == "center":
        pic.left = x + (max_w - pic.width) // 2
        pic.top = y + (max_h - pic.height) // 2
    pic.name = name
    return pic


def _notes(slide, notes):
    slide.notes_slide.notes_text_frame.text = notes.strip()


def _content_frame(prs, title, footer, notes, title_name="title", title_pt=36, title_color=YU_BLUE):
    """본문 장 공통: 제목, 오른쪽 위 시그니처(좌우 국문), 꼬리말."""
    slide = _blank(prs)
    _picture_fit(slide, "logo-sig-h-ko", ASSETS / "sig-h-ko.png",
                 SLIDE_W - MARGIN - Inches(3.0), Inches(0.55), Inches(3.0), Inches(0.42), align="right")
    t = _textbox(slide, title_name, MARGIN, Inches(0.42), Inches(8.6), Inches(0.75), MSO_ANCHOR.MIDDLE)
    _write(t, title, title_pt, title_color, bold=True)
    _rect(slide, "meta-footer-line", MARGIN, FOOTER_Y, CONTENT_W, Pt(1.25), LINE)
    left = _textbox(slide, "meta-footer-left", MARGIN, FOOTER_Y + Inches(0.06), Inches(8.5), Inches(0.4))
    _write(left, footer, META_PT, MUTED)
    right = _textbox(slide, "meta-footer-right", SLIDE_W - MARGIN - Inches(3), FOOTER_Y + Inches(0.06),
                     Inches(3), Inches(0.4))
    _write(right, "바이브코딩 5일 과정", META_PT, MUTED, align=PP_ALIGN.RIGHT)
    _notes(slide, notes)
    return slide


def _numbered(slide, items, x, y, w, row_h, size=BODY_PT):
    """번호 동그라미 + 글머리 (시안 A .pt)."""
    for i, item in enumerate(items):
        top = y + row_h * i
        dot = _rect(slide, f"meta-num-{i + 1}", x, top + Inches(0.06), Inches(0.46), Inches(0.46), YU_BLUE, MSO_SHAPE.OVAL)
        dot.text_frame.margin_left = dot.text_frame.margin_right = 0
        dot.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        _write(dot, str(i + 1), 18, WHITE, bold=True, align=PP_ALIGN.CENTER)
        box = _textbox(slide, f"body-item-{i + 1}", x + Inches(0.65), top, w - Inches(0.65), row_h - Inches(0.1))
        _write(box, item, size, TEXT, spacing=1.2)


# ---------- 레이아웃 7종 ----------

def title_slide(prs, title, subtitle, notes, day_label=""):
    """표지: 왼쪽 위 시그니처(좌우 국영문), 오른쪽 아래 천마 교표, 왼쪽 YU Blue 띠 + Sky Blue 짧은 띠."""
    slide = _blank(prs)
    _rect(slide, "meta-bar", 0, 0, Inches(0.21), SLIDE_H, YU_BLUE)
    _rect(slide, "meta-bar2", Inches(0.21), 0, Inches(0.125), Inches(2.5), YU_SKY)
    _picture_fit(slide, "logo-sig-h-ko-en", ASSETS / "sig-h-ko-en.png",
                 Inches(0.75), Inches(0.6), Inches(3.6), Inches(0.7))
    emblem = Inches(2.6)  # DESIGN: 1280×720 기준 높이 약 280px(2.9in) 이하
    _picture_fit(slide, "logo-emblem", ASSETS / "emblem-chunma.png",
                 SLIDE_W - Inches(0.9) - emblem, SLIDE_H - Inches(0.8) - emblem, emblem, emblem)
    if day_label:
        d = _textbox(slide, "meta-day", Inches(0.75), Inches(2.35), Inches(6), Inches(0.5))
        _write(d, day_label, 24, YU_BLUE, bold=True)
    t = _textbox(slide, "title", Inches(0.75), Inches(2.9), Inches(8.0), Inches(2.3))
    _write(t, title.split("\n"), 54, YU_BLUE, bold=True, spacing=1.1)
    s = _textbox(slide, "body-subtitle", Inches(0.75), Inches(5.35), Inches(8.0), Inches(0.6))
    _write(s, subtitle, BODY_PT, MUTED)
    _notes(slide, notes)
    return slide


def section_slide(prs, session_id, title, hours, goals, notes, footer):
    """차시 시작: 차시명·배정 시간·학습 목표."""
    slide = _content_frame(prs, "차시 시작", footer, notes, title_name="meta-section-kicker", title_pt=20,
                           title_color=MUTED)
    t = _textbox(slide, f"title-section:{session_id}", MARGIN, Inches(1.35), Inches(9.6), Inches(1.5),
                 MSO_ANCHOR.MIDDLE)
    # 차시명이 길면(예: 환경 세팅) 두 줄에 맞도록 32pt로 줄인다
    size = 40 if estimate_lines(title, 40, FIT["section_title"][0]) <= 2 else 32
    lines = section_title_lines(title, size)
    _write(t, lines[0], size, YU_BLUE, bold=True, spacing=1.1)
    if len(lines) == 2:  # 한 줄에 안 들어가는 "A + B" 차시명은 "+" 앞에서 줄을 바꾼다(같은 문단 안 줄바꿈)
        p = t.text_frame.paragraphs[0]
        p.add_line_break()
        run = p.add_run()
        run.text = lines[1]
        _set_font(run, size, YU_BLUE, bold=True)
    pill = _rect(slide, "body-hours", SLIDE_W - MARGIN - Inches(2.2), Inches(1.7), Inches(2.2), Inches(0.75),
                 YU_BLUE, MSO_SHAPE.ROUNDED_RECTANGLE)
    pill.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    _write(pill, f"{hours:g}시간", 26, WHITE, bold=True, align=PP_ALIGN.CENTER)
    _rect(slide, "meta-goals-bg", MARGIN, Inches(3.1), CONTENT_W, Inches(3.45), SURFACE)
    _rect(slide, "meta-goals-bar", MARGIN, Inches(3.1), Inches(0.08), Inches(3.45), YU_SKY)
    head = _textbox(slide, "body-goals-head", MARGIN + Inches(0.4), Inches(3.25), Inches(6), Inches(0.55))
    _write(head, "학습 목표", BODY_PT, YU_BLUE, bold=True)
    box = _textbox(slide, "body-goals", MARGIN + Inches(0.4), Inches(3.85), CONTENT_W - Inches(0.8), Inches(2.6))
    _write(box, [f"✓\t{g}" for g in goals], BODY_PT, TEXT, spacing=1.15, space_after=6, hanging=Inches(0.5))
    return slide


def bullets_slide(prs, title, message, bullets, notes, footer):
    """핵심 메시지 1개 + 글머리 3개 이하."""
    slide = _content_frame(prs, title, footer, notes)
    msg = _textbox(slide, "body-message", MARGIN, CONTENT_TOP, CONTENT_W, Inches(1.2), MSO_ANCHOR.MIDDLE)
    _write(msg, message, 30, TEXT, bold=True, spacing=1.15)
    _numbered(slide, bullets, MARGIN, Inches(3.05), CONTENT_W, Inches(1.2))
    return slide


def code_slide(prs, title, code, notes, footer, caption=""):
    """짙은 남색(#10264D) 코드 블록. 주석 줄(//, #)은 옅은 색."""
    slide = _content_frame(prs, title, footer, notes)
    top = CONTENT_TOP
    if caption:
        c = _textbox(slide, "body-caption", MARGIN, top, CONTENT_W, Inches(0.6))
        _write(c, caption, BODY_PT, TEXT)
        top += Inches(0.8)
    bg = _rect(slide, "meta-code-bg", MARGIN, top, CONTENT_W, CONTENT_BOTTOM - top, CODE_BG,
               MSO_SHAPE.ROUNDED_RECTANGLE)
    bg.adjustments[0] = 0.03
    box = _textbox(slide, "code-block", MARGIN + Inches(0.35), top + Inches(0.25),
                   CONTENT_W - Inches(0.7), CONTENT_BOTTOM - top - Inches(0.5))
    tf = box.text_frame
    for i, line in enumerate(code.rstrip("\n").split("\n")):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.line_spacing = 1.2
        run = p.add_run()
        run.text = line if line else " "
        is_comment = line.lstrip().startswith(("//", "#"))
        _set_font(run, CODE_PT, CODE_COMMENT if is_comment else CODE_TEXT, font=CODE_FONT)
    return slide


DEFAULT_PROMPT_LABEL = "프롬프트 예시 — Claude Code에 그대로 입력"


def section_title_lines(title, size):
    """차시명 줄 나누기: 한 줄에 안 들어가고 " + "가 있으면 "+" 앞에서 두 줄로, 아니면 한 덩어리."""
    width = FIT["section_title"][0]
    if " + " in title and estimate_lines(title, size, width) > 1:
        left, right = title.split(" + ", 1)
        return [left, "+ " + right]
    return [title]


def prompt_style(prompt):
    """프롬프트 글자 크기·상자 높이(인치). 4줄(26pt)에 안 들어가면 24pt·6줄 상자. 6줄도 넘치면 None."""
    text = f"“{prompt.strip()}”"
    for kind, box_in in (("prompt", 2.7), ("prompt_long", 3.3)):
        width, pt, max_lines = FIT[kind]
        if estimate_lines(text, pt, width) <= max_lines:
            return pt, box_in
    return None


def practice_slide(prs, title, prompt, checkpoint, guide, notes, footer, prompt_label=DEFAULT_PROMPT_LABEL):
    """실습 안내: 프롬프트 예시 상자, 체크포인트 폴더, 가이드 주소.
    prompt_label: 프롬프트 상자 이름표(입력 대상 도구). 예: "프롬프트 예시 — Claude Design에 입력"."""
    slide = _content_frame(prs, title, footer, notes)
    size, box_in = prompt_style(prompt) or (24, 3.3)
    long = size == 24
    box_h = Inches(box_in)
    _rect(slide, "meta-prompt-bg", MARGIN, CONTENT_TOP, CONTENT_W, box_h, HL)
    _rect(slide, "meta-prompt-bar", MARGIN, CONTENT_TOP, Inches(0.08), box_h, YU_SKY)
    label = _textbox(slide, "meta-prompt-label", MARGIN + Inches(0.4), CONTENT_TOP + Inches(0.2),
                     CONTENT_W - Inches(0.8), Inches(0.4))
    _write(label, prompt_label or DEFAULT_PROMPT_LABEL, 16, MUTED, bold=True)
    top = Inches(0.62 if long else 0.7)
    p = _textbox(slide, "body-prompt", MARGIN + Inches(0.4), CONTENT_TOP + top,
                 CONTENT_W - Inches(0.8), box_h - top - Inches(0.15))
    _write(p, f"“{prompt.strip()}”", size, TEXT, spacing=1.2 if long else 1.25)
    rows = [("체크포인트", checkpoint), ("가이드", guide)]
    for i, (k, v) in enumerate(rows):
        y = CONTENT_TOP + box_h + Inches(0.3 if long else 0.4) + Inches(0.85) * i
        kb = _textbox(slide, f"body-row-key-{i + 1}", MARGIN, y, Inches(2.4), Inches(0.65), MSO_ANCHOR.MIDDLE)
        _write(kb, k, BODY_PT, YU_BLUE, bold=True)
        vb = _textbox(slide, f"body-row-val-{i + 1}", MARGIN + Inches(2.4), y, CONTENT_W - Inches(2.4), Inches(0.65),
                      MSO_ANCHOR.MIDDLE)
        _write(vb, v, BODY_PT, TEXT)
    return slide


def image_slide(prs, title, image, caption, notes, footer):
    """이미지(비율 유지) + 설명 1줄."""
    slide = _content_frame(prs, title, footer, notes)
    cap_h = Inches(0.6)
    area_h = CONTENT_BOTTOM - CONTENT_TOP - cap_h - Inches(0.15)
    _picture_fit(slide, "meta-image", ROOT / image, MARGIN, CONTENT_TOP, CONTENT_W, area_h, align="center")
    c = _textbox(slide, "body-caption", MARGIN, CONTENT_BOTTOM - cap_h, CONTENT_W, cap_h, MSO_ANCHOR.MIDDLE)
    _write(c, caption, BODY_PT, TEXT, align=PP_ALIGN.CENTER)
    return slide


def warning_slide(prs, title, message, bullets, notes, footer, mark="🔒"):
    """한도·보안 경고: 노랑(#F0EC8F) 면 + YU Blue 글자·띠."""
    slide = _content_frame(prs, title, footer, notes)
    h = CONTENT_BOTTOM - CONTENT_TOP
    _rect(slide, "meta-warn-bg", MARGIN, CONTENT_TOP, CONTENT_W, h, YU_YELLOW)
    _rect(slide, "meta-warn-bar", MARGIN, CONTENT_TOP, Inches(0.14), h, YU_BLUE)
    m = _textbox(slide, "body-mark", MARGIN + Inches(0.45), CONTENT_TOP + Inches(0.3), Inches(1.2), Inches(1.1),
                 MSO_ANCHOR.MIDDLE)
    _write(m, mark, 54, YU_BLUE, font="Segoe UI Emoji")
    msg = _textbox(slide, "body-message", MARGIN + Inches(1.7), CONTENT_TOP + Inches(0.3),
                   CONTENT_W - Inches(2.1), Inches(1.1), MSO_ANCHOR.MIDDLE)
    _write(msg, message, 30, YU_BLUE, bold=True, spacing=1.15)
    box = _textbox(slide, "body-bullets", MARGIN + Inches(0.6), CONTENT_TOP + Inches(1.7),
                   CONTENT_W - Inches(1.1), h - Inches(1.9))
    _write(box, [f"•\t{b}" for b in bullets], BODY_PT, YU_BLUE, spacing=1.2, space_after=10, hanging=Inches(0.45))
    return slide


# ---------- 글자 넘침 어림 (build_slides.py가 빌드 전에 검사) ----------
# PowerPoint 줄바꿈을 정확히 알 수 없어 Pretendard 글자 폭을 보수적으로 어림한다. 최종 확인은 render.ps1 PNG.

def _em(ch):
    if ch == " ":
        return 0.28
    if ch == "\t":
        return 1.2
    return 0.6 if ord(ch) < 0x2000 else 0.95


def estimate_lines(text, pt, width_in):
    """text를 pt 크기로 width_in(인치) 폭에 쓸 때의 줄 수(문단마다 따로 센다)."""
    per_line = width_in * 72 / pt  # 한 줄에 들어가는 em 수
    total = 0
    for para in str(text).split("\n"):
        ems = sum(_em(c) for c in para)
        total += max(1, -int(-ems // per_line))
    return total


# (도형 폭 인치, 글자 pt, 최대 줄 수) — 레이아웃 상자 크기에서 정한 값
FIT = {
    "title": (8.5, 36, 1),
    "section_title": (9.5, 32, 2),  # 40pt가 안 맞으면 32pt로 줄인다
    "cover_title": (7.9, 54, 2),
    "subtitle": (7.9, BODY_PT, 1),
    "message": (11.8, 30, 2),
    "bullet": (11.2, BODY_PT, 2),
    "caption": (11.8, BODY_PT, 1),
    "prompt": (11.0, 26, 4),
    "prompt_long": (11.0, 24, 6),  # 4줄(26pt)에 안 들어가면 24pt·높은 상자(practice_slide)
    "row": (9.4, BODY_PT, 1),
    "warn_message": (10.0, 30, 2),
    "warn_bullets": (10.7, BODY_PT, 6),
    "goals": (11.0, BODY_PT, 6),
    "code_line": (11.1, CODE_PT * 0.95, 1),  # Consolas 글자 폭(약 0.53em)을 ASCII 어림 0.6em에 맞춰 환산
}
CODE_MAX_LINES = 11


def fit_errors(kind, text):
    width, pt, max_lines = FIT[kind]
    n = estimate_lines(text, pt, width)
    return [] if n <= max_lines else [f"{kind} 글이 길어 넘칠 수 있습니다(어림 {n}줄 > {max_lines}줄): {str(text)[:30]!r}"]

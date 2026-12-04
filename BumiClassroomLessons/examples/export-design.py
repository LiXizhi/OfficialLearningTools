"""Generate editable Word (.docx) teaching designs & 16:9 PowerPoint (.pptx) decks from lesson JSON."""
import json
import os
import sys
from docx import Document
from docx.enum.table import WD_ROW_HEIGHT_RULE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from pptx import Presentation
from pptx.dml.color import RGBColor as PptRGB
from pptx.util import Inches as PptInches, Pt as PptPt


def hex_rgb(hex_str):
    h = hex_str.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def add_hyperlink(doc, p, label, url):
    target = OxmlElement("w:hyperlink")
    target.set(qn("r:id"), doc.part.relate_to(url, RT.HYPERLINK, is_external=True))
    run = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")
    c = OxmlElement("w:color")
    c.set(qn("w:val"), "166454")
    rPr.append(c)
    run.append(rPr)
    text = OxmlElement("w:t")
    text.text = label
    run.append(text)
    target.append(run)
    p._p.append(target)


def write_docx(lesson, sections, out_path):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Inches(8.27), Inches(11.69)
    sec.top_margin, sec.bottom_margin = Inches(0.72), Inches(0.72)
    sec.left_margin = sec.right_margin = Inches(0.85)

    r_acc, g_acc, b_acc = hex_rgb(lesson["accent"])

    for name, size in [("Normal", 10.5), ("Title", 20), ("Heading 1", 15), ("Heading 2", 12.5)]:
        style = doc.styles[name]
        style.font.name = "Times New Roman"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor(r_acc, g_acc, b_acc) if name != "Normal" else RGBColor(0x1E, 0x2F, 0x2B)
        fonts = style.element.get_or_add_rPr().rFonts
        fonts.set(qn("w:eastAsia"), "PingFang SC")
        for k in ["asciiTheme", "hAnsiTheme", "eastAsiaTheme"]:
            fonts.attrib.pop(qn("w:" + k), None)
        style.paragraph_format.space_before = Pt(6 if name != "Normal" else 0)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = Pt(16 if name == "Normal" else size + 5)

    doc.core_properties.title = f"{lesson['subject']}《{lesson['title']}》小布米赋能课堂教学设计"
    sec.header.paragraphs[0].text = f"{lesson['book']} · 小布米进班 40 分钟示范课详案"
    footer = sec.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    footer.add_run(f"《{lesson['title']}》教学设计　第 ")
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    footer._p.append(field)
    footer.add_run(" 页")

    def paragraph(line):
        p = doc.add_paragraph()
        label, sep, content = line.partition("　")
        if sep and len(label) <= 18:
            run_b = p.add_run(label + "：")
            run_b.bold = True
            run_b.font.color.rgb = RGBColor(r_acc, g_acc, b_acc)
            p.add_run(content)
        else:
            p.add_run(line)
        return p

    def print_grids(items):
        strip = doc.add_table(rows=1, cols=len(items))
        for cell, (label, *rows) in zip(strip.rows[0].cells, items):
            cell.paragraphs[0].add_run(label).bold = True
            grid = cell.add_table(rows=len(rows), cols=len(rows[0]))
            grid.style = "Table Grid"
            grid.autofit = False
            for col in grid.columns:
                col.width = Inches(0.28)
            for row, values in zip(grid.rows, rows):
                row.height = Inches(0.28)
                row.height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
                for square, value in zip(row.cells, values):
                    square.width = Inches(0.28)
                    if value == "1":
                        shade = OxmlElement("w:shd")
                        shade.set(qn("w:fill"), lesson["accent"].lstrip("#").upper())
                        square._tc.get_or_add_tcPr().append(shade)

    doc.add_heading(f"{lesson['subject']} · 《{lesson['title']}》教学设计", 0)
    goal_p = doc.add_paragraph()
    goal_r = goal_p.add_run("核心目标：")
    goal_r.bold = True
    goal_p.add_run(lesson["goal"])

    in_steps = False
    for name, lines in sections:
        is_step = name.startswith("P") and "　" in name
        is_worksheet = "随堂任务单" in name
        if is_step and not in_steps:
            doc.add_heading("四、40 分钟逐页详案、H5 交互演示与师生机剧本", 1).paragraph_format.page_break_before = True
            in_steps = True
        if not is_step and in_steps:
            in_steps = False

        if is_worksheet:
            h = doc.add_heading(name, 1)
            h.paragraph_format.page_break_before = True
            paragraph(f"{lesson['book']} · 《{lesson['title']}》　班级：____________　姓名：____________")
            for n, line in enumerate(lines):
                paragraph(line)
                if lesson["id"] == "math" and n in (1, 2):
                    print_grids([(title, "00", "00") for title in ("前面图", "上面图", "左面预测")[: (2 if n == 1 else 3)]])
                if lesson["id"] == "math" and n == 4:
                    print_grids(lesson["pages"][-2]["visuals"])
                paragraph("________________________________________________________________________")
        else:
            lvl = 2 if is_step else 1
            h = doc.add_heading(name, lvl)
            if name.startswith("二、") or name.startswith("八-1"):
                h.paragraph_format.page_break_before = True
            for line in lines:
                paragraph(line)

    doc.add_heading("九、课程标准依据与参考资料", 1)
    for label, url, use in lesson["sources"]:
        p = doc.add_paragraph()
        add_hyperlink(doc, p, label, url)
        p.add_run("：" + use)

    doc.save(out_path)


def write_pptx(lesson, sections, source_dir, out_path):
    prs = Presentation()
    prs.slide_width = PptInches(13.333)
    prs.slide_height = PptInches(7.5)
    blank = prs.slide_layouts[6]
    r_acc, g_acc, b_acc = hex_rgb(lesson["accent"])
    accent_col = PptRGB(r_acc, g_acc, b_acc)
    ink_col = PptRGB(0x17, 0x2A, 0x26)
    muted_col = PptRGB(0x4F, 0x63, 0x5D)
    warm_col = PptRGB(0xB4, 0x4D, 0x12)

    for i, p in enumerate(lesson["pages"]):
        slide = prs.slides.add_slide(blank)
        bg = slide.background.fill
        bg.solid()
        bg.fore_color.rgb = PptRGB(0xFA, 0xF8, 0xF2)

        # Top accent banner bar
        top_bar = slide.shapes.add_shape(1, PptInches(0), PptInches(0), PptInches(13.333), PptInches(0.14))
        top_bar.fill.solid()
        top_bar.fill.fore_color.rgb = warm_col if p.get("robot") else accent_col
        top_bar.line.fill.background()

        has_img = bool(p.get("image")) and os.path.exists(os.path.join(source_dir, p["image"]))
        content_w = PptInches(8.1) if has_img else PptInches(12.0)

        def add_box(left, top, width, height, text, size, color=ink_col, bold=False):
            tb = slide.shapes.add_textbox(left, top, width, height)
            tf = tb.text_frame
            tf.word_wrap = True
            para = tf.paragraphs[0]
            run = para.add_run()
            run.text = text
            run.font.name = "PingFang SC"
            run.font.size = PptPt(size)
            run.font.color.rgb = color
            run.font.bold = bold
            return tb

        badge = f"{lesson['subject']}《{lesson['title']}》 · {p['phase']} · {p['time']} 分钟"
        if p.get("robot"):
            badge += f" · 🤖 小布米角色：{p['robot']}"
        if p.get("demo"):
            badge += " · ✨ H5 交互动画页"
        add_box(PptInches(0.65), PptInches(0.32), content_w, PptInches(0.45), badge, 14, warm_col if p.get("robot") else accent_col, True)

        add_box(PptInches(0.65), PptInches(0.82), content_w, PptInches(1.05), p["title"], 28 if i == 0 else 25, ink_col, True)

        # Core teaching card background
        card = slide.shapes.add_shape(1, PptInches(0.65), PptInches(1.92), content_w, PptInches(1.85))
        card.fill.solid()
        card.fill.fore_color.rgb = PptRGB(0xFF, 0xFF, 0xFF)
        card.line.color.rgb = warm_col if p.get("robot") else accent_col
        card.line.width = PptPt(1.5)
        add_box(PptInches(0.85), PptInches(2.04), content_w - PptInches(0.4), PptInches(1.65), p["body"], 18, ink_col, False)

        add_box(PptInches(0.65), PptInches(3.92), content_w, PptInches(0.95), "【学生任务】" + p["task"], 16, muted_col, True)

        if has_img:
            slide.shapes.add_picture(
                os.path.join(source_dir, p["image"]),
                PptInches(9.05),
                PptInches(0.95),
                width=PptInches(3.65)
            )

        if p.get("cards"):
            n_cards = len(p["cards"])
            slot_w = min(3.8, 11.8 / max(1, n_cards))
            for j, ctext in enumerate(p["cards"]):
                lx = PptInches(0.65 + j * slot_w)
                chip = slide.shapes.add_shape(5, lx, PptInches(5.05), PptInches(slot_w - 0.18), PptInches(0.65))
                chip.fill.solid()
                chip.fill.fore_color.rgb = PptRGB(0xFF, 0xFF, 0xFF)
                chip.line.color.rgb = accent_col
                add_box(lx + PptInches(0.1), PptInches(5.13), PptInches(slot_w - 0.35), PptInches(0.5), ctext, 14, accent_col, True)

        if p.get("visuals"):
            for j, (vlabel, *rows) in enumerate(p["visuals"]):
                base_x = 0.65 + j * 3.1
                add_box(PptInches(base_x), PptInches(4.92), PptInches(2.8), PptInches(0.38), vlabel, 14, accent_col, True)
                for r_idx, row in enumerate(rows):
                    for c_idx, val in enumerate(row):
                        sq = slide.shapes.add_shape(
                            1,
                            PptInches(base_x + c_idx * 0.42),
                            PptInches(5.35 + r_idx * 0.42),
                            PptInches(0.39),
                            PptInches(0.39)
                        )
                        sq.fill.solid()
                        sq.fill.fore_color.rgb = accent_col if val == "1" else PptRGB(0xFF, 0xFF, 0xFF)
                        sq.line.color.rgb = PptRGB(0x94, 0xA3, 0xB8)

        spot = next((idx + 1 for idx, h in enumerate(lesson["highlights"]) if h["start"] == i + 1), 0)
        foot_text = f"P{i + 1} / {len(lesson['pages'])}　｜　{lesson['book']}"
        if spot:
            foot_text += f"　｜　🤖 小布米高光互动 {spot}"
        if p.get("demoSummary"):
            foot_text += f"　｜　网页版含交互动画：{p['demoSummary'][:34]}…"
        add_box(PptInches(0.65), PptInches(6.85), PptInches(12.0), PptInches(0.45), foot_text, 12.5, muted_col, False)

        # Speaker notes
        step_sec = next((lines for heading, lines in sections if heading.startswith(f"P{i + 1}　")), [])
        notes_lines = [f"{lesson['book']} · 《{lesson['title']}》 P{i + 1}", *step_sec]
        if spot:
            h_obj = lesson["highlights"][spot - 1]
            notes_lines.extend(["【公开课说课与拍摄分镜】", h_obj["evidence"], *h_obj["shots"]])
        slide.notes_slide.notes_text_frame.text = "\n".join(notes_lines)

    prs.save(out_path)


def main():
    payload = json.load(sys.stdin)
    lesson = payload["lesson"]
    sections = payload["sections"]
    docx_out = sys.argv[1]
    pptx_out = sys.argv[2] if len(sys.argv) > 2 else ""
    source_dir = sys.argv[3] if len(sys.argv) > 3 else os.path.dirname(docx_out)
    write_docx(lesson, sections, docx_out)
    if pptx_out:
        write_pptx(lesson, sections, source_dir, pptx_out)


if __name__ == "__main__":
    main()

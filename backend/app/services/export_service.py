import io
from datetime import datetime
from typing import List, Dict, Any
import fitz  # PyMuPDF
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

def generate_excel_report(activities: List[Dict[str, Any]], stats: Dict[str, Any], filters: Dict[str, str]) -> bytes:
    wb = Workbook()
    
    # Sheet 1: Summary Dashboard
    ws_sum = wb.active
    ws_sum.title = "Accreditation Summary"

    header_font = Font(name="Calibri", size=16, bold=True, color="1E293B")
    sub_font = Font(name="Calibri", size=11, bold=True, color="475569")
    bold_font = Font(name="Calibri", size=11, bold=True)
    regular_font = Font(name="Calibri", size=11)
    
    title_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
    accent_fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    accent_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")

    ws_sum["A1"] = "VIDYAVARDHAKA COLLEGE OF ENGINEERING"
    ws_sum["A1"].font = header_font
    ws_sum["A2"] = "CONSOLIDATED ACCREDITATION ACTIVITY REPORT (APPROVED ONLY)"
    ws_sum["A2"].font = sub_font
    
    gen_time = datetime.now().strftime("%d %B %Y, %I:%M %p")
    ws_sum["A4"] = f"Report Generated: {gen_time}"
    ws_sum["A5"] = f"Filter Department: {filters.get('dept') or 'All Departments'}"
    ws_sum["A6"] = f"Filter Category: {filters.get('category') or 'All Categories'}"
    ws_sum["A7"] = f"Total Approved Activities: {stats.get('totalApprovedActivities', 0)}"

    for r in range(4, 8):
        ws_sum[f"A{r}"].font = bold_font

    # Dept breakdown table
    ws_sum["A9"] = "Department"
    ws_sum["B9"] = "Approved Activities"
    ws_sum["A9"].fill = accent_fill
    ws_sum["B9"].fill = accent_fill
    ws_sum["A9"].font = accent_font
    ws_sum["B9"].font = accent_font

    row = 10
    for d, c in stats.get("departmentBreakdown", {}).items():
        ws_sum[f"A{row}"] = d
        ws_sum[f"B{row}"] = c
        ws_sum[f"A{row}"].font = regular_font
        ws_sum[f"B{row}"].font = regular_font
        row += 1

    # Category breakdown table
    row += 1
    ws_sum[f"A{row}"] = "Document Category"
    ws_sum[f"B{row}"] = "Approved Activities"
    ws_sum[f"A{row}"].fill = accent_fill
    ws_sum[f"B{row}"].fill = accent_fill
    ws_sum[f"A{row}"].font = accent_font
    ws_sum[f"B{row}"].font = accent_font
    row += 1

    for cat, c in stats.get("categoryBreakdown", {}).items():
        ws_sum[f"A{row}"] = cat
        ws_sum[f"B{row}"] = c
        ws_sum[f"A{row}"].font = regular_font
        ws_sum[f"B{row}"].font = regular_font
        row += 1

    ws_sum.column_dimensions["A"].width = 35
    ws_sum.column_dimensions["B"].width = 25

    # Sheet 2: Detailed Activities
    ws_act = wb.create_sheet(title="Approved Activities")
    headers = [
        "Sl No", "Activity Title", "Category", "Department", "Event Date",
        "Participants", "Resource Person", "Venue", "Uploader", "Approval Date", "Supporting Evidence"
    ]
    
    for col_idx, h in enumerate(headers, 1):
        cell = ws_act.cell(row=1, column=col_idx, value=h)
        cell.fill = accent_fill
        cell.font = accent_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    thin_border = Border(
        left=Side(style='thin', color='E2E8F0'),
        right=Side(style='thin', color='E2E8F0'),
        top=Side(style='thin', color='E2E8F0'),
        bottom=Side(style='thin', color='E2E8F0')
    )

    for i, a in enumerate(activities, 1):
        row_cells = [
            i,
            a.get("title", ""),
            a.get("category", ""),
            a.get("department", ""),
            a.get("date", ""),
            a.get("participants", ""),
            a.get("resourcePerson", ""),
            a.get("venue", ""),
            a.get("uploaderName", ""),
            a.get("approvedAt", "")[:10] if a.get("approvedAt") else "",
            a.get("supportingEvidence", "")
        ]
        for col_idx, val in enumerate(row_cells, 1):
            c = ws_act.cell(row=i + 1, column=col_idx, value=val)
            c.font = regular_font
            c.border = thin_border
            if col_idx in [1, 5, 10]:
                c.alignment = Alignment(horizontal="center")

    # Column widths
    col_widths = [8, 36, 20, 18, 16, 14, 25, 22, 22, 16, 25]
    for idx, width in enumerate(col_widths, 1):
        ws_act.column_dimensions[get_column_letter(idx)].width = width

    output = io.BytesIO()
    wb.save(output)
    return output.getvalue()


def generate_pdf_report(activities: List[Dict[str, Any]], stats: Dict[str, Any], filters: Dict[str, str]) -> bytes:
    doc = fitz.open()
    page = doc.new_page(width=842, height=595)  # A4 Landscape for tabular presentation
    
    # Institutional Header
    page.draw_rect(fitz.Rect(0, 0, 842, 60), color=None, fill=(0.06, 0.09, 0.16)) # Dark navy
    page.insert_text((30, 26), "VIDYAVARDHAKA COLLEGE OF ENGINEERING", fontsize=14, fontname="helv", color=(1, 1, 1))
    page.insert_text((30, 45), "Autonomous Institution, Affiliated to VTU | Mysuru - 570002", fontsize=10, fontname="helv", color=(0.7, 0.8, 0.95))
    
    # Sub-header
    gen_time = datetime.now().strftime("%d %b %Y, %I:%M %p")
    page.insert_text((30, 85), "CONSOLIDATED ACCREDITATION COMPLIANCE REPORT (APPROVED ACTIVITIES)", fontsize=13, fontname="helv", color=(0.1, 0.15, 0.25))
    page.insert_text((30, 103), f"Report Period: {filters.get('from_date', 'All Time')} to {filters.get('to_date', 'Present')} | Generated: {gen_time} | Status: Verified Only", fontsize=9, fontname="helv", color=(0.4, 0.45, 0.5))

    # Metric Cards
    page.draw_rect(fitz.Rect(30, 115, 210, 165), color=(0.85, 0.9, 0.95), fill=(0.95, 0.98, 1.0))
    page.insert_text((42, 135), "Total Approved Submissions", fontsize=9, fontname="helv", color=(0.3, 0.35, 0.45))
    page.insert_text((42, 158), str(stats.get("totalApprovedSubmissions", 0)), fontsize=18, fontname="helv", color=(0.05, 0.4, 0.35))

    page.draw_rect(fitz.Rect(230, 115, 410, 165), color=(0.85, 0.9, 0.95), fill=(0.95, 0.98, 1.0))
    page.insert_text((242, 135), "Total Unique Activities", fontsize=9, fontname="helv", color=(0.3, 0.35, 0.45))
    page.insert_text((242, 158), str(stats.get("totalApprovedActivities", 0)), fontsize=18, fontname="helv", color=(0.1, 0.2, 0.45))

    page.draw_rect(fitz.Rect(430, 115, 810, 165), color=(0.85, 0.9, 0.95), fill=(0.98, 0.98, 0.99))
    dept_str = " | ".join([f"{k}: {v}" for k, v in stats.get("departmentBreakdown", {}).items()]) or "No approved data"
    cat_str = " | ".join([f"{k}: {v}" for k, v in stats.get("categoryBreakdown", {}).items()]) or "No approved data"
    page.insert_text((442, 135), f"Department Breakdown: {dept_str[:65]}", fontsize=9, fontname="helv", color=(0.2, 0.25, 0.3))
    page.insert_text((442, 155), f"Category Breakdown: {cat_str[:65]}", fontsize=9, fontname="helv", color=(0.2, 0.25, 0.3))

    # Table Header
    y = 190
    page.draw_rect(fitz.Rect(30, y, 810, y + 22), color=None, fill=(0.09, 0.15, 0.28))
    page.insert_text((35, y + 15), "Sl", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((55, y + 15), "Activity Title", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((250, y + 15), "Category", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((360, y + 15), "Dept", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((420, y + 15), "Date", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((505, y + 15), "Part.", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((550, y + 15), "Resource Person", fontsize=9, fontname="helv", color=(1, 1, 1))
    page.insert_text((710, y + 15), "Approval Date", fontsize=9, fontname="helv", color=(1, 1, 1))

    y += 26
    for idx, act in enumerate(activities, 1):
        if y > 540:
            page = doc.new_page(width=842, height=595)
            y = 40
            # Repeat mini table header
            page.draw_rect(fitz.Rect(30, y, 810, y + 20), color=None, fill=(0.09, 0.15, 0.28))
            page.insert_text((35, y + 14), "Sl", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((55, y + 14), "Activity Title", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((250, y + 14), "Category", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((360, y + 14), "Dept", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((420, y + 14), "Date", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((505, y + 14), "Part.", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((550, y + 14), "Resource Person", fontsize=9, fontname="helv", color=(1, 1, 1))
            page.insert_text((710, y + 14), "Approval Date", fontsize=9, fontname="helv", color=(1, 1, 1))
            y += 24

        bg = (0.97, 0.98, 0.99) if idx % 2 == 0 else (1, 1, 1)
        page.draw_rect(fitz.Rect(30, y - 4, 810, y + 16), color=(0.9, 0.92, 0.95), fill=bg)

        page.insert_text((35, y + 10), str(idx), fontsize=8, fontname="helv", color=(0.2, 0.2, 0.2))
        page.insert_text((55, y + 10), act.get("title", "")[:32], fontsize=8, fontname="helv", color=(0.1, 0.15, 0.25))
        page.insert_text((250, y + 10), act.get("category", "")[:18], fontsize=8, fontname="helv", color=(0.3, 0.35, 0.4))
        page.insert_text((360, y + 10), act.get("department", "")[:10], fontsize=8, fontname="helv", color=(0.3, 0.35, 0.4))
        page.insert_text((420, y + 10), act.get("date", "")[:14], fontsize=8, fontname="helv", color=(0.3, 0.35, 0.4))
        page.insert_text((505, y + 10), str(act.get("participants", ""))[:6], fontsize=8, fontname="helv", color=(0.1, 0.4, 0.35))
        page.insert_text((550, y + 10), act.get("resourcePerson", "")[:26], fontsize=8, fontname="helv", color=(0.3, 0.35, 0.4))
        app_date = act.get("approvedAt", "")[:10] if act.get("approvedAt") else "Approved"
        page.insert_text((710, y + 10), app_date, fontsize=8, fontname="helv", color=(0.3, 0.35, 0.4))

        y += 20

    if not activities:
        page.insert_text((35, y + 25), "No approved activities found matching the selected filters.", fontsize=11, fontname="helv", color=(0.6, 0.3, 0.3))

    pdf_bytes = doc.write()
    doc.close()
    return pdf_bytes

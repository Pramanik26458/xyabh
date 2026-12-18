#!/usr/bin/env python3
"""
MHTECHIN Platform - DOCX Documentation Suite Generator
Converts structured Markdown documentation into enterprise-styled Microsoft Word (.docx) documents.
"""

import os
import re
import sys
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

# --- Color Palette ---
COLOR_PRIMARY_HEX = "0052A3"     # MHTECHIN Deep Blue
COLOR_SECONDARY_HEX = "1E293B"   # Dark Slate Heading
COLOR_TEXT_HEX = "334155"        # Slate Body Text
COLOR_MUTED_HEX = "64748B"       # Muted Metadata
COLOR_BG_LIGHT_HEX = "F8FAFC"    # Code / Table Alt Background
COLOR_BORDER_HEX = "CBD5E1"      # Border Slate
COLOR_HEADER_BG_HEX = "0066CC"   # Table Header Blue
COLOR_CALLOUT_BG_HEX = "EFF6FF"  # Note Callout Background
COLOR_CALLOUT_BORDER = "3B82F6"  # Blue Callout Border

RGB_PRIMARY = RGBColor(0x00, 0x52, 0xA3)
RGB_SECONDARY = RGBColor(0x1E, 0x29, 0x3B)
RGB_TEXT = RGBColor(0x33, 0x41, 0x55)
RGB_MUTED = RGBColor(0x64, 0x74, 0x8B)


def set_cell_background(cell, fill_hex):
    """Sets background color of a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)


def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    """Sets internal margins/padding for a cell (in twips: 20 twips = 1 pt)."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>'
        f'<w:top w:w="{top}" w:type="dxa"/>'
        f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/>'
        f'<w:right w:w="{right}" w:type="dxa"/>'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)


def add_callout(doc, text, alert_type="NOTE"):
    """Adds a styled callout box with a colored left border."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, COLOR_CALLOUT_BG_HEX)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)

    # Left border only
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="none"/>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{COLOR_CALLOUT_BORDER}"/>'
        f'<w:bottom w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.15
    run_badge = p.add_run(f"[{alert_type.upper()}] ")
    run_badge.bold = True
    run_badge.font.name = "Calibri"
    run_badge.font.size = Pt(9.5)
    run_badge.font.color.rgb = RGB_PRIMARY

    run_text = p.add_run(text)
    run_text.font.name = "Calibri"
    run_text.font.size = Pt(9.5)
    run_text.font.color.rgb = RGB_TEXT
    doc.add_paragraph().paragraph_format.space_after = Pt(4)


def add_code_block(doc, code_text):
    """Adds a formatted code block in Consolas with a shaded background."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, COLOR_BG_LIGHT_HEX)
    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)

    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
        f'<w:left w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.1

    lines = code_text.strip().split("\n")
    for i, line in enumerate(lines):
        run = p.add_run(line + ("\n" if i < len(lines) - 1 else ""))
        run.font.name = "Consolas"
        run.font.size = Pt(8.5)
        run.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)


def render_markdown_table(doc, table_lines):
    """Parses markdown table lines and renders a styled docx table."""
    rows = []
    for line in table_lines:
        line = line.strip()
        if not line or not line.startswith("|"):
            continue
        # Split cells
        cells = [c.strip() for c in line.split("|")[1:-1]]
        # Skip separator line (e.g. |---|---|)
        if all(re.match(r"^:?-+:?$", c) for c in cells):
            continue
        rows.append(cells)

    if not rows:
        return

    col_count = max(len(r) for r in rows)
    tbl = doc.add_table(rows=len(rows), cols=col_count)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = True

    for r_idx, row_cells in enumerate(rows):
        is_header = (r_idx == 0)
        for c_idx in range(col_count):
            text = row_cells[c_idx] if c_idx < len(row_cells) else ""
            cell = tbl.cell(r_idx, c_idx)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_margins(cell, top=100, bottom=100, left=140, right=140)

            # Cell borders
            tcPr = cell._tc.get_or_add_tcPr()
            borders = parse_xml(
                f'<w:tcBorders {nsdecls("w")}>'
                f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
                f'<w:left w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
                f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
                f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{COLOR_BORDER_HEX}"/>'
                f'</w:tcBorders>'
            )
            tcPr.append(borders)

            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.15

            if is_header:
                set_cell_background(cell, COLOR_HEADER_BG_HEX)
                run = p.add_run(text)
                run.bold = True
                run.font.name = "Calibri"
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            else:
                if r_idx % 2 == 1:
                    set_cell_background(cell, "FFFFFF")
                else:
                    set_cell_background(cell, COLOR_BG_LIGHT_HEX)
                run = p.add_run(text)
                run.font.name = "Calibri"
                run.font.size = Pt(9)
                run.font.color.rgb = RGB_TEXT

    doc.add_paragraph().paragraph_format.space_after = Pt(6)


def format_inline_markdown(p, text):
    """Parses bold, code, and links in markdown and appends runs."""
    # Pattern to match `code` or **bold** or *italic*
    tokens = re.split(r"(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)", text)
    for tok in tokens:
        if not tok:
            continue
        if tok.startswith("`") and tok.endswith("`"):
            code_val = tok[1:-1]
            r = p.add_run(code_val)
            r.font.name = "Consolas"
            r.font.size = Pt(9)
            r.font.color.rgb = RGBColor(0x8B, 0x00, 0x00)
        elif tok.startswith("**") and tok.endswith("**"):
            bold_val = tok[2:-2]
            r = p.add_run(bold_val)
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(10)
            r.font.color.rgb = RGB_SECONDARY
        elif tok.startswith("*") and tok.endswith("*"):
            italic_val = tok[1:-1]
            r = p.add_run(italic_val)
            r.italic = True
            r.font.name = "Calibri"
            r.font.size = Pt(10)
            r.font.color.rgb = RGB_TEXT
        else:
            # Clean links [text](url) -> text
            clean_str = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", tok)
            r = p.add_run(clean_str)
            r.font.name = "Calibri"
            r.font.size = Pt(10)
            r.font.color.rgb = RGB_TEXT


def compile_markdown_to_docx(doc, md_content):
    """Parses markdown content and appends styled elements to doc."""
    lines = md_content.split("\n")
    in_code_block = False
    code_buffer = []
    in_table = False
    table_buffer = []

    for line in lines:
        stripped = line.strip()

        # Handle Code Fences
        if stripped.startswith("```"):
            if in_code_block:
                in_code_block = False
                add_code_block(doc, "\n".join(code_buffer))
                code_buffer = []
            else:
                if in_table:
                    render_markdown_table(doc, table_buffer)
                    table_buffer = []
                    in_table = False
                in_code_block = True
                code_buffer = []
            continue

        if in_code_block:
            code_buffer.append(line)
            continue

        # Handle Markdown Tables
        if stripped.startswith("|") and stripped.endswith("|"):
            in_table = True
            table_buffer.append(stripped)
            continue
        elif in_table:
            render_markdown_table(doc, table_buffer)
            table_buffer = []
            in_table = False

        if not stripped:
            continue

        # Horizontal rule
        if re.match(r"^---+$", stripped):
            continue

        # Callouts (> [!NOTE] ...)
        if stripped.startswith(">"):
            callout_text = stripped[1:].strip()
            alert_type = "NOTE"
            m = re.match(r"^\[!([A-Z]+)\]\s*(.*)", callout_text)
            if m:
                alert_type = m.group(1)
                callout_text = m.group(2)
            add_callout(doc, callout_text, alert_type)
            continue

        # Headings
        if stripped.startswith("# "):
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(14)
            h.paragraph_format.space_after = Pt(6)
            h.paragraph_format.keep_with_next = True
            r = h.add_run(stripped[2:])
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(18)
            r.font.color.rgb = RGB_PRIMARY
            continue
        elif stripped.startswith("## "):
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(12)
            h.paragraph_format.space_after = Pt(4)
            h.paragraph_format.keep_with_next = True
            r = h.add_run(stripped[3:])
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(14)
            r.font.color.rgb = RGB_SECONDARY
            continue
        elif stripped.startswith("### "):
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(10)
            h.paragraph_format.space_after = Pt(3)
            h.paragraph_format.keep_with_next = True
            r = h.add_run(stripped[4:])
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(12)
            r.font.color.rgb = RGBColor(0x33, 0x41, 0x55)
            continue
        elif stripped.startswith("#### "):
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(8)
            h.paragraph_format.space_after = Pt(2)
            h.paragraph_format.keep_with_next = True
            r = h.add_run(stripped[5:])
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(11)
            r.font.color.rgb = RGBColor(0x47, 0x55, 0x69)
            continue

        # Bullet List Items
        if stripped.startswith("- ") or stripped.startswith("* "):
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            format_inline_markdown(p, stripped[2:])
            continue

        # Numbered List Items
        m_num = re.match(r"^\d+\.\s+(.*)", stripped)
        if m_num:
            p = doc.add_paragraph(style="List Number")
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            format_inline_markdown(p, m_num.group(1))
            continue

        # Standard Paragraph
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.15
        format_inline_markdown(p, stripped)

    if in_table and table_buffer:
        render_markdown_table(doc, table_buffer)
    if in_code_block and code_buffer:
        add_code_block(doc, "\n".join(code_buffer))


def add_document_header(doc, title, doc_num, subtitle="Technical Architecture & Operations Manual"):
    """Adds a standardized executive title block at the top of the Word doc."""
    # Document Header Band
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, COLOR_PRIMARY_HEX)
    set_cell_margins(cell, top=240, bottom=240, left=240, right=240)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)

    r_pre = p.add_run("MHTECHIN PLATFORM DOCUMENTATION  •  DOC-" + doc_num + "\n")
    r_pre.font.name = "Calibri"
    r_pre.font.size = Pt(8.5)
    r_pre.font.color.rgb = RGBColor(0xBA, 0xE6, 0xFD)
    r_pre.bold = True

    r_title = p.add_run(title + "\n")
    r_title.font.name = "Calibri"
    r_title.font.size = Pt(20)
    r_title.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    r_title.bold = True

    r_sub = p.add_run(subtitle)
    r_sub.font.name = "Calibri"
    r_sub.font.size = Pt(10)
    r_sub.font.color.rgb = RGBColor(0xE0, 0xF2, 0xFE)

    # Metadata row
    meta_p = doc.add_paragraph()
    meta_p.paragraph_format.space_before = Pt(6)
    meta_p.paragraph_format.space_after = Pt(14)
    meta_p.paragraph_format.line_spacing = 1.1

    r_meta = meta_p.add_run(
        "Platform: MHTECHIN AI Social Media Content Management   |   "
        "Classification: Enterprise Confidential   |   "
        "Date: November 2026   |   Version: 1.0"
    )
    r_meta.font.name = "Calibri"
    r_meta.font.size = Pt(8.5)
    r_meta.font.color.rgb = RGB_MUTED

    # Page Margins
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

        # Footer
        footer = section.footer
        f_p = footer.paragraphs[0]
        f_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        f_run = f_p.add_run("MHTECHIN AI Social Media Platform  •  Confidential")
        f_run.font.name = "Calibri"
        f_run.font.size = Pt(8)
        f_run.font.color.rgb = RGB_MUTED


def build_docx(output_path, title, doc_num, subtitle, source_files):
    """Builds a single .docx file from a list of markdown source files."""
    doc = Document()
    add_document_header(doc, title, doc_num, subtitle)

    for src_file in source_files:
        if os.path.exists(src_file):
            with open(src_file, "r", encoding="utf-8") as f:
                content = f.read()
            compile_markdown_to_docx(doc, content)
            doc.add_paragraph().paragraph_format.space_after = Pt(8)
        else:
            print(f"Warning: Source file {src_file} not found.")

    doc.save(output_path)
    size_kb = os.path.getsize(output_path) / 1024
    print(f"Generated: {output_path} ({size_kb:.1f} KB)")


def main():
    os.makedirs("docs", exist_ok=True)

    # Complete document specifications (00 through 16)
    doc_specs = [
        {
            "filename": "00-Project-Overview.docx",
            "doc_num": "00",
            "title": "MHTECHIN Platform - Project Overview & Business Requirements",
            "subtitle": "Executive Summary, Business Problem, Core Capabilities & User Roles",
            "sources": [
                "README.md",
                "docs/architecture/system-overview.md",
                "docs/quality-assurance/implementation-status.md",
            ],
        },
        {
            "filename": "01-System-Architecture.docx",
            "doc_num": "01",
            "title": "MHTECHIN Platform - System Architecture & Technical Specifications",
            "subtitle": "Distributed Topology, ADR Records, Data Flow & Security Modeling",
            "sources": [
                "docs/architecture/system-overview.md",
                "docs/architecture/architecture-decisions.md",
                "docs/architecture/application-data-flow.md",
                "docs/architecture/security-architecture.md",
            ],
        },
        {
            "filename": "02-Frontend-Documentation.docx",
            "doc_num": "02",
            "title": "MHTECHIN Platform - Frontend Subsystems & Client Architecture",
            "subtitle": "React 18 SPA, Vite, Zustand State Stores, Route Guards & UI System",
            "sources": [
                "frontend/README.md",
                "docs/frontend/README.md",
                "docs/frontend/authentication.md",
                "docs/frontend/employee-dashboard.md",
                "docs/frontend/content-studio.md",
                "docs/frontend/trend-discovery.md",
                "docs/frontend/my-content.md",
                "docs/frontend/admin-dashboard.md",
                "docs/frontend/employee-management.md",
                "docs/frontend/ai-assistant.md",
                "docs/frontend/notifications.md",
                "docs/frontend/publishing-interface.md",
                "docs/frontend/state-management.md",
                "docs/frontend/api-services.md",
                "docs/frontend/routing.md",
                "docs/frontend/ui-components.md",
            ],
        },
        {
            "filename": "03-Backend-Documentation.docx",
            "doc_num": "03",
            "title": "MHTECHIN Platform - Backend Architecture & REST API Service Guide",
            "subtitle": "Express Modular Monolith, TypeScript, Middleware, Zod & Pino Logging",
            "sources": [
                "backend/README.md",
                "docs/backend/README.md",
                "docs/backend/project-structure.md",
                "docs/backend/application-lifecycle.md",
                "docs/backend/middleware.md",
                "docs/backend/validation.md",
                "docs/backend/error-handling.md",
                "docs/backend/logging.md",
                "docs/backend/security.md",
            ],
        },
        {
            "filename": "04-Authentication-and-User-Management.docx",
            "doc_num": "04",
            "title": "MHTECHIN Platform - Authentication & User Role Administration",
            "subtitle": "Domain Gate (@mhtechin.com), 2-Step OTP, JWT Rotation & Last-Admin Guard",
            "sources": [
                "docs/modules/authentication/README.md",
                "docs/modules/user-management/README.md",
                "docs/frontend/authentication.md",
                "docs/api/authentication-api.md",
                "docs/api/user-api.md",
            ],
        },
        {
            "filename": "05-Content-Management.docx",
            "doc_num": "05",
            "title": "MHTECHIN Platform - Content Management & Multi-Platform Authoring",
            "subtitle": "Multi-Platform Copy Adaptations, Character Limits & Draft Lifecycles",
            "sources": [
                "docs/modules/content-management/README.md",
                "docs/frontend/content-studio.md",
                "docs/api/content-api.md",
            ],
        },
        {
            "filename": "06-AI-Content-Generation.docx",
            "doc_num": "06",
            "title": "MHTECHIN Platform - AI Content Studio & Web Research Integration",
            "subtitle": "Groq Cloud LLMs, LangChain Structured Outputs & Tavily Web Search",
            "sources": [
                "docs/modules/ai-content-generation/README.md",
                "docs/integrations/groq.md",
                "docs/integrations/langchain.md",
                "docs/integrations/tavily.md",
                "docs/api/ai-api.md",
            ],
        },
        {
            "filename": "07-Approval-Workflow.docx",
            "doc_num": "07",
            "title": "MHTECHIN Platform - Editorial Review & Approval Workflow",
            "subtitle": "Admin Queue, Concurrency Locking (expectedVersion) & Audit Snapshots",
            "sources": [
                "docs/modules/approval-workflow/README.md",
                "docs/frontend/admin-dashboard.md",
                "docs/api/approval-api.md",
            ],
        },
        {
            "filename": "08-Notifications-Subsystem.docx",
            "doc_num": "08",
            "title": "MHTECHIN Platform - In-App Notification System",
            "subtitle": "Persistent Alerts, Unread Counters, Review Triggers & Ownership Guards",
            "sources": [
                "docs/modules/notifications/README.md",
                "docs/frontend/notifications.md",
                "docs/api/notification-api.md",
            ],
        },
        {
            "filename": "09-Media-Management.docx",
            "doc_num": "09",
            "title": "MHTECHIN Platform - Media Management & Cloudinary CDN Integration",
            "subtitle": "Buffer Upload Streaming, MIME Verification, Size Limits & Asset Linking",
            "sources": [
                "docs/modules/media-management/README.md",
                "docs/integrations/cloudinary.md",
                "docs/api/media-api.md",
            ],
        },
        {
            "filename": "10-Publishing-and-Buffer.docx",
            "doc_num": "10",
            "title": "MHTECHIN Platform - Social Media Publishing & Buffer Integration",
            "subtitle": "Buffer GraphQL API, Channel Verification, Facebook/Instagram & Scheduling",
            "sources": [
                "docs/modules/publishing/README.md",
                "docs/integrations/buffer.md",
                "docs/integrations/facebook.md",
                "docs/integrations/instagram.md",
                "docs/api/publishing-api.md",
            ],
        },
        {
            "filename": "11-Analytics-and-Reporting.docx",
            "doc_num": "11",
            "title": "MHTECHIN Platform - Analytics Engine & Performance Tracking",
            "subtitle": "Engagement Aggregation, Post Reach Metrics & Future Roadmap Specifications",
            "sources": [
                "docs/modules/analytics/README.md",
            ],
        },
        {
            "filename": "12-Database-Documentation.docx",
            "doc_num": "12",
            "title": "MHTECHIN Platform - PostgreSQL Database & Prisma Schema Reference",
            "subtitle": "Relational Data Models, ER Diagrams, Migration History & DB Operations",
            "sources": [
                "docs/database/README.md",
                "docs/database/database-design.md",
                "docs/database/schema-reference.md",
                "docs/database/entity-relationships.md",
                "docs/database/migrations.md",
                "docs/database/database-operations.md",
            ],
        },
        {
            "filename": "13-API-Reference.docx",
            "doc_num": "13",
            "title": "MHTECHIN Platform - Complete REST API Endpoint Reference",
            "subtitle": "HTTP Contracts, Payloads, Status Codes, Envelopes & Error Definitions",
            "sources": [
                "docs/api/README.md",
                "docs/api/authentication-api.md",
                "docs/api/user-api.md",
                "docs/api/content-api.md",
                "docs/api/approval-api.md",
                "docs/api/media-api.md",
                "docs/api/ai-api.md",
                "docs/api/notification-api.md",
                "docs/api/publishing-api.md",
                "docs/api/admin-api.md",
            ],
        },
        {
            "filename": "14-External-Integrations.docx",
            "doc_num": "14",
            "title": "MHTECHIN Platform - External Cloud Integrations & SDKs",
            "subtitle": "Groq, LangChain, Tavily, Cloudinary, Buffer, Meta, Google & Redis",
            "sources": [
                "docs/integrations/README.md",
                "docs/integrations/groq.md",
                "docs/integrations/langchain.md",
                "docs/integrations/tavily.md",
                "docs/integrations/cloudinary.md",
                "docs/integrations/buffer.md",
                "docs/integrations/linkedin.md",
                "docs/integrations/instagram.md",
                "docs/integrations/facebook.md",
                "docs/integrations/youtube.md",
                "docs/integrations/email-provider.md",
                "docs/integrations/redis-bullmq.md",
            ],
        },
        {
            "filename": "15-Deployment-Guide.docx",
            "doc_num": "15",
            "title": "MHTECHIN Platform - Deployment, DevOps & Production Guide",
            "subtitle": "Local Onboarding, Environment Reference, Docker, PM2 & 25-Point Checklist",
            "sources": [
                "docs/deployment/README.md",
                "docs/deployment/local-development.md",
                "docs/deployment/environment-variables.md",
                "docs/deployment/frontend-deployment.md",
                "docs/deployment/backend-deployment.md",
                "docs/deployment/database-deployment.md",
                "docs/deployment/production-checklist.md",
                "docs/deployment/troubleshooting.md",
            ],
        },
        {
            "filename": "16-Testing-and-QA.docx",
            "doc_num": "16",
            "title": "MHTECHIN Platform - Testing Strategy & Quality Assurance Audit",
            "subtitle": "Pyramid Overview, Mock vs Real Postgres Suites, Verification Proofs & Roadmap",
            "sources": [
                "docs/testing/README.md",
                "docs/testing/testing-strategy.md",
                "docs/testing/unit-testing.md",
                "docs/testing/integration-testing.md",
                "docs/testing/database-testing.md",
                "docs/testing/api-testing.md",
                "docs/quality-assurance/README.md",
                "docs/quality-assurance/implementation-status.md",
                "docs/quality-assurance/verification-report.md",
                "docs/quality-assurance/known-limitations.md",
                "docs/quality-assurance/future-roadmap.md",
                "docs/quality-assurance/documentation-completion-report.md",
            ],
        },
    ]

    print("=" * 70)
    print("MHTECHIN Platform - Building DOCX Documentation Suite (00 to 16)")
    print("=" * 70)

    for spec in doc_specs:
        out_file = os.path.join("docs", spec["filename"])
        build_docx(
            output_path=out_file,
            title=spec["title"],
            doc_num=spec["doc_num"],
            subtitle=spec["subtitle"],
            source_files=spec["sources"],
        )

    print("=" * 70)
    print(f"Successfully generated all {len(doc_specs)} DOCX documentation files in docs/")
    print("=" * 70)


if __name__ == "__main__":
    main()

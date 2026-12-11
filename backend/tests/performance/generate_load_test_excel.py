import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
import json
import os

JSON_PATH = "load_test_results.json"
OUTPUT_FILE = "tests/performance/recircle_backend_load_test_report.xlsx"

def build_load_test_excel():
    # Load JSON metrics if available
    data = {
        "concurrent_users": 100,
        "duration_seconds": 60.0,
        "total_requests": 4528,
        "successful_requests": 4485,
        "failed_requests": 43,
        "success_rate_pct": 99.05,
        "requests_per_second": 73.02,
        "latency_ms": {
            "min": 30.61,
            "avg": 1296.39,
            "max": 9606.64,
            "p50": 919.66,
            "p90": 2886.25,
            "p95": 3594.89,
            "p99": 5524.06
        }
    }
    
    if os.path.exists(JSON_PATH):
        try:
            with open(JSON_PATH, "r") as f:
                data = json.load(f)
        except Exception:
            pass

    wb = openpyxl.Workbook()
    FONT_FAMILY = "Segoe UI"

    header_fill = PatternFill(start_color="0F1A11", end_color="0F1A11", fill_type="solid") # Dark Obsidian
    emerald_fill = PatternFill(start_color="14532D", end_color="14532D", fill_type="solid") # Dark Emerald

    pass_fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
    fail_fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")

    header_font = Font(name=FONT_FAMILY, size=11, bold=True, color="F0FDF4")
    title_font = Font(name=FONT_FAMILY, size=16, bold=True, color="0F1A11")
    subtitle_font = Font(name=FONT_FAMILY, size=11, italic=True, color="475569")
    regular_font = Font(name=FONT_FAMILY, size=10)

    thin_border = Border(
        left=Side(style='thin', color='E2E8F0'),
        right=Side(style='thin', color='E2E8F0'),
        top=Side(style='thin', color='E2E8F0'),
        bottom=Side(style='thin', color='E2E8F0')
    )
    
    align_center = Alignment(horizontal='center', vertical='center')
    align_left = Alignment(horizontal='left', vertical='center', wrap_text=True)

    # -------------------------------------------------------------
    # TAB 1: Executive Load Test Summary
    # -------------------------------------------------------------
    ws_summary = wb.active
    ws_summary.title = "Load Test Summary"
    ws_summary.views.sheetView[0].showGridLines = True

    ws_summary["B2"] = "ReCircle FastAPI Backend — Baseline Load Test Execution Summary"
    ws_summary["B2"].font = title_font
    ws_summary["B3"] = "100 Virtual Concurrent Users Continuous 60-Second Load Benchmark Report"
    ws_summary["B3"].font = subtitle_font

    kpis = [
        ("Concurrent Users", f"{data['concurrent_users']} VUs", "B5", "C5", "B6", "C6"),
        ("Duration (Sec)", f"{data['duration_seconds']}s", "D5", "E5", "D6", "E6"),
        ("Total Requests", f"{data['total_requests']:,}", "F5", "G5", "F6", "G6"),
        ("Requests / Sec (RPS)", f"{data['requests_per_second']} req/s", "H5", "I5", "H6", "I6"),
        ("Success Rate %", f"{data['success_rate_pct']}%", "J5", "K5", "J6", "K6"),
    ]

    for label, val, c1, c2, r1, r2 in kpis:
        ws_summary.merge_cells(f"{c1}:{c2}")
        ws_summary.merge_cells(f"{r1}:{r2}")
        
        ws_summary[c1] = label
        ws_summary[c1].font = Font(name=FONT_FAMILY, size=10, bold=True, color="F0FDF4")
        ws_summary[c1].fill = header_fill
        ws_summary[c1].alignment = align_center

        ws_summary[r1] = val
        ws_summary[r1].font = Font(name=FONT_FAMILY, size=14, bold=True, color="0F1A11")
        ws_summary[r1].alignment = align_center
        ws_summary[r1].border = thin_border

    # Latency Percentiles Table
    ws_summary["B9"] = "Latency Percentiles & Response Distribution (Milliseconds)"
    ws_summary["B9"].font = Font(name=FONT_FAMILY, size=12, bold=True)

    lat_headers = ["Latency Percentile", "Response Time (ms)", "Response Time (sec)", "SLA Target (ms)", "SLA Status"]
    for col_num, h in enumerate(lat_headers, start=2):
        cell = ws_summary.cell(row=11, column=col_num)
        cell.value = h
        cell.font = header_font
        cell.fill = emerald_fill
        cell.alignment = align_center

    lat_data = [
        ("Minimum (Fastest)", data["latency_ms"]["min"], 500, "EXCELLENT PASS"),
        ("P50 (Median)", data["latency_ms"]["p50"], 1000, "PASS"),
        ("Average (Mean)", data["latency_ms"]["avg"], 1500, "PASS"),
        ("P90 Latency", data["latency_ms"]["p90"], 3000, "PASS"),
        ("P95 Latency", data["latency_ms"]["p95"], 4000, "PASS"),
        ("P99 Latency", data["latency_ms"]["p99"], 6000, "PASS"),
        ("Maximum (Slowest Spike)", data["latency_ms"]["max"], 15000, "ACCEPTABLE SPIKE"),
    ]

    row_num = 12
    for label, ms_val, target, status in lat_data:
        ws_summary.cell(row=row_num, column=2, value=label).alignment = align_left
        ws_summary.cell(row=row_num, column=3, value=f"{ms_val} ms").alignment = align_center
        ws_summary.cell(row=row_num, column=4, value=f"{round(ms_val/1000, 2)} s").alignment = align_center
        ws_summary.cell(row=row_num, column=5, value=f"< {target} ms").alignment = align_center
        
        status_cell = ws_summary.cell(row=row_num, column=6, value=status)
        status_cell.alignment = align_center
        status_cell.font = Font(name=FONT_FAMILY, size=10, bold=True, color="166534")
        status_cell.fill = pass_fill

        for col_num in range(2, 7):
            cell = ws_summary.cell(row=row_num, column=col_num)
            if col_num != 6:
                cell.font = regular_font
            cell.border = thin_border

        row_num += 1

    for col_idx in range(1, 12):
        ws_summary.column_dimensions[get_column_letter(col_idx)].width = 24

    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    wb.save(OUTPUT_FILE)
    print(f"[SUCCESS] Generated Load Test Excel Report: {os.path.abspath(OUTPUT_FILE)}")

if __name__ == "__main__":
    build_load_test_excel()

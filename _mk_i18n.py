#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 짝지어 data/i18n-pairs.json 과 i18n.js 를 만든다.

번역은 data/_nodes.json 의 순서와 같은 TR 목록으로 준다(원문을 다시 타이핑하지 않기 위해).

사용법: python3 _mk_i18n.py          (누락 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
RUNTIME = pathlib.Path("/workspace/work/tpl/i18n.js")

TITLE_EN = "Afterhours — 57 hours a month, before it comes"
META_EN = {
    "og:locale": "en_US",
    "og:title": "57 hours a month, before it comes",
    "og:description": "A weekday loses an hour, a Saturday or holiday loses none, and a month is capped at 57 hours. Overtime entries recomputed row by row. Never sent.",
    "twitter:title": "Afterhours — 57 hours a month, before it comes",
    "twitter:description": "One hour off on weekdays, none on rest days, 57 hours a month. An overtime log recomputed by the formula.",
    "og:image:alt": "Afterhours screen — credited overtime and the 57-hour month against eight signals",
}

TR = [
    "Afterhours — 57 hours a month, before it comes",
    "Skip to the log",
    "Afterhours home",
    "Overtime credit check",
    "Main sections",
    "Log",
    "Verdict",
    "By person",
    "To do",
    "Report",
    "Rules",
    "57 hours a month,",
    "before it comes",
    "Overtime pay needs an order, and credited hours are not the clock read straight off. A public holiday or a Saturday counts every hour worked that day, and any other day counts the hours worked minus one. A day under an hour adds nothing, and the month's total drops anything under an hour. On top of that, the ordered hours paid in a month cannot pass 57 — the four-hour daily cap ended on 1 October 2026, but the 57 stays. This tool sets an order-and-hours log against eight signals and points, row by row, to credited hours that disagree with the formula, orders dated after the work, and months past 57 hours. Run it before the payroll close, or before a check of how the hours were paid. The log is neither stored nor sent.",
    "Try the sample",
    "Check my own log",
    "How it judges",
    "sample entries",
    "signals",
    "log fields",
    "sent",
    "Sample overtime verdict summary",
    "Sample · 17 fictional entries",
    "17 rows · 15 fields",
    "12 findings",
    "Month totals — Lee Jun-ho 68.5 hours (past the 57-hour cap) · Kim Min-ji 30 hours · Park So-yeon 7 hours",
    "Lee Jun-ho",
    "Kim Min-ji",
    "Park So-yeon",
    "Person · day",
    "Where it fails",
    "Lee Jun-ho · November",
    "Over the month cap",
    "68.5 hours claimed — cap 57",
    "Kim Min-ji · 11-11",
    "Over a day",
    "14 hours worked, 14 credited",
    "Park So-yeon · 11-06",
    "Under an hour",
    "0.7 hours worked, 1 credited",
    "105.5 hours claimed",
    "91.5 hours by formula",
    "1 over the cap",
    "01 — Log",
    "One line per overtime entry is enough",
    "A header line, then one line per overtime entry. Commas and tabs both work, and a table copied from Excel pastes straight in. Dates in 2026-11-04 form, and start and end as 18:00. The day kind takes weekday, Saturday or holiday — a holiday follows the log because the page has no calendar, and a blank is settled by the weekday. The order date is the day the order was given, and the approver is the person who gave it. Write the hours already credited in the log into the credited column; this tool recomputes them from the hours worked and the day kind and compares. Put an exception only where a disaster or a shift-work post lets the month pass 57 hours. The log is read inside the browser only.",
    "Overtime order and hours log",
    "Choose a log file",
    "Sample — formula and month cap out of line",
    "Sample — a log counted by the formula",
    "Judge",
    "Clear",
    "Header example — date, name, unit, grade, day, order date, approver, start, end, credited hours, reason, exception, substitute day, month close, note. Similar column names are recognised; missing ones are skipped.",
    "02 — Verdict",
    "Do these credited hours match the formula?",
    "Each of the eight signals looks at a different place. Who and when: can the entry be fixed by name, unit, grade and date? Order: is the order date no later than the work, and is there an approver? Hours worked: do start and end run forwards? Formula: does the hours worked, counted again with the day kind, match the credit within an hour? Day total: do one person's entries on a day avoid overlapping and stay under 12 hours? Month 57 hours: is the month's claimed total inside 57, or is there an exception? Weekday and holiday: does the day kind match the weekday, and does rest-day work carry a reason? Close and settle: is there a closing date, inside the 5th of the following month? Each signal loses points in proportion to the rows it catches.",
    "Log score",
    "High",
    "Medium",
    "Low",
    "Eight signals",
    "What was found",
    "Severity filter",
    "All",
    "03 — By person",
    "Which month to look at first",
    "One bar is one overtime entry, and its length is how much identity, order, hours, formula and close that row carries. The month bars below are the claimed credited hours per person and month, and the black line is 57 hours — a bar past it is time that cannot be paid for that month unless an exception is recorded. The figure beside a bar is the claimed and the recomputed hours.",
    "Row completeness",
    "90 and above",
    "75–90",
    "Below 75",
    "Entries",
    "People",
    "Claimed total",
    "Over the cap",
    "Month total — claimed and formula",
    "57-hour cap",
    "Inside the cap",
    "Over the cap",
    "Person, month, credited hours",
    "Issue filter",
    "Formula",
    "Order",
    "Time",
    "Close",
    "Hours worked",
    "Claimed",
    "04 — To do",
    "Three things to change now",
    "Start with the signal that lost the most. For a row that disagrees with the formula, recheck the hours worked and the day kind, subtract an hour on a weekday, and add none on a Saturday or holiday. For a month past 57 hours, gather that month's orders again: unless a disaster or shift-work exception applies, those hours cannot be carried to another month. For an order dated after the work, check whether a reason was recorded; without one the hours come out of the credit. After fixing, run the same log again and note how the score and the finding count moved.",
    "Check list",
    "05 — Report",
    "Put the conditions beside the numbers",
    "How many rows out of how many, for which people and which months, against which formula and cap. This report does not find that the hours were worked or that anything was claimed improperly, holds no one responsible, and does not replace an audit or a disciplinary action. It only lists what to look at again before the payroll close.",
    "Copy text",
    "Save Markdown",
    "Save TXT",
    "Save JSON",
    "Save CSV",
    "Print · PDF",
    "06 — Rules",
    "What is counted, and what is not",
    "The order comes first, the hours after",
    "Article 15(1) of the Public Officials' Allowances Regulation provides overtime pay for a person who works outside the prescribed hours under an order to work. A row with no order date or approver is therefore a place to look again. Article 15(7) has the minister manage the ordered hours by institution and unit and check how they are paid, which is what this tool prepares for.",
    "An hour off on weekdays, none on rest days",
    "Article 15(5)2 computes the monthly overtime of a non-shift official by adding, for a public holiday or Saturday, every hour worked that day, and for any other day the hours worked minus one. A day under an hour adds nothing, and the month's total drops anything under an hour. This tool counts again by that formula and flags a claim more than an hour away from it. The four-hour daily cap was abolished from 1 October 2026, so no daily cap is applied here.",
    "57 hours a month, with exceptions kept apart",
    "Article 15(4) caps the ordered hours paid in a month at 57, with exceptions for shift workers, disaster and disaster-relief work, and unavoidable cases set by the personnel authority. This tool checks the exception cell when a month passes 57 and, where it is empty, treats the excess as time that cannot be paid. A substitute day written before the work is read as a date out of order.",
    "A low score means “this log cannot show the credited hours and the 57-hour cap”. It is not a judgment on whether the hours were worked, on improper claiming, or on anyone's responsibility, and does not replace an audit or a disciplinary action. Where an institution sets other hours or a cap by rule or guidance, that prevails. This page is not an audit or a staff appraisal.",
    "A static page that compares the identity, order, hours worked, credited formula, day total, 57-hour month, weekday and holiday, and closing of an overtime order-and-hours log against eight signals and points, row by row, to hours that disagree with the formula and months past the cap. The log is neither stored nor sent anywhere.",
    "Footer links",
    "GitHub repository",
    "Guide",
    "MIT licence",
    "Made by",
    "© 2026 Song Chang-gi · MIT License · no personal data",
    "Version",
    "· zero external CDN · static page"
]


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    if len(nodes) != len(TR):
        print(f"노드 {len(nodes)}개 · 번역 {len(TR)}개 — 개수가 다릅니다")
        for i in range(max(len(nodes), len(TR))):
            a = nodes[i] if i < len(nodes) else "(없음)"
            b = TR[i] if i < len(TR) else "(없음)"
            print(f"  {i + 1}: {a[:40]}  ||  {b[:40]}")
        return 1
    pairs = dict(zip(nodes, TR))
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = RUNTIME.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

/*!
 * app.js — Afterhours 화면. 셈은 afterhours.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, rowVerdict, fmtDate, fmtHour, classifyRow, MONTH_CAP } from "./afterhours.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rr = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const hr = (v) => (v === null || v === undefined ? "—" : `${NF.format(v)}h`);

const VERDICT = {
  ko: {
    order: "명령 흠", formula: "산식 차", clock: "시간 이상", kind: "구분 이상",
    open: "마감 없음", late: "마감 지연", month: "월 상한", ontime: "정상",
  },
  en: {
    order: "Order", formula: "Formula gap", clock: "Hours", kind: "Day kind",
    open: "Not closed", late: "Closed late", month: "Month cap", ontime: "Clear",
  },
};

const T = {
  ko: {
    ready: (s) => `근무 ${NF.format(s.rows)}행 · ${NF.format(s.persons)}명 ${NF.format(s.months)}개월 · 신고 ${NF.format(s.claimed)}h · 산식 ${NF.format(s.calc)}h · 기준일 ${s.ruleDate}`,
    empty: "초과근무 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 일자(또는 성명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    band: { ready: "급여 마감에 쓸 수 있습니다", partial: "확인할 행이 남아 있습니다", poor: "산식과 상한을 다시 봐야 합니다", blocked: "월 상한을 넘었거나 명령이 늦은 행이 있습니다" },
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 원본 근무명령과 실제 근무의 대조입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    countCell: (n) => (n ? NF.format(n) : "—"),
    mapNote: (rows) => `${NF.format(rows)}행 · 90점 선을 넘은 행`,
    monthNote: (n, peak) => `${NF.format(n)}개 사람·달 · 가장 높은 달 ${NF.format(peak)}h`,
    identNote: (n) => `${rr(n)}`,
    identHint: (n) => (n ? "값 위에 마우스를 두면 그 행의 판정이 보입니다." : "이 유형에 걸린 행이 없습니다."),
    identEmpty: "이 유형에 걸린 행이 없습니다.",
    fixEmpty: "모든 신호가 만점입니다. 원본 근무명령과 실제 근무를 대조하세요.",
    fixLost: (lost) => `−${lost.toFixed(1)}점`,
    fixNote: (n) => `확인 목록 ${NF.format(n)}건`,
    next: {
      roster: "성명·부서·직급이 빈 행부터 채우고, 같은 사람 같은 날 같은 시작 시각의 두 행은 하나인지 확인합니다.",
      order: "명령일과 승인자를 채우고, 근무일보다 늦은 명령은 사후 명령 사유가 있는지 확인합니다.",
      clock: "시작·종료 시각이 뒤집히거나 1시간이 안 되는 행은 실제 출퇴근 기록과 대조합니다.",
      formula: "그날 근무한 시간과 구분을 다시 확인해 평일은 1시간을 빼고, 토요일·공휴일은 빼지 않고 적습니다.",
      daily: "같은 날 두 건이 겹치는 행은 하나로 합치고, 하루 12시간을 넘는 날은 근무 실태를 확인합니다.",
      monthly: "57시간을 넘긴 달은 근무명령을 다시 모아 보고, 예외가 아니면 다음 달로 넘길 수 없는 시간입니다.",
      kind: "구분을 요일과 맞추고, 휴일 근무에는 사유를 적습니다.",
      close: "그 달 마감일을 적고, 대체휴무가 근무일보다 앞서 있으면 순서를 확인합니다.",
    },
    report: (r) => [
      `초과근무 대장 ${NF.format(r.stats.rows)}행(${NF.format(r.stats.persons)}명, ${NF.format(r.stats.months)}개 사람·달)을 여덟 신호에 견주어 ${d1(r.score)}점(${r.grade})으로 보았습니다. 기준일은 ${r.ruleDate}이고, 평일 1시간 공제·토요일과 공휴일 전액·월 57시간 상한을 적용했습니다.`,
      `신고 인정시간 합계 ${NF.format(r.stats.claimed)}시간, 산식으로 다시 센 값 ${NF.format(r.stats.calc)}시간으로 ${NF.format(Math.round((r.stats.claimed - r.stats.calc) * 10) / 10)}시간 차이가 납니다. 산식과 1시간 넘게 다른 행은 ${NF.format(r.stats.mismatch)}행입니다.`,
      `월 57시간을 넘은 사람·달은 ${NF.format(r.stats.over)}건이고, 가장 높은 달은 ${NF.format(r.stats.peak)}시간입니다. 명령일이 근무일보다 늦은 행은 ${NF.format(r.stats.orderAfter)}행입니다.`,
      r.stats.worst ? `가장 낮은 행은 ${r.stats.worst.title} ${fmtDate(r.stats.worst.date)}의 ${d1(r.stats.worst.score)}점이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.` : "행별 점수를 계산할 수 없습니다.",
      "이 검산은 실제 근무 여부나 부정 수령을 판정하지 않으며, 원본 근무명령·출퇴근 기록과 대조하기 전의 자체 점검입니다.",
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 선택해 복사해 주세요.",
    savedTxt: "TXT로 저장했습니다.",
    savedJson: "JSON으로 저장했습니다.",
    savedMd: "Markdown으로 저장했습니다.",
    savedCsv: "CSV로 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 기간만 잘라 넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다. CSV·TSV 텍스트로 저장해 다시 시도해 주세요.",
    code: {
      name_missing: { title: (d) => `성명이 없는 행 ${NF.format(d.n)}건`, text: () => "성명이 없으면 누구의 인정시간인지 셀 수 없습니다." },
      dept_missing: { title: (d) => `부서가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 부서가 없으면 기관·부서별 근무명령 시간을 셀 수 없습니다.` },
      rank_missing: { title: (d) => `직급이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 직급은 수당 지급 대상과 단가를 가르는 단서입니다.` },
      date_missing: { title: (d) => `일자를 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 일자가 없으면 월 상한과 요일을 정할 수 없습니다. 2026-11-04 형식으로 적으세요.` },
      dup_row: { title: (d) => `같은 사람·날·시작 시각이 겹치는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 한 근무를 두 번 적었는지 확인하세요.` },
      order_missing: { title: (d) => `명령일이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 근무명령이 없는 시간은 시간외근무수당의 대상이 아닙니다.` },
      order_after: { title: (d) => `명령일이 근무일보다 늦은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 명령 ${d.order}, 근무 ${d.date}입니다. 사후 명령 사유가 있는지 확인하세요.` },
      approver_missing: { title: (d) => `승인자가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 누가 명령했는지 없으면 지급 근거가 약해집니다.` },
      clock_missing: { title: (d) => `시작·종료 시각이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 시각이 없으면 실근무와 인정시간을 견줄 수 없습니다.` },
      clock_order: { title: (d) => `종료가 시작보다 이른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 자정을 넘긴 근무면 날짜를 함께 적으세요.` },
      under_hour: { title: (d) => `실근무가 1시간이 안 되는데 인정한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 실근무 ${NF.format(d.v)}시간입니다. 1시간 미만인 날은 월 합계에 더하지 않습니다.` },
      day_long: { title: (d) => `실근무가 12시간을 넘는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)}시간입니다. 근무 실태와 휴식 여부를 확인하세요.` },
      claim_missing: { title: (d) => `인정시간이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 산식으로는 ${NF.format(d.v)}시간입니다. 신고 시간을 적거나, 인정하지 않았다면 0을 적으세요.` },
      claim_mismatch: { title: (d) => `신고 인정시간이 산식과 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 실근무 ${NF.format(d.worked)}시간에서 ${d.kind === "weekday" ? "평일 1시간을 빼면" : "휴일이라 빼지 않으면"} ${NF.format(d.calc)}시간인데 ${NF.format(d.claim)}시간으로 적혔습니다.` },
      day_overlap: { title: (d) => `같은 사람의 두 근무가 시간상 겹치는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 한 사람이 같은 시간에 두 번 일할 수 없습니다. 시각과 근무명령을 확인하세요.` },
      month_over: { title: (d) => `그 달 인정시간이 57시간을 넘은 사람·달 ${NF.format(d.months || d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.month}에 ${NF.format(d.v)}시간입니다. 예외 사유가 없으면 57시간까지만 지급됩니다.` },
      kind_missing: { title: (d) => `구분이 비어 요일로 정한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 평일이면 1시간을 빼고, 토요일·공휴일이면 빼지 않습니다. 구분을 적어 두세요.` },
      kind_wrong: { title: (d) => `구분이 요일과 어긋난 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 주말인데 평일로 적혀 1시간이 빠졌거나, 그 반대일 수 있습니다.` },
      holiday_no_reason: { title: (d) => `휴일 근무인데 사유가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 휴일 근무는 사유가 더 분명해야 합니다.` },
      close_missing: { title: (d) => `마감일이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 그 달 대장을 마감한 날이 없습니다. 다음 달 5일 안에 마감하세요.` },
      close_late: { title: (d) => `마감일이 다음 달 5일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기한 ${d.due}보다 ${NF.format(d.v)}일 늦습니다. 기관이 다른 마감일을 두면 그 날짜로 다시 보세요.` },
      close_early: { title: (d) => `마감일이 근무일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 근무하기 전에 마감할 수는 없습니다. 날짜가 뒤바뀌었는지 확인하세요.` },
      substitute_before: { title: (d) => `대체휴무 사용일이 근무일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 대체휴무는 근무 뒤에 씁니다. 날짜를 확인하세요.` },
    },
  },
  en: {
    ready: (s) => `${NF.format(s.rows)} entries · ${NF.format(s.persons)} people · ${NF.format(s.months)} person-months · claimed ${NF.format(s.claimed)}h · formula ${NF.format(s.calc)}h · reference ${s.ruleDate}`,
    empty: "Waiting for an overtime log.",
    noDoc: "No log to judge.",
    badHeader: "No date (or name) column in the header. Put the column names on the first line.",
    emptyTable: "The log has no readable rows.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals at full marks`,
    band: { ready: "Ready for the payroll close", partial: "Rows still to check", poor: "Formula and cap need another look", blocked: "A month is over the cap, or an order came late" },
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing flagged. What remains is the comparison with the original orders and the actual hours.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    countCell: (n) => (n ? NF.format(n) : "—"),
    mapNote: (rows) => `${NF.format(rows)} rows · past the 90 line`,
    monthNote: (n, peak) => `${NF.format(n)} person-months · highest ${NF.format(peak)}h`,
    identNote: (n) => `${rr(n)}`,
    identHint: (n) => (n ? "Hover a value to see that row's verdict." : "No row carries this issue."),
    identEmpty: "No row carries this issue.",
    fixEmpty: "Every signal is at full marks. Compare the original orders with the hours worked.",
    fixLost: (lost) => `−${lost.toFixed(1)} pts`,
    fixNote: (n) => `${NF.format(n)} checks listed`,
    next: {
      roster: "Fill name, unit and grade first; two rows for one person at the same start time may be one entry entered twice.",
      order: "Fill the order date and approver; where the order came after the work, check whether a reason was recorded.",
      clock: "Where the end precedes the start or the day is under an hour, check against the actual clock records.",
      formula: "Recheck the hours and the day kind: subtract an hour on a weekday, and none on a Saturday or holiday.",
      daily: "Merge overlapping entries for one day, and check a day over 12 hours against how the work was actually done.",
      monthly: "A month over 57 hours needs its orders gathered again; without an exception those hours cannot be paid.",
      kind: "Match the day kind to the weekday, and record a reason for holiday work.",
      close: "Write the month's closing date, and check any substitute day that falls before the work.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} overtime entries (${NF.format(r.stats.persons)} people, ${NF.format(r.stats.months)} person-months) were set against eight signals and scored ${d1(r.score)} (${r.grade}). The reference date is ${r.ruleDate}, with an hour deducted on weekdays, full hours on Saturdays and holidays, and the 57-hour month cap.`,
      `Claimed credited hours total ${NF.format(r.stats.claimed)} and the formula recomputes them at ${NF.format(r.stats.calc)}, a difference of ${NF.format(Math.round((r.stats.claimed - r.stats.calc) * 10) / 10)} hours. ${NF.format(r.stats.mismatch)} rows differ from the formula by more than an hour.`,
      `${NF.format(r.stats.over)} person-months exceed 57 hours, the highest at ${NF.format(r.stats.peak)} hours. ${NF.format(r.stats.orderAfter)} rows carry an order date later than the work.`,
      r.stats.worst ? `The lowest row is ${r.stats.worst.title} on ${fmtDate(r.stats.worst.date)} at ${d1(r.stats.worst.score)}, and the row average is ${d1(r.stats.avgRow)}.` : "Row scores could not be computed.",
      "This check does not establish that the hours were worked or that anything was claimed improperly, and is a self-check before comparing with the original orders and clock records.",
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedTxt: "Saved as TXT.",
    savedJson: "Saved as JSON.",
    savedMd: "Saved as Markdown.",
    savedCsv: "Saved as CSV.",
    fileBig: "The file is over 2 MB. Put in only the period you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file. Save it as CSV or TSV text and try again.",
    code: {
      name_missing: { title: (d) => `${NF.format(d.n)} rows with no name`, text: () => "Without a name the credited hours cannot be counted for anyone." },
      dept_missing: { title: (d) => `${NF.format(d.n)} rows with no unit`, text: (d) => `“${d.sample || "—"}” — without a unit the hours cannot be counted by unit.` },
      rank_missing: { title: (d) => `${NF.format(d.n)} rows with no grade`, text: (d) => `“${d.sample || "—"}” — the grade points to who is paid and at what rate.` },
      date_missing: { title: (d) => `${NF.format(d.n)} rows with an unreadable date`, text: (d) => `“${d.sample || "—"}” — without a date neither the month cap nor the weekday can be set. Use 2026-11-04.` },
      dup_row: { title: (d) => `${NF.format(d.n)} rows repeat a person, day and start`, text: (d) => `“${d.sample || "—"}” — check whether one entry was written twice.` },
      order_missing: { title: (d) => `${NF.format(d.n)} rows with no order date`, text: (d) => `“${d.sample || "—"}” — hours without an order are not overtime pay.` },
      order_after: { title: (d) => `${NF.format(d.n)} rows ordered after the work`, text: (d) => `“${d.sample || "—"}” — ordered ${d.order}, worked ${d.date}. Check whether a reason was recorded.` },
      approver_missing: { title: (d) => `${NF.format(d.n)} rows with no approver`, text: (d) => `“${d.sample || "—"}” — without who ordered it, the basis for payment is thin.` },
      clock_missing: { title: (d) => `${NF.format(d.n)} rows with no start or end time`, text: (d) => `“${d.sample || "—"}” — without times the hours cannot be checked against the credit.` },
      clock_order: { title: (d) => `${NF.format(d.n)} rows end before they start`, text: (d) => `“${d.sample || "—"}” — where the work crossed midnight, write the date too.` },
      under_hour: { title: (d) => `${NF.format(d.n)} rows credit a day under one hour`, text: (d) => `“${d.sample || "—"}” — the hours worked are ${NF.format(d.v)}. A day under an hour is not added to the month.` },
      day_long: { title: (d) => `${NF.format(d.n)} rows run longer than 12 hours`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)} hours. Check how the work was actually done and when rest was taken.` },
      claim_missing: { title: (d) => `${NF.format(d.n)} rows with no credited hours`, text: (d) => `“${d.sample || "—"}” — the formula gives ${NF.format(d.v)} hours. Write the credit, or 0 where none was granted.` },
      claim_mismatch: { title: (d) => `${NF.format(d.n)} rows differ from the formula`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.worked)} hours worked gives ${NF.format(d.calc)} after ${d.kind === "weekday" ? "deducting an hour on a weekday" : "no deduction on a rest day"}, but ${NF.format(d.claim)} was written.` },
      day_overlap: { title: (d) => `${NF.format(d.n)} rows overlap another entry of the same person`, text: (d) => `“${d.sample || "—"}” — one person cannot work two entries at once. Check the times and the orders.` },
      month_over: { title: (d) => `${NF.format(d.months || d.n)} person-months pass 57 hours`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)} hours in ${d.month}. Without an exception only 57 hours can be paid.` },
      kind_missing: { title: (d) => `${NF.format(d.n)} rows had the day kind taken from the weekday`, text: (d) => `“${d.sample || "—"}” — a weekday loses an hour, a Saturday or holiday loses none. Write the kind.` },
      kind_wrong: { title: (d) => `${NF.format(d.n)} rows disagree with the weekday`, text: (d) => `“${d.sample || "—"}” — a weekend marked as a weekday drops an hour, or the reverse.` },
      holiday_no_reason: { title: (d) => `${NF.format(d.n)} holiday rows have no reason`, text: (d) => `“${d.sample || "—"}” — work on a rest day needs a clearer reason.` },
      close_missing: { title: (d) => `${NF.format(d.n)} rows have no closing date`, text: (d) => `“${d.sample || "—"}” — the month was never closed for this row. Close within the 5th of the following month.` },
      close_late: { title: (d) => `${NF.format(d.n)} rows closed after the 5th`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)} days past ${d.due}. Where the agency sets another closing day, use that date.` },
      close_early: { title: (d) => `${NF.format(d.n)} rows closed before the work`, text: (d) => `“${d.sample || "—"}” — a month cannot be closed before the work. Check whether the dates were swapped.` },
      substitute_before: { title: (d) => `${NF.format(d.n)} substitute days fall before the work`, text: (d) => `“${d.sample || "—"}” — a substitute day is taken after the work. Check the date.` },
    },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-claimed", "#k-over"]) $(id).textContent = "0";
  for (const id of ["#k-people"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#month-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  for (const id of ["#map-note", "#month-note", "#ident-note", "#ident-hint"]) $(id).textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready({ ...r.stats, ruleDate: r.ruleDate });
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderMonthChart(r);
  renderTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.data.n || f.rows.length || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} ${fmtDate(row.date)}${row.sub ? ` · ${row.sub}` : ""}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-people").textContent = NF.format(r.stats.persons);
  $("#k-claimed").textContent = `${NF.format(r.stats.claimed)}h`;
  $("#k-over").textContent = NF.format(r.stats.over);
}

function renderMonthChart(r) {
  const box = $("#month-chart");
  box.innerHTML = "";
  const list = r.stats.monthsList || [];
  const max = Math.max(MONTH_CAP + 13, ...list.map((m) => m.claimed), 1);
  for (const m of list) {
    const el = document.createElement("div");
    el.className = "drow";
    const over = m.claimed > MONTH_CAP;
    el.dataset.k = over ? "over" : "ontime";
    el.title = `${m.name} ${m.month} — ${NF.format(m.claimed)}h / ${NF.format(m.calc)}h`;
    const name = document.createElement("span");
    name.className = "drow__name";
    name.textContent = clip(`${m.name} ${m.month.slice(5)}`, 14);
    const track = document.createElement("span");
    track.className = "drow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(1.5, Math.min(100, (m.claimed / max) * 100))}%`;
    fill.dataset.k = over ? "over" : "ontime";
    const cap = document.createElement("b");
    cap.style.left = `${(MONTH_CAP / max) * 100}%`;
    track.append(fill, cap);
    const val = document.createElement("span");
    val.className = "drow__val";
    val.textContent = `${NF.format(m.claimed)} / ${NF.format(m.calc)}h`;
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#month-note").textContent = t.monthNote(list.length, r.stats.peak);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    formula: (!c.hasClaim && c.calc !== null) || c.formulaGap,
    order: !c.hasOrder || c.orderAfter || !c.hasApprover,
    clock: !c.hasStart || !c.hasEnd || c.endBefore || c.underHour || c.longDay,
    close: !c.hasClose || c.closeLate || c.closeBefore || c.substituteBefore,
  };
}

function renderTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classifyRow(row);
    let verdict = rowVerdict(row);
    if (verdict === "ontime" && state.monthOverRows && state.monthOverRows.includes(row.i)) verdict = "month";
    const cells = [
      [`${clip(row.nameRaw || "—", 10)} · ${fmtDate(c.date).slice(5)}`, ""],
      [hr(c.worked), ""],
      [hr(c.claimed), c.formulaGap ? "bad" : ""],
      [hr(c.calc), c.formulaGap ? "bad" : ""],
      [VERDICT[EN ? "en" : "ko"][verdict] || verdict, verdict === "ontime" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("afterhours-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "afterhours", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats,
      findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("afterhours-log.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Overtime review — Afterhours" : "초과근무 판정 — Afterhours"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("afterhours-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("afterhours-log.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);

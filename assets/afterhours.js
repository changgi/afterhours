/*!
 * afterhours.js — 초과근무(시간외근무) 명령·실적 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·rowVerdict·fmtDate 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 「공무원수당 등에 관한 규정」(대통령령 제36728호, 2026. 10. 2. 시행) 제15조다.
 *  · 제15조 제1항 — 근무명령에 따라 규정된 근무시간 외에 근무한 사람에게 시간외근무수당을 지급한다.
 *  · 제15조 제4항 — 시간외근무수당이 지급되는 근무명령 시간은 1개월에 57시간을 초과할 수 없다.
 *    다만 현업공무원, 재난·재해 대응, 인사혁신처장이 정하는 불가피한 사유는 예외다.
 *  · 제15조 제5항 제2호 — 현업공무원이 아닌 공무원의 월별 시간외근무시간은 공휴일·토요일은 그날의
 *    시간외근무시간 전부, 그 밖의 날은 그날의 시간외근무시간에서 1시간을 뺀 시간을 더해 산정한다.
 *    그날의 시간외근무시간이 1시간 미만이면 더하지 않고, 월 합계에서 1시간 미만은 버린다.
 *  · 2026. 9. 15. 국무회의 의결로 1일 4시간 상한은 폐지되어 2026. 10. 1.부터 시행 중이고,
 *    월 57시간 상한은 그대로 남았다. 이 도구는 1일 상한을 두지 않는다.
 *  · 제15조 제7항 — 소속 장관은 기관·부서별로 지급되는 근무명령 시간을 관리하고 지급실태를 점검한다.
 *
 * 이 도구는 대장에 적힌 시간만 셉니다. 실제 근무 여부나 부정 수령을 판정하지 않고, 누구의 책임을
 * 묻지도 않으며, 감사·징계를 대신하지 않습니다. 기관이 복무규정·지침으로 다른 근무시간을 두면
 * 그 값이 우선이고, 낮은 점수는 “이 대장으로는 인정시간과 57시간을 확인할 수 없다”는 뜻입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);
export const MONTH_CAP = 57; /* 제15조 제4항 */
export const WEEKDAY_DEDUCT = 1; /* 제15조 제5항 제2호 나목 */
export const CLOSE_DAY = 5; /* 기관 예규 기본값 — 다음 달 5일 마감 */
export const LONG_DAY = 12; /* 하루 실근무 지적 기준(시간) */

export const AXES = [
  { key: "roster", ko: "대상·일자", en: "Who & when", max: 10 },
  { key: "order", ko: "근무명령", en: "Order to work", max: 14 },
  { key: "clock", ko: "실근무", en: "Hours worked", max: 12 },
  { key: "formula", ko: "인정 산식", en: "Credited formula", max: 16 },
  { key: "daily", ko: "하루 합계", en: "Day total", max: 12 },
  { key: "monthly", ko: "월 57시간", en: "Month 57 hours", max: 16 },
  { key: "kind", ko: "평일·휴일", en: "Weekday & holiday", max: 8 },
  { key: "close", ko: "마감·정산", en: "Close & settle", max: 12 },
];

const COLS = {
  date: ["일자", "날짜", "근무일", "근무일자", "date", "work date", "workdate"],
  name: ["성명", "이름", "대상자", "name", "officer", "employee"],
  dept: ["부서", "소속", "기관", "dept", "department", "unit"],
  rank: ["직급", "직위", "직책", "rank", "grade", "position"],
  kind: ["구분", "요일", "평일휴일", "근무구분", "day", "day kind", "day type", "weekday or holiday"],
  orderdate: ["명령일", "근무명령일", "명령일자", "지시일", "order date", "orderdate", "ordered"],
  approver: ["승인자", "명령자", "결재자", "승인", "approver", "authorised by", "authorized by", "by"],
  start: ["시작", "시작시각", "시업", "from", "start", "begin"],
  end: ["종료", "종료시각", "종업", "to", "end", "finish"],
  hours: ["인정시간", "신고시간", "시간", "청구시간", "hours", "claimed", "credited", "creditedhours", "credithours"],
  reason: ["사유", "업무", "내용", "reason", "purpose", "work"],
  exception: ["예외", "예외사유", "초과사유", "exception", "exemption", "override"],
  substitute: ["대체휴무", "대체휴무일", "보상휴가", "substitute", "time off", "comp day", "substituteday", "compday"],
  close: ["마감일", "월마감", "마감", "마감일자", "close", "closed", "closing date", "month close", "monthclose"],
  note: ["비고", "메모", "note", "remark", "memo"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable|nil)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.date === undefined && map.name === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const d = s.match(/(\d{4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})/);
  if (!d) return null;
  const y = Number(d[1]);
  const mo = Number(d[2]);
  const day = Number(d[3]);
  if (mo < 1 || mo > 12 || day < 1 || day > 31) return null;
  const ms = Date.UTC(y, mo - 1, day);
  const chk = new Date(ms);
  if (chk.getUTCMonth() + 1 !== mo || chk.getUTCDate() !== day) return null;
  return ms;
}

export function parseClock(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{1,2})\s*[:：]\s*(\d{2})/);
  if (!m) m = s.match(/(\d{1,2})\s*시\s*(\d{1,2})\s*분?/);
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 24 || mi > 59) return null;
  return h * 60 + mi;
}

export function parseNum(raw) {
  const s = norm(raw).replace(/[,\s]/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

const ymd = (ms) => {
  const d = new Date(ms);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
};

export function daysBetween(a, b) {
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const { y, m, d } = ymd(ms);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function fmtHour(v) {
  if (v === null || v === undefined) return "—";
  const s = Math.round(v * 10) / 10;
  return Number.isInteger(s) ? `${s}h` : `${s.toFixed(1)}h`;
}

export function monthKey(ms) {
  if (ms === null) return "";
  const { y, m } = ymd(ms);
  return `${y}-${String(m).padStart(2, "0")}`;
}

/* 마감 기한 — 근무일이 속한 달의 다음 달 5일 (기관 예규 기본값). */
export function closeDeadline(dayMs) {
  const { y, m } = ymd(dayMs);
  const t = new Date(Date.UTC(y, m, 1));
  return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), CLOSE_DAY);
}

/* 평일·토요일·공휴일 — 대장 표기를 먼저 따르고, 없으면 요일로 정한다. */
export function dayKindOf(raw, dayMs) {
  const s = low(raw);
  if (/(공휴일|휴일|holiday|public holiday|red day)/.test(s) && !/^(평일|weekday)/.test(s)) return "holiday";
  if (/(토요일|토|saturday|sat)/.test(s) && !/(평일|weekday)/.test(s)) return "sat";
  if (/(평일|주중|weekday|week day)/.test(s)) return "weekday";
  if (dayMs === null) return null;
  const wd = new Date(dayMs).getUTCDay();
  if (wd === 6) return "sat";
  if (wd === 0) return "holiday";
  return "weekday";
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const date = parseDate(row.dateRaw);
  const order = parseDate(row.orderdateRaw);
  const substitute = parseDate(row.substituteRaw);
  const close = parseDate(row.closeRaw);
  const closeDue = date === null ? null : closeDeadline(date);

  const inMin = parseClock(row.startRaw);
  const outMin = parseClock(row.endRaw);
  const startFull = parseDate(row.startRaw);
  const endFull = parseDate(row.endRaw);
  const baseS = startFull !== null ? startFull : date;
  const baseE = endFull !== null ? endFull : date;

  let startMs = baseS !== null && inMin !== null ? baseS + Math.min(inMin, 1439) * 60000 : null;
  let endMs = baseE !== null && outMin !== null ? baseE + Math.min(outMin, 1440) * 60000 : null;
  let overnight = false;
  if (startMs !== null && endMs !== null && endMs <= startMs) {
    const nextDay = endMs + 86400000;
    if (nextDay - startMs <= 12 * 3600000) { endMs = nextDay; overnight = true; }
  }
  const mins = startMs !== null && endMs !== null && endMs > startMs ? Math.round((endMs - startMs) / 60000) : null;
  const worked = mins === null ? null : round1(mins / 60);

  const kind = dayKindOf(row.kindRaw, date);
  const kindFromRow = hasText(row.kindRaw);
  const wd = date === null ? null : new Date(date).getUTCDay();
  const calendarWeekend = wd === 0 || wd === 6;

  /* 제15조 제5항 제2호 — 공휴일·토요일은 전부, 그 밖의 날은 1시간을 뺀다. */
  const deduct = kind === "weekday" ? WEEKDAY_DEDUCT : 0;
  let calc = null;
  if (worked !== null) {
    calc = worked < 1 ? 0 : Math.max(0, round1(worked - deduct));
  }
  const claimed = parseNum(row.hoursRaw);
  const gap = claimed !== null && calc !== null ? round1(claimed - calc) : null;

  return {
    date, order, substitute, close, closeDue, kind, kindFromRow, calendarWeekend,
    startMs, endMs, worked, overnight, calc, claimed, gap,
    hasDate: date !== null,
    hasName: hasText(row.nameRaw),
    hasDept: hasText(row.deptRaw),
    hasRank: hasText(row.rankRaw),
    hasOrder: order !== null,
    hasApprover: hasText(row.approverRaw),
    hasStart: inMin !== null,
    hasEnd: outMin !== null,
    hasClaim: claimed !== null,
    hasReason: hasText(row.reasonRaw),
    hasException: hasText(row.exceptionRaw),
    hasSubstitute: substitute !== null,
    hasClose: close !== null,
    kindMissing: !kindFromRow,
    kindWrong: kindFromRow && calendarWeekend && kind === "weekday",
    orderAfter: order !== null && date !== null && order > date,
    closeLate: close !== null && closeDue !== null && close > closeDue,
    closeBefore: close !== null && date !== null && close < date,
    substituteBefore: substitute !== null && date !== null && substitute < date,
    endBefore: startMs !== null && endMs !== null && endMs <= startMs && mins === null,
    underHour: worked !== null && worked < 1,
    longDay: worked !== null && worked > LONG_DAY,
    formulaGap: gap !== null && Math.abs(gap) > 0.5,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const dupKey = new Map();
  for (const r of rows) {
    const k = `${low(r.nameRaw)}|${String(parseDate(r.dateRaw) || "")}|${parseClock(r.startRaw)}`;
    if (hasText(r.nameRaw)) dupKey.set(k, (dupKey.get(k) || 0) + 1);
  }

  /* 사람별·날짜별 합계와 겹침 */
  const dayGroups = new Map();
  for (const r of rows) {
    const k = `${low(r.nameRaw)}|${parseDate(r.dateRaw) || ""}`;
    if (!dayGroups.has(k)) dayGroups.set(k, []);
    dayGroups.get(k).push(r);
  }
  const overlapRows = new Set();
  for (const list of dayGroups.values()) {
    for (let i = 0; i < list.length; i++) {
      const a = classifyRow(list[i]);
      if (a.startMs === null || a.endMs === null) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = classifyRow(list[j]);
        if (b.startMs === null || b.endMs === null) continue;
        if (a.startMs < b.endMs && b.startMs < a.endMs) { overlapRows.add(list[i].i); overlapRows.add(list[j].i); }
      }
    }
  }

  /* 월별 합계 — 인정시간(신고)과 산식 계산값을 함께 센다. */
  const monthAgg = new Map();
  for (const r of rows) {
    const c = classifyRow(r);
    const k = `${low(r.nameRaw)}|${monthKey(c.date)}`;
    const o = monthAgg.get(k) || { name: r.nameRaw, month: monthKey(c.date), claimed: 0, calc: 0, rows: 0, exception: false };
    o.rows++;
    if (c.claimed !== null && c.claimed > 0) o.claimed = round1(o.claimed + c.claimed);
    if (c.calc !== null) o.calc = round1(o.calc + c.calc);
    if (c.hasException) o.exception = true;
    monthAgg.set(k, o);
  }
  const overMonths = new Set();
  for (const [k, o] of monthAgg) {
    if (o.claimed > MONTH_CAP) { overMonths.add(k); if (!o.exception) o.over = true; }
  }

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.nameRaw || `#${r.i}` };
    const wk = `${low(r.nameRaw)}|${monthKey(c.date)}`;
    const mon = monthAgg.get(wk);

    /* 1 — 대상·일자 */
    if (!c.hasName) { flag("roster", r.i); add("name_missing", "high", r.i, { sample: `#${r.i}` }); }
    if (!c.hasDept) { flag("roster", r.i); add("dept_missing", "med", r.i, who); }
    if (!c.hasRank) { flag("roster", r.i); add("rank_missing", "low", r.i, who); }
    if (!c.hasDate) { flag("roster", r.i); add("date_missing", "high", r.i, who); }
    const dk = `${low(r.nameRaw)}|${String(parseDate(r.dateRaw) || "")}|${parseClock(r.startRaw)}`;
    if (hasText(r.nameRaw) && (dupKey.get(dk) || 0) > 1) { flag("roster", r.i); add("dup_row", "med", r.i, who); }

    /* 2 — 근무명령 */
    if (!c.hasOrder) { flag("order", r.i); add("order_missing", "high", r.i, who); }
    if (c.orderAfter) { flag("order", r.i); add("order_after", "high", r.i, { sample: r.nameRaw || `#${r.i}`, order: fmtDate(c.order), date: fmtDate(c.date) }); }
    if (!c.hasApprover) { flag("order", r.i); add("approver_missing", "med", r.i, who); }

    /* 3 — 실근무 */
    if (!c.hasStart || !c.hasEnd) { flag("clock", r.i); add("clock_missing", "high", r.i, who); }
    if (c.endBefore) { flag("clock", r.i); add("clock_order", "high", r.i, who); }
    if (c.underHour) { flag("clock", r.i); add("under_hour", "med", r.i, { sample: r.nameRaw || `#${r.i}`, v: c.worked }); }
    if (c.longDay) { flag("clock", r.i); add("day_long", "high", r.i, { sample: r.nameRaw || `#${r.i}`, v: c.worked }); }

    /* 4 — 인정 산식 */
    if (!c.hasClaim && c.calc !== null) { flag("formula", r.i); add("claim_missing", "med", r.i, { ...who, v: c.calc }); }
    if (c.formulaGap) {
      flag("formula", r.i);
      add("claim_mismatch", Math.abs(c.gap) > 2 ? "high" : "med", r.i, { sample: r.nameRaw || `#${r.i}`, v: c.gap, claim: c.claimed, calc: c.calc, worked: c.worked, kind: c.kind });
    }

    /* 5 — 하루 합계 */
    if (overlapRows.has(r.i)) { flag("daily", r.i); add("day_overlap", "high", r.i, who); }

    /* 6 — 월 57시간 */
    if (mon && mon.over && (c.claimed !== null && c.claimed > 0)) {
      flag("monthly", r.i);
      add("month_over", "high", r.i, { sample: r.nameRaw || `#${r.i}`, month: mon.month, v: mon.claimed });
    }

    /* 7 — 평일·휴일 */
    if (c.kindMissing) { flag("kind", r.i); add("kind_missing", "low", r.i, who); }
    if (c.kindWrong) { flag("kind", r.i); add("kind_wrong", "high", r.i, { sample: `${r.nameRaw || `#${r.i}`} · ${fmtDate(c.date)}` }); }
    if ((c.kind === "sat" || c.kind === "holiday") && c.kindFromRow && !c.hasReason) {
      flag("kind", r.i); add("holiday_no_reason", "med", r.i, { sample: `${r.nameRaw || `#${r.i}`} · ${fmtDate(c.date)}` });
    }

    /* 8 — 마감·정산 */
    if (!c.hasClose) { flag("close", r.i); add("close_missing", "med", r.i, who); }
    if (c.closeLate) { flag("close", r.i); add("close_late", "med", r.i, { sample: r.nameRaw || `#${r.i}`, due: fmtDate(c.closeDue), v: daysBetween(c.closeDue, c.close) }); }
    if (c.closeBefore) { flag("close", r.i); add("close_early", "high", r.i, who); }
    if (c.substituteBefore) { flag("close", r.i); add("substitute_before", "high", r.i, who); }
  }

  const axes = {};
  const applicable = {};
  for (const a of AXES) {
    const pool = rows;
    applicable[a.key] = pool.length;
    const hit = [...flags[a.key]].length;
    axes[a.key] = pool.length === 0 ? a.max : round1(a.max * (1 - Math.min(1, hit / pool.length)));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasName) lost += 5;
    if (!c.hasDept) lost += 3;
    if (!c.hasRank) lost += 1;
    if (!c.hasDate) lost += 5;
    if (!c.hasOrder) lost += 5;
    if (c.orderAfter) lost += 4;
    if (!c.hasApprover) lost += 3;
    if (!c.hasStart || !c.hasEnd) lost += 7;
    if (c.endBefore) lost += 4;
    if (c.underHour) lost += 3;
    if (c.longDay) lost += 4;
    if (!c.hasClaim && c.calc !== null) lost += 3;
    if (c.formulaGap) lost += Math.min(8, 3 + Math.abs(c.gap));
    if (overlapRows.has(r.i)) lost += 4;
    if (mon(r) && mon(r).over) lost += 4;
    if (c.kindMissing) lost += 1;
    if (c.kindWrong) lost += 5;
    if (!c.hasClose) lost += 3;
    if (c.closeLate) lost += 3;
    if (c.closeBefore) lost += 4;
    if (c.substituteBefore) lost += 3;
    rowScore.push({
      i: r.i,
      title: r.nameRaw || `#${r.i}`,
      sub: r.deptRaw || "",
      date: c.date,
      worked: c.worked,
      claim: c.claimed,
      calc: c.calc,
      state: mon(r) ? "over" : c.formulaGap ? "gap" : !c.hasClose ? "open" : c.closeLate ? "late" : "ontime",
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
    });
  }

  function mon(r) {
    const c = classifyRow(r);
    const o = monthAgg.get(`${low(r.nameRaw)}|${monthKey(c.date)}`);
    return o && o.claimed > MONTH_CAP ? o : null;
  }

  const mo = findings.find((f) => f.code === "month_over");
  if (mo) mo.data.months = overMonths.size;

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const people = new Map();
  for (const [k, o] of monthAgg) {
    if (!o.name) continue;
    const p = people.get(o.name) || { name: o.name, months: 0, claimed: 0, calc: 0, peak: 0, over: 0 };
    p.months++;
    p.claimed = round1(p.claimed + o.claimed);
    p.calc = round1(p.calc + o.calc);
    p.peak = Math.max(p.peak, o.claimed);
    if (o.claimed > MONTH_CAP) p.over++;
    people.set(o.name, p);
  }
  const persons = [...people.values()].sort((a, b) => b.claimed - a.claimed);

  const cn = (fn) => rows.filter((r) => fn(classifyRow(r))).length;

  const stats = {
    rows: rows.length,
    persons: persons.length,
    months: monthAgg.size,
    claimed: round1(rows.reduce((s, r) => { const c = classifyRow(r); return s + (c.claimed !== null && c.claimed > 0 ? c.claimed : 0); }, 0)),
    calc: round1(rows.reduce((s, r) => { const c = classifyRow(r); return s + (c.calc !== null ? c.calc : 0); }, 0)),
    over: [...monthAgg.values()].filter((o) => o.claimed > MONTH_CAP).length,
    overOpen: [...monthAgg.values()].filter((o) => o.claimed > MONTH_CAP && !o.exception).length,
    mismatch: cn((c) => c.formulaGap),
    orderMissing: cn((c) => !c.hasOrder),
    orderAfter: cn((c) => c.orderAfter),
    clockMissing: cn((c) => !c.hasStart || !c.hasEnd),
    kindWrong: cn((c) => c.kindWrong),
    closeMissing: cn((c) => !c.hasClose),
    closeLate: cn((c) => c.closeLate),
    weekend: cn((c) => c.kind === "sat" || c.kind === "holiday"),
    peak: persons.reduce((m, p) => Math.max(m, p.peak), 0),
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    personList: persons,
    monthsList: [...monthAgg.values()].filter((o) => o.name).sort((a, b) => b.claimed - a.claimed),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  const monthOverRows = rows
    .filter((r) => {
      const c = classifyRow(r);
      const o = monthAgg.get(`${low(r.nameRaw)}|${monthKey(c.date)}`);
      return !!(o && o.claimed > MONTH_CAP);
    })
    .map((r) => r.i);

  return {
    ok: true, score, grade: gradeOf(score), monthOverRows,
    band: bandOf(score, stats.overOpen > 0 || stats.orderAfter > 0),
    axes, applicable, findings, rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (c.orderAfter) return "order";
  if (c.formulaGap) return "formula";
  if (!c.hasStart || !c.hasEnd) return "clock";
  if (c.kindWrong) return "kind";
  if (!c.hasOrder || !c.hasApprover) return "order";
  if (c.endBefore) return "clock";
  if (!c.hasClose) return "open";
  if (c.closeLate) return "late";
  if (c.claimed !== null && c.claimed > MONTH_CAP) return "month";
  return "ontime";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Date", "Name", "Unit", "Grade", "Day", "Order date", "Approver", "Start", "End", "Hours worked", "Credited (claimed)", "Credited (formula)", "Difference", "Reason", "Exception", "Substitute day", "Month close", "Close due", "Note", "Verdict", "Row score"]
    : ["행", "일자", "성명", "부서", "직급", "구분", "명령일", "승인자", "시작", "종료", "실근무", "인정시간(신고)", "인정시간(산식)", "차이", "사유", "예외", "대체휴무", "마감일", "마감 기한", "비고", "판정", "행 점수"];
  const vmap = en
    ? { order: "order", formula: "formula", clock: "hours", kind: "day kind", open: "not closed", late: "closed late", month: "month cap", ontime: "clear" }
    : { order: "명령", formula: "산식", clock: "시간", kind: "구분", open: "마감 없음", late: "마감 지연", month: "월 상한", ontime: "정상" };
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [head.map(esc).join(",")];
  for (const row of r.rows) {
    const c = classifyRow(row);
    const vals = [
      row.i, row.dateRaw, row.nameRaw, row.deptRaw, row.rankRaw, row.kindRaw, row.orderdateRaw, row.approverRaw,
      row.startRaw, row.endRaw, c.worked ?? "", c.claimed ?? "", c.calc ?? "", c.gap ?? "",
      row.reasonRaw, row.exceptionRaw, row.substituteRaw, row.closeRaw, fmtDate(c.closeDue), row.noteRaw,
      vmap[rowVerdict(row)] || "", (r.rowScore.find((x) => x.i === row.i) || {}).score ?? "",
    ];
    lines.push(vals.map(esc).join(","));
  }
  return lines.join("\n");
}

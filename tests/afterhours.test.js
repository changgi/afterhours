import { describe, it, expect } from "vitest";
import {
  analyze, parseDate, parseClock, parseNum, closeDeadline, dayKindOf, monthKey,
  classifyRow, rowVerdict, toCsv, gradeOf, bandOf, fmtDate, fmtHour,
  AXES, parseTable, parseCsvLine, RULE_DATE, MONTH_CAP, WEEKDAY_DEDUCT,
} from "../assets/afterhours.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

const row = (over = {}) => ({
  dateRaw: "2026-11-04", nameRaw: "김민지", deptRaw: "기록관리과", rankRaw: "주무관",
  kindRaw: "평일", orderdateRaw: "2026-11-04", approverRaw: "박정우",
  startRaw: "18:00", endRaw: "21:00", hoursRaw: "2", reasonRaw: "기록물 정리",
  exceptionRaw: "", substituteRaw: "", closeRaw: "2026-12-03", noteRaw: "",
  ...over,
});

describe("값 읽기", () => {
  it("날짜 세 표기를 같은 날로 읽고, 없는 날은 버린다", () => {
    expect(parseDate("2026-11-04")).toBe(Date.UTC(2026, 10, 4));
    expect(parseDate("2026.11.4.")).toBe(Date.UTC(2026, 10, 4));
    expect(parseDate("2026년 11월 4일")).toBe(Date.UTC(2026, 10, 4));
    expect(parseDate("11-04")).toBeNull();
    expect(parseDate("2026-02-31")).toBeNull();
  });

  it("시각을 분으로 읽는다", () => {
    expect(parseClock("18:00")).toBe(1080);
    expect(parseClock("18시 30분")).toBe(1110);
    expect(parseClock("23:59")).toBe(1439);
    expect(parseClock("")).toBeNull();
  });

  it("숫자와 마감 기한을 읽는다", () => {
    expect(parseNum("6.5")).toBe(6.5);
    expect(parseNum(""));
    expect(fmtDate(closeDeadline(Date.UTC(2026, 10, 20)))).toBe("2026-12-05");
    expect(fmtDate(closeDeadline(Date.UTC(2026, 11, 1)))).toBe("2027-01-05");
    expect(monthKey(Date.UTC(2026, 10, 4))).toBe("2026-11");
  });

  it("요일과 표기로 평일·토요일·공휴일을 가른다", () => {
    expect(dayKindOf("", Date.UTC(2026, 10, 7))).toBe("sat");
    expect(dayKindOf("", Date.UTC(2026, 10, 8))).toBe("holiday");
    expect(dayKindOf("토요일", Date.UTC(2026, 10, 7))).toBe("sat");
    expect(dayKindOf("평일", Date.UTC(2026, 10, 7))).toBe("weekday");
  });
});

describe("인정 산식 — 제15조 제5항 제2호", () => {
  it("평일은 실근무에서 1시간을 뺀다", () => {
    const c = classifyRow(row());
    expect(c.worked).toBe(3);
    expect(c.calc).toBe(2);
    expect(c.formulaGap).toBe(false);
    expect(WEEKDAY_DEDUCT).toBe(1);
  });

  it("토요일과 공휴일은 전부 인정한다", () => {
    const sat = classifyRow(row({ kindRaw: "토요일", startRaw: "09:00", endRaw: "15:00", hoursRaw: "6" }));
    expect(sat.calc).toBe(6);
    expect(sat.formulaGap).toBe(false);
    const hol = classifyRow(row({ kindRaw: "공휴일", startRaw: "10:00", endRaw: "13:00", hoursRaw: "3" }));
    expect(hol.calc).toBe(3);
  });

  it("1시간이 안 되는 날은 더하지 않는다", () => {
    const c = classifyRow(row({ startRaw: "18:00", endRaw: "18:40", hoursRaw: "1" }));
    expect(c.worked).toBe(0.7);
    expect(c.calc).toBe(0);
    expect(c.underHour).toBe(true);
    expect(c.formulaGap).toBe(true);
  });

  it("1시간 남짓이면 1시간을 뺀 나머지가 남는다", () => {
    const c = classifyRow(row({ startRaw: "18:00", endRaw: "19:30", hoursRaw: "0.5" }));
    expect(c.calc).toBe(0.5);
    expect(c.formulaGap).toBe(false);
  });

  it("자정을 넘긴 근무를 다음 날로 잇는다", () => {
    const c = classifyRow(row({ startRaw: "22:00", endRaw: "01:00", hoursRaw: "2" }));
    expect(c.overnight).toBe(true);
    expect(c.worked).toBe(3);
    expect(c.calc).toBe(2);
  });

  it("구분이 없으면 요일로 정한다", () => {
    const c = classifyRow(row({ kindRaw: "", dateRaw: "2026-11-07", startRaw: "09:00", endRaw: "15:00", hoursRaw: "5" }));
    expect(c.kind).toBe("sat");
    expect(c.kindMissing).toBe(true);
    expect(c.worked).toBe(6);
    expect(c.calc).toBe(6);
  });

  it("주말을 평일로 적으면 산식이 1시간 모자란다", () => {
    const c = classifyRow(row({ kindRaw: "평일", dateRaw: "2026-11-07", hoursRaw: "6", startRaw: "09:00", endRaw: "15:00" }));
    expect(c.kindWrong).toBe(true);
    expect(c.calc).toBe(5);
    expect(c.formulaGap).toBe(true);
  });
});

describe("명령·마감·판정", () => {
  it("근무일보다 늦은 명령을 잡는다", () => {
    const c = classifyRow(row({ orderdateRaw: "2026-11-05" }));
    expect(c.orderAfter).toBe(true);
    expect(rowVerdict(row({ orderdateRaw: "2026-11-05" }))).toBe("order");
  });

  it("마감 기한과 마감일을 견준다", () => {
    expect(classifyRow(row({ closeRaw: "2026-12-08" })).closeLate).toBe(true);
    expect(classifyRow(row({ closeRaw: "2026-12-05" })).closeLate).toBe(false);
    expect(classifyRow(row({ closeRaw: "" })).hasClose).toBe(false);
    expect(classifyRow(row({ substituteRaw: "2026-10-30" })).substituteBefore).toBe(true);
  });

  it("행마다 판정을 하나 고른다", () => {
    expect(rowVerdict(row())).toBe("ontime");
    expect(rowVerdict(row({ hoursRaw: "3" }))).toBe("formula");
    expect(rowVerdict(row({ closeRaw: "" }))).toBe("open");
    expect(rowVerdict(row({ approverRaw: "" }))).toBe("order");
  });
});

describe("표본 판정", () => {
  it("어긋난 대장 — 71.1 C, 지적 12건", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(71.1);
    expect(bad.grade).toBe("C");
    expect(bad.findings.length).toBe(12);
    expect(bad.stats.highCount).toBe(5);
    expect(bad.stats.medCount).toBe(5);
    expect(bad.stats.lowCount).toBe(2);
    expect(bad.band).toBe("blocked");
  });

  it("신고와 산식, 월 상한을 함께 센다", () => {
    expect(bad.stats.rows).toBe(17);
    expect(bad.stats.persons).toBe(3);
    expect(bad.stats.months).toBe(3);
    expect(bad.stats.claimed).toBe(105.5);
    expect(bad.stats.calc).toBe(91.5);
    expect(bad.stats.over).toBe(1);
    expect(bad.stats.peak).toBe(68.5);
    expect(bad.stats.mismatch).toBe(14);
    expect(bad.stats.orderAfter).toBe(1);
    expect(bad.axes.formula).toBeLessThan(4);
    expect(bad.axes.monthly).toBeLessThan(10);
    expect(MONTH_CAP).toBe(57);
  });

  it("산식대로 센 대장 — 100.0 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.band).toBe("ready");
    expect(clean.stats.claimed).toBe(31.5);
    expect(clean.stats.calc).toBe(31.5);
    expect(clean.stats.over).toBe(0);
    expect(AXES.every((a) => clean.axes[a.key] === a.max)).toBe(true);
  });

  it("영문 대장도 같은 점수를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(cleanEn.score).toBe(100);
    expect(cleanEn.findings.length).toBe(0);
    expect(badEn.stats.claimed).toBe(bad.stats.claimed);
    expect(badEn.stats.calc).toBe(bad.stats.calc);
  });

  it("여덟 신호의 몫을 다하면 100이다", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES.length).toBe(8);
  });

  it("빈 대장과 머리글 없는 대장을 가른다", () => {
    expect(analyze("").error).toBe("empty");
    expect(analyze("가,나,다\n1,2,3").error).toBe("header");
  });

  it("탭으로 나눈 표도 읽는다", () => {
    const r = analyze("일자\t성명\t시작\t종료\n2026-11-04\t김민지\t18:00\t21:00");
    expect(r.ok).toBe(true);
    expect(r.rows.length).toBe(1);
  });
});

describe("내보내기·등급", () => {
  it("등급과 단계를 점수로 가른다", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(88)).toBe("A");
    expect(gradeOf(76)).toBe("B");
    expect(gradeOf(64)).toBe("C");
    expect(gradeOf(30)).toBe("D");
    expect(bandOf(95, true)).toBe("blocked");
  });

  it("CSV로 대장과 판정을 내보낸다", () => {
    const ko = toCsv(bad, "ko");
    const en = toCsv(bad, "en");
    expect(ko.split("\n").length).toBe(18);
    expect(ko.split("\n")[0]).toContain("인정시간(산식)");
    expect(en.split("\n")[0]).toContain("Credited (formula)");
  });

  it("시간을 사람이 읽는 꼴로 낸다", () => {
    expect(fmtHour(6.5)).toBe("6.5h");
    expect(fmtHour(3)).toBe("3h");
    expect(fmtHour(null)).toBe("—");
  });

  it("CSV 한 줄의 따옴표를 지킨다", () => {
    expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]);
  });

  it("표 머리글의 열 이름을 알아본다", () => {
    const table = parseTable(SAMPLE_CLEAN_KO);
    expect(table.ok).toBe(true);
    expect(table.map.hours).toBeDefined();
    expect(table.map.orderdate).toBeDefined();
    expect(table.rows.length).toBe(12);
    expect(RULE_DATE).toBe("2026-12-10");
  });
});

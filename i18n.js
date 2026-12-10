/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Afterhours — 한 달 57시간, 그 전에": "Afterhours — 57 hours a month, before it comes",
"대장 넣기로 바로 가기": "Skip to the log",
"Afterhours 홈": "Afterhours home",
"초과근무 인정시간 검산": "Overtime credit check",
"주요 섹션": "Main sections",
"대장": "Log",
"판정": "Verdict",
"사람별": "By person",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"한 달 57시간,": "57 hours a month,",
"그 전에": "before it comes",
"초과근무수당은 근무명령이 있어야 하고, 인정시간은 시계를 그대로 쓰지 않습니다. 공휴일과 토요일은 그날 근무한 시간 전부를, 그 밖의 날은 그날 근무한 시간에서 1시간을 뺀 시간을 더합니다. 그날 1시간이 안 되면 더하지 않고, 달 합계에서 1시간 미만은 버립니다. 그리고 한 달에 지급되는 근무명령 시간은 57시간을 넘을 수 없습니다 — 2026년 10월 1일부터 하루 4시간 상한은 없어졌지만, 이 57시간은 그대로입니다. 이 도구는 근무명령·실적 대장을 여덟 신호에 견주어, 산식과 어긋난 인정시간, 근무일보다 늦은 명령, 57시간을 넘긴 달을 행 번호로 먼저 짚습니다. 급여 마감 전, 또는 지급실태 점검 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "Overtime pay needs an order, and credited hours are not the clock read straight off. A public holiday or a Saturday counts every hour worked that day, and any other day counts the hours worked minus one. A day under an hour adds nothing, and the month's total drops anything under an hour. On top of that, the ordered hours paid in a month cannot pass 57 — the four-hour daily cap ended on 1 October 2026, but the 57 stays. This tool sets an order-and-hours log against eight signals and points, row by row, to credited hours that disagree with the formula, orders dated after the work, and months past 57 hours. Run it before the payroll close, or before a check of how the hours were paid. The log is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own log",
"판정 기준": "How it judges",
"표본 근무": "sample entries",
"판정 신호": "signals",
"대장 항목": "log fields",
"전송": "sent",
"표본 초과근무 판정 요약": "Sample overtime verdict summary",
"표본 · 가상 초과근무 대장 17행": "Sample · 17 fictional entries",
"17행 · 15열": "17 rows · 15 fields",
"지적 12건": "12 findings",
"월 누계 — 이준호 68.5시간(상한 57시간 초과) · 김민지 30시간 · 박소연 7시간": "Month totals — Lee Jun-ho 68.5 hours (past the 57-hour cap) · Kim Min-ji 30 hours · Park So-yeon 7 hours",
"이준호": "Lee Jun-ho",
"김민지": "Kim Min-ji",
"박소연": "Park So-yeon",
"사람 · 일자": "Person · day",
"어긋난 자리": "Where it fails",
"이준호 · 11월": "Lee Jun-ho · November",
"월 상한": "Over the month cap",
"신고 68.5시간 — 상한 57시간": "68.5 hours claimed — cap 57",
"김민지 · 11-11": "Kim Min-ji · 11-11",
"하루 초과": "Over a day",
"실근무 14시간, 인정 14시간": "14 hours worked, 14 credited",
"박소연 · 11-06": "Park So-yeon · 11-06",
"1시간 미만": "Under an hour",
"실근무 0.7시간에 인정 1시간": "0.7 hours worked, 1 credited",
"신고 105.5시간": "105.5 hours claimed",
"산식 91.5시간": "91.5 hours by formula",
"월 상한 초과 1": "1 over the cap",
"01 — 대장": "01 — Log",
"근무 한 건에 한 줄이면 됩니다": "One line per overtime entry is enough",
"머리글 한 줄과 초과근무 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 일자는 2026-11-04 형식, 시작·종료는 18:00처럼 적습니다. 구분에는 평일·토요일·공휴일을 적습니다 — 공휴일은 달력 정보가 없어 대장 표기를 따르고, 비워 두면 요일로 정합니다. 명령일은 근무명령을 받은 날, 승인자는 명령한 사람입니다. 인정시간에는 대장에 적혀 있는 신고 시간을 적고, 이 도구가 실근무와 구분으로 산식을 다시 세어 견줍니다. 예외에는 재난·현업처럼 57시간을 넘길 수 있는 사유가 있을 때만 적습니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per overtime entry. Commas and tabs both work, and a table copied from Excel pastes straight in. Dates in 2026-11-04 form, and start and end as 18:00. The day kind takes weekday, Saturday or holiday — a holiday follows the log because the page has no calendar, and a blank is settled by the weekday. The order date is the day the order was given, and the approver is the person who gave it. Write the hours already credited in the log into the credited column; this tool recomputes them from the hours worked and the day kind and compares. Put an exception only where a disaster or a shift-work post lets the month pass 57 hours. The log is read inside the browser only.",
"초과근무 명령·실적 대장": "Overtime order and hours log",
"대장 파일 고르기": "Choose a log file",
"표본 — 산식과 월 상한이 어긋난 대장": "Sample — formula and month cap out of line",
"표본 — 산식대로 센 대장": "Sample — a log counted by the formula",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 일자, 성명, 부서, 직급, 구분, 명령일, 승인자, 시작, 종료, 인정시간, 사유, 예외, 대체휴무, 마감일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — date, name, unit, grade, day, order date, approver, start, end, credited hours, reason, exception, substitute day, month close, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 인정시간은 산식과 맞는가": "Do these credited hours match the formula?",
"여덟 신호는 각각 다른 자리를 봅니다. 대상·일자는 성명·부서·직급·일자로 그 근무를 특정할 수 있는가, 근무명령은 명령일이 근무일보다 늦지 않고 승인자가 있는가, 실근무는 시작과 종료가 뒤집히지 않았는가, 인정 산식은 실근무와 구분으로 다시 센 값이 신고값과 1시간 안에서 맞는가, 하루 합계는 같은 사람의 같은 날 근무가 겹치지 않고 하루 12시간을 넘지 않는가, 월 57시간은 그 달 신고 합계가 57시간을 넘지 않거나 예외 사유가 있는가, 평일·휴일은 구분이 요일과 맞고 휴일 근무에 사유가 있는가, 마감·정산은 마감일이 있고 다음 달 5일을 넘지 않았는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks at a different place. Who and when: can the entry be fixed by name, unit, grade and date? Order: is the order date no later than the work, and is there an approver? Hours worked: do start and end run forwards? Formula: does the hours worked, counted again with the day kind, match the credit within an hour? Day total: do one person's entries on a day avoid overlapping and stay under 12 hours? Month 57 hours: is the month's claimed total inside 57, or is there an exception? Weekday and holiday: does the day kind match the weekday, and does rest-day work carry a reason? Close and settle: is there a closing date, inside the 5th of the following month? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Log score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사람별": "03 — By person",
"어느 달부터 다시 볼까": "Which month to look at first",
"막대 하나가 근무 한 건이고, 길이는 그 행에 대상·명령·시간·산식·마감이 얼마나 붙었는지입니다. 아래 월 누계 막대는 사람별·달별 신고 인정시간이고, 가운데 검은 선이 57시간입니다 — 선을 넘은 막대는 예외 사유가 없으면 그 달에 지급할 수 없는 시간입니다. 막대 옆 값은 신고 시간과 산식으로 다시 센 시간입니다.": "One bar is one overtime entry, and its length is how much identity, order, hours, formula and close that row carries. The month bars below are the claimed credited hours per person and month, and the black line is 57 hours — a bar past it is time that cannot be paid for that month unless an exception is recorded. The figure beside a bar is the claimed and the recomputed hours.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"근무 행": "Entries",
"사람": "People",
"신고 합계": "Claimed total",
"월 상한 초과": "Over the cap",
"월 누계 — 신고와 산식": "Month total — claimed and formula",
"57시간 상한": "57-hour cap",
"상한 안": "Inside the cap",
"상한 초과": "Over the cap",
"사람·달·인정시간": "Person, month, credited hours",
"문제 유형 필터": "Issue filter",
"산식": "Formula",
"명령": "Order",
"시간": "Time",
"마감": "Close",
"실근무": "Hours worked",
"신고": "Claimed",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 산식과 어긋난 행은 그날 근무한 시간과 구분을 다시 확인해 1시간을 빼고 적으세요 — 토요일·공휴일이면 빼지 않습니다. 57시간을 넘긴 달은 그 달 근무명령을 다시 모아 보고, 재난·현업 같은 예외가 아니면 다음 달로 넘길 수 없는 시간입니다. 명령일이 근무일보다 늦은 행은 사후 명령 사유가 있는지 확인하고, 사유가 없으면 인정에서 빼야 합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For a row that disagrees with the formula, recheck the hours worked and the day kind, subtract an hour on a weekday, and add none on a Saturday or holiday. For a month past 57 hours, gather that month's orders again: unless a disaster or shift-work exception applies, those hours cannot be carried to another month. For an order dated after the work, check whether a reason was recorded; without one the hours come out of the credit. After fixing, run the same log again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 행 가운데 몇 행인지, 어느 사람과 어느 달, 어떤 산식과 상한으로 보았는지를 함께 적습니다. 이 보고서는 실제 근무 여부나 부정 수령을 판정하지 않고, 누구의 책임을 묻지도 않으며, 감사나 징계를 대신하지 않습니다. 급여 마감 전에 다시 볼 자리를 정리할 뿐입니다.": "How many rows out of how many, for which people and which months, against which formula and cap. This report does not find that the hours were worked or that anything was claimed improperly, holds no one responsible, and does not replace an audit or a disciplinary action. It only lists what to look at again before the payroll close.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"명령이 먼저, 시간은 그다음": "The order comes first, the hours after",
"「공무원수당 등에 관한 규정」 제15조 제1항은 근무명령에 따라 규정된 근무시간 외에 근무한 사람에게 시간외근무수당을 지급한다고 정합니다. 그래서 명령일과 승인자가 없는 행은 그 자체로 다시 볼 자리입니다. 같은 조 제7항은 소속 장관이 기관·부서별 근무명령 시간을 관리하고 지급실태를 정기적으로 점검하도록 하므로, 이 도구는 그 점검 전에 쓰는 검산기입니다.": "Article 15(1) of the Public Officials' Allowances Regulation provides overtime pay for a person who works outside the prescribed hours under an order to work. A row with no order date or approver is therefore a place to look again. Article 15(7) has the minister manage the ordered hours by institution and unit and check how they are paid, which is what this tool prepares for.",
"평일은 1시간을 빼고, 휴일은 그대로": "An hour off on weekdays, none on rest days",
"같은 조 제5항 제2호는 현업공무원이 아닌 공무원의 월별 시간외근무시간을, 공휴일·토요일은 그날 근무한 시간 전부, 그 밖의 날은 그날 근무한 시간에서 1시간을 뺀 시간을 더해 산정하도록 합니다. 그날 근무가 1시간 미만이면 더하지 않고, 월 합계에서 1시간 미만은 버립니다. 이 도구는 그 산식으로 다시 세어 신고값과 1시간 넘게 벌어지면 지적합니다. 2026년 10월 1일부터 하루 4시간 상한은 폐지되어, 이 도구는 하루 상한을 두지 않습니다.": "Article 15(5)2 computes the monthly overtime of a non-shift official by adding, for a public holiday or Saturday, every hour worked that day, and for any other day the hours worked minus one. A day under an hour adds nothing, and the month's total drops anything under an hour. This tool counts again by that formula and flags a claim more than an hour away from it. The four-hour daily cap was abolished from 1 October 2026, so no daily cap is applied here.",
"한 달 57시간, 예외는 따로": "57 hours a month, with exceptions kept apart",
"같은 조 제4항은 시간외근무수당이 지급되는 근무명령 시간이 1개월에 57시간을 초과할 수 없다고 정하고, 현업공무원·재난·재해 대응·인사혁신처장이 정하는 불가피한 사유는 예외로 둡니다. 이 도구는 그 달 신고 합계가 57시간을 넘으면 예외 칸을 확인하고, 예외가 비어 있으면 지급할 수 없는 시간으로 짚습니다. 대체휴무는 근무일보다 앞선 날짜가 적히면 순서가 뒤집힌 것으로 봅니다.": "Article 15(4) caps the ordered hours paid in a month at 57, with exceptions for shift workers, disaster and disaster-relief work, and unavoidable cases set by the personnel authority. This tool checks the exception cell when a month passes 57 and, where it is empty, treats the excess as time that cannot be paid. A substitute day written before the work is read as a date out of order.",
"낮은 점수는 “이 대장으로는 인정시간과 57시간을 확인할 수 없다”는 뜻입니다. 실제 근무 여부나 부정 수령, 담당자의 책임에 대한 판단이 아니며, 감사·징계를 대신하지 않습니다. 기관이 복무규정·지침으로 다른 근무시간이나 상한을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this log cannot show the credited hours and the 57-hour cap”. It is not a judgment on whether the hours were worked, on improper claiming, or on anyone's responsibility, and does not replace an audit or a disciplinary action. Where an institution sets other hours or a cap by rule or guidance, that prevails. This page is not an audit or a staff appraisal.",
"초과근무 명령·실적 대장의 대상·일자, 근무명령, 실근무, 인정 산식, 하루 합계, 월 57시간, 평일·휴일 구분, 마감과 정산을 여덟 신호와 견주어, 산식과 어긋난 시간과 상한을 넘긴 달을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares the identity, order, hours worked, credited formula, day total, 57-hour month, weekday and holiday, and closing of an overtime order-and-hours log against eight signals and points, row by row, to hours that disagree with the formula and months past the cap. The log is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Afterhours — 57 hours a month, before it comes";
  var META_EN = {"og:locale": "en_US", "og:title": "57 hours a month, before it comes", "og:description": "A weekday loses an hour, a Saturday or holiday loses none, and a month is capped at 57 hours. Overtime entries recomputed row by row. Never sent.", "twitter:title": "Afterhours — 57 hours a month, before it comes", "twitter:description": "One hour off on weekdays, none on rest days, 57 hours a month. An overtime log recomputed by the formula.", "og:image:alt": "Afterhours screen — credited overtime and the 57-hour month against eight signals"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/*!
 * samples.js — 표본 초과근무 대장. 값은 모두 가설이며 실제 기관·사람과 관계없다.
 * KO/EN 두 벌을 같은 사건 흐름으로 적어, 같은 셈이 두 언어에서 같은 점수를 내는지 확인한다.
 */

export const SAMPLE_BAD_KO = `일자,성명,부서,직급,구분,명령일,승인자,시작,종료,인정시간,사유,예외,대체휴무,마감일,비고
2026-11-02,김민지,기록관리과,주무관,평일,2026-11-02,박정우,18:00,21:00,3,기록물 정리,,,2026-12-03,
2026-11-02,김민지,기록관리과,주무관,평일,2026-11-02,박정우,20:00,22:00,2,기록물 정리,,,2026-12-03,
2026-11-04,김민지,기록관리과,주무관,평일,2026-11-05,박정우,18:00,20:00,2,목록 입력,,,2026-12-03,
2026-11-07,김민지,기록관리과,주무관,평일,2026-11-07,,09:00,15:00,6,전시 준비,,,2026-12-04,
2026-11-11,김민지,기록관리과,주무관,평일,2026-11-11,박정우,07:00,21:00,14,자료 이관,,,2026-12-04,
2026-11-13,김민지,기록관리과,주무관,평일,2026-11-13,박정우,18:00,21:00,3,목록 입력,,,2026-12-05,
2026-11-07,이준호,총무과,사무관,토요일,2026-11-07,박정우,09:00,21:00,12,행사 운영,,,2026-12-04,토요 행사
2026-11-14,이준호,총무과,사무관,토요일,2026-11-14,박정우,09:00,21:00,12,행사 운영,,,2026-12-04,토요 행사
2026-11-21,이준호,총무과,사무관,토요일,2026-11-21,박정우,09:00,21:00,12,행사 운영,,,2026-12-05,토요 행사
2026-11-03,이준호,총무과,사무관,평일,2026-11-03,박정우,17:00,23:30,6.5,예산 검토,,,2026-12-03,
2026-11-05,이준호,총무과,사무관,평일,2026-11-05,,17:00,23:30,6.5,예산 검토,,,2026-12-03,
2026-11-09,이준호,총무과,사무관,평일,2026-11-09,박정우,17:00,23:30,6.5,계약 검토,,,2026-12-04,
2026-11-12,이준호,총무과,사무관,평일,2026-11-12,박정우,17:00,23:30,6.5,계약 검토,,,2026-12-04,
2026-11-16,이준호,총무과,사무관,평일,2026-11-16,박정우,17:00,23:30,6.5,계약 검토,,,2026-12-05,
2026-11-06,박소연,시설과,,평일,2026-11-06,박정우,18:00,18:40,1,시설 점검,,,2026-12-03,
2026-11-13,박소연,시설과,주무관,평일,2026-11-13,박정우,18:00,21:00,3,시설 점검,,,,
2026-11-20,박소연,시설과,주무관,,2026-11-20,박정우,18:00,21:00,3,시설 점검,,,2026-12-08,
`;

export const SAMPLE_CLEAN_KO = `일자,성명,부서,직급,구분,명령일,승인자,시작,종료,인정시간,사유,예외,대체휴무,마감일,비고
2026-11-03,김민지,기록관리과,주무관,평일,2026-11-03,박정우,18:00,20:30,1.5,기록물 정리,,,2026-12-03,
2026-11-05,김민지,기록관리과,주무관,평일,2026-11-05,박정우,18:00,21:00,2,기록물 정리,,,2026-12-03,
2026-11-10,김민지,기록관리과,주무관,평일,2026-11-10,박정우,18:30,22:00,2.5,목록 입력,,,2026-12-04,
2026-11-14,김민지,기록관리과,주무관,토요일,2026-11-14,박정우,09:00,15:00,6,전시 준비,,,2026-12-04,토요 전시
2026-11-19,김민지,기록관리과,주무관,평일,2026-11-19,박정우,18:00,20:00,1,목록 입력,,,2026-12-05,
2026-11-04,이준호,총무과,사무관,평일,2026-11-04,박정우,18:00,23:00,4,예산 검토,,,2026-12-03,
2026-11-11,이준호,총무과,사무관,평일,2026-11-11,박정우,18:00,22:00,3,계약 검토,,,2026-12-04,
2026-11-18,이준호,총무과,사무관,평일,2026-11-18,박정우,18:30,21:00,1.5,계약 검토,,,2026-12-04,
2026-11-21,이준호,총무과,사무관,토요일,2026-11-21,박정우,10:00,16:00,6,행사 지원,,,2026-12-05,토요 행사
2026-11-06,박소연,시설과,주무관,평일,2026-11-06,박정우,18:00,19:30,0.5,시설 점검,,,2026-12-03,
2026-11-24,박소연,시설과,주무관,평일,2026-11-24,박정우,18:00,21:30,2.5,시설 점검,,,2026-12-05,
2026-11-26,박소연,시설과,주무관,평일,2026-11-26,박정우,18:00,20:00,1,시설 점검,,,2026-12-05,
`;

export const SAMPLE_BAD_EN = `Date,Name,Unit,Grade,Day,Order date,Approver,Start,End,Credited hours,Reason,Exception,Substitute day,Month close,Note
2026-11-02,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-02,Park Jeong-u,18:00,21:00,3,Records sorting,,,2026-12-03,
2026-11-02,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-02,Park Jeong-u,20:00,22:00,2,Records sorting,,,2026-12-03,
2026-11-04,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-05,Park Jeong-u,18:00,20:00,2,List entry,,,2026-12-03,
2026-11-07,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-07,,09:00,15:00,6,Exhibition preparation,,,2026-12-04,
2026-11-11,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-11,Park Jeong-u,07:00,21:00,14,Records transfer,,,2026-12-04,
2026-11-13,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-13,Park Jeong-u,18:00,21:00,3,List entry,,,2026-12-05,
2026-11-07,Lee Jun-ho,General affairs,Deputy director,Saturday,2026-11-07,Park Jeong-u,09:00,21:00,12,Event operations,,,2026-12-04,Saturday event
2026-11-14,Lee Jun-ho,General affairs,Deputy director,Saturday,2026-11-14,Park Jeong-u,09:00,21:00,12,Event operations,,,2026-12-04,Saturday event
2026-11-21,Lee Jun-ho,General affairs,Deputy director,Saturday,2026-11-21,Park Jeong-u,09:00,21:00,12,Event operations,,,2026-12-05,Saturday event
2026-11-03,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-03,Park Jeong-u,17:00,23:30,6.5,Budget review,,,2026-12-03,
2026-11-05,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-05,,17:00,23:30,6.5,Budget review,,,2026-12-03,
2026-11-09,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-09,Park Jeong-u,17:00,23:30,6.5,Contract review,,,2026-12-04,
2026-11-12,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-12,Park Jeong-u,17:00,23:30,6.5,Contract review,,,2026-12-04,
2026-11-16,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-16,Park Jeong-u,17:00,23:30,6.5,Contract review,,,2026-12-05,
2026-11-06,Park So-yeon,Facilities division,,Weekday,2026-11-06,Park Jeong-u,18:00,18:40,1,Facility check,,,2026-12-03,
2026-11-13,Park So-yeon,Facilities division,Junior officer,Weekday,2026-11-13,Park Jeong-u,18:00,21:00,3,Facility check,,,,
2026-11-20,Park So-yeon,Facilities division,Junior officer,,2026-11-20,Park Jeong-u,18:00,21:00,3,Facility check,,,2026-12-08,
`;

export const SAMPLE_CLEAN_EN = `Date,Name,Unit,Grade,Day,Order date,Approver,Start,End,Credited hours,Reason,Exception,Substitute day,Month close,Note
2026-11-03,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-03,Park Jeong-u,18:00,20:30,1.5,Records sorting,,,2026-12-03,
2026-11-05,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-05,Park Jeong-u,18:00,21:00,2,Records sorting,,,2026-12-03,
2026-11-10,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-10,Park Jeong-u,18:30,22:00,2.5,List entry,,,2026-12-04,
2026-11-14,Kim Min-ji,Records division,Junior officer,Saturday,2026-11-14,Park Jeong-u,09:00,15:00,6,Exhibition preparation,,,2026-12-04,Saturday exhibition
2026-11-19,Kim Min-ji,Records division,Junior officer,Weekday,2026-11-19,Park Jeong-u,18:00,20:00,1,List entry,,,2026-12-05,
2026-11-04,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-04,Park Jeong-u,18:00,23:00,4,Budget review,,,2026-12-03,
2026-11-11,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-11,Park Jeong-u,18:00,22:00,3,Contract review,,,2026-12-04,
2026-11-18,Lee Jun-ho,General affairs,Deputy director,Weekday,2026-11-18,Park Jeong-u,18:30,21:00,1.5,Contract review,,,2026-12-04,
2026-11-21,Lee Jun-ho,General affairs,Deputy director,Saturday,2026-11-21,Park Jeong-u,10:00,16:00,6,Event support,,,2026-12-05,Saturday event
2026-11-06,Park So-yeon,Facilities division,Junior officer,Weekday,2026-11-06,Park Jeong-u,18:00,19:30,0.5,Facility check,,,2026-12-03,
2026-11-24,Park So-yeon,Facilities division,Junior officer,Weekday,2026-11-24,Park Jeong-u,18:00,21:30,2.5,Facility check,,,2026-12-05,
2026-11-26,Park So-yeon,Facilities division,Junior officer,Weekday,2026-11-26,Park Jeong-u,18:00,20:00,1,Facility check,,,2026-12-05,
`;

export function sample(kind, lang = "ko") {
  const isEn = lang === "en";
  if (kind === "clean") return isEn ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return isEn ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}

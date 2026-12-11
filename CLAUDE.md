# CLAUDE.md — 데자뷔 관리국 작업 규칙

이 리포에서 일하는 AI가 먼저 읽는 파일입니다.

## 진행 방식
- 결정은 **비오님**이 한다. 설계가 갈리면 권고안과 근거를 붙여 한 번에 1~2개씩 묻는다(그릴미 방식).
- 답이 정해지면 `docs/00-concept-v0.md`에서 해당 항목을 ✅로 바꾸고, `README.md`의 확정 목록도 같이 고친다.
- 현재 단계는 **1장 시제품**이다(2026-12-11 비오님 승인). 코드는 `prototype/`에만 쓰고, 그 밖의 새 코드는 비오님 승인 후에 쓴다.
- 코드 변경은 `cd prototype && npm test`가 통과한 뒤 커밋한다. 시험을 못 돌리면 커밋 전에 알린다. 작업은 브랜치로, main 합치기는 비오님 확인 후.
- 대본을 고치면 데이터도 같이 고친다: `docs/01-chapter1-script.md` → `prototype/data.js`, `docs/02-chapter2-script.md` → `prototype/data2.js`.
- 기존 `simbio11/gajichigi`(게임 진화 엔진)와는 별개 프로젝트다. 문서를 섞지 않는다.

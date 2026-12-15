# 업무차량 운행일지 자동화 (모바일 웹앱) — Claude Code 작업지시서

> **문서 성격**: 이 프로젝트의 단일 원천(Single Source of Truth). 개발 착수 시 저장소에 `docs/WORK_ORDER.md`로 두고, Claude Code가 이 문서를 읽고 **Phase 0(하네스 구축)부터 순서대로** 작업한다.
> **버전**: v0.1 (설계안, 2026-12-15) · **상태**: 그룹웨어 화면 캡처 확보 전. `TBD` 항목은 화면 확보 후 갱신.
> **작성**: 기획/설계 담당 → **인계 대상**: 프로토타입 개발·테스트 담당 부서

---

## 0. 이 문서를 읽는 Claude Code에게 (작업 규칙)

1. **세션 시작 시 읽는 순서**: `CLAUDE.md` → `docs/progress.md` → 이 문서의 **현재 Phase 섹션(§12)** → 관련 명세(§3, §5, §6).
2. **순서 준수**: §12의 Phase를 순서대로 진행한다. 각 Phase의 **완료 조건(Gate)** 을 모두 통과하기 전에는 다음 Phase로 넘어가지 않는다. Gate 결과는 `docs/progress.md`에 기록한다.
3. **🛑 STOP 표시**: 이 표시가 있는 지점에서는 작업을 멈추고 사람에게 확인을 받는다. 특히 아래는 어떤 경우에도 임의로 하지 않는다.
   - 실제 그룹웨어 서버에 대한 **쓰기(저장)** 요청
   - 실제 사진(직원 촬영 원본)을 외부 API로 전송
   - 운영 API 키·계정 정보를 코드/커밋/로그에 기록
4. **TBD 처리 규칙**: `TBD`로 표시된 값은 임의로 확정하지 않는다. **기본값으로 구현하되 설정값/어댑터로 분리**하고, `docs/decisions/`에 ADR로 남긴다.
5. **외부 연동은 반드시 어댑터 뒤로**: 장소검색·경로·OCR·그룹웨어·저장소·시계(Clock)는 인터페이스를 통해서만 사용한다. 테스트에서는 실제 외부 호출을 하지 않는다(Fake 또는 녹화된 응답 사용).
6. **업무 규칙은 순수 함수로**: §6의 BR-xx 규칙은 `packages/domain`에 부수효과 없는 함수로 구현하고, 규칙 ID를 테스트 이름에 포함한다(예: `BR-01 도착누계는 출발누계보다 작을 수 없다`).
7. **사람이 최종 확정**: OCR·예측으로 채운 값은 사용자가 확인하기 전까지 제출되지 않는다. 이 원칙을 깨는 단축 경로를 만들지 않는다.
8. **Claude API 코드 작성 전**에는 `claude-api` 스킬을 로드해 최신 SDK 사용법(모델 ID, 구조화 출력, 오류 처리)을 확인한다. 이 문서의 API 예시는 설계 시점(2026-12) 기준이다.

---

## 1. 배경과 목표

### 1.1 현황 (As-Is)
- 본부에서 운영하는 **업무 차량**은 사내 그룹웨어 **예약시스템 > 차량 예약** 메뉴에서 예약한다.
- 운행 후에는 그룹웨어에서 **차량 일지**를 등록해야 하며, 주유한 경우 같은 화면의 **주유대장** 섹션도 작성한다.
- 일지 작성은 PC/그룹웨어 화면에서 수기로 진행되며, 계기판 누적거리·주차 위치·주유 영수증 정보를 사람이 옮겨 적는다.

### 1.2 문제점
| # | 문제 | 영향 |
|---|---|---|
| P1 | 도착누계(km)를 기억/메모에 의존해 수기 입력 | 오기재 시 **다음 사용자의 출발누계가 연쇄적으로 틀어짐** |
| P2 | 주차 위치를 자유 텍스트로 기록, 누락 잦음 | 다음 이용자가 차량을 찾는 데 시간 소요 |
| P3 | 주유대장: 날짜·시·분 드롭다운 3개 + 금액을 영수증 보며 입력 | 입력 번거로움, 금액 오기 |
| P4 | 운행 직후가 아니라 사무실 복귀 후 몰아서 작성 | 미제출·지연 → 출발누계 공백 |
| P5 | 증빙 사진 첨부가 수동이라 생략되는 경우 많음 | 사후 확인 불가 |

### 1.3 목표
- 운전자가 **휴대폰(모바일 웹)** 으로 출발 시 목적지만 입력하고, 반납 시 **사진 2~3장**을 찍고 **확인 버튼**만 누르면 그룹웨어 차량 일지(및 주유대장)가 완성되도록 한다.
- 결과물은 **기존 그룹웨어 일지 형식과 100% 호환**되어야 한다(그룹웨어를 대체하지 않는다).

### 1.4 비목표 (Non-goals, 이번 범위 아님)
- 그룹웨어 자체 수정, 차량 예약 정책 변경
- 차량 단말기(OBD/GPS 트래커) 연동
- 모바일 **예약 생성** 기능 → 확장 백로그(§12 Backlog)

### 1.5 설계 원칙
1. **사람이 최종 확정** — 자동값은 "제안", 확정은 사용자.
2. **어댑터 패턴** — 외부 서비스·그룹웨어 연동 방식이 바뀌어도 도메인 코드는 그대로.
3. **수동 경로 상시 확보** — OCR/API/그룹웨어 연동이 실패해도 사용자는 업무를 끝낼 수 있어야 한다.
4. **최소 수집·최소 보관** — 원본 기록은 그룹웨어가 보관, 앱은 처리에 필요한 만큼만 보관.

---

## 2. 용어집

| 용어 | 정의 |
|---|---|
| 예약정보 | 그룹웨어 일지 화면의 드롭다운. 최근 예약 내역 중 하나를 선택하면 운전자·부서·출발/도착일시·출발누계가 자동 입력됨 |
| 출발누계 (km) | 운행 시작 시점의 누적 주행거리. 그룹웨어가 **직전 사용자의 일지 도착누계**를 불러와 자동 입력 |
| 도착누계 (km) | 운행 종료 시점 계기판의 누적 주행거리(ODO) |
| 거리 (km) | 도착누계 − 출발누계 (그룹웨어 자동 계산) |
| 주차 | 반납 위치 텍스트. 예: `OO주차장 A-04` |
| 기지(Home lot) | 차량별로 고정된 주차장. 출발지이자 기본 복귀지 |
| 기둥 번호 | 주차장 기둥에 표기된 구역 코드. 예: `A-04`, 층 표기 예: `B2` |
| ODO | 계기판의 총 누적 주행거리 표시. TRIP(구간거리)·주행가능거리와 구분해야 함 |
| 예측 도착누계 | 출발누계 + 경로 API 예상 거리 (사용자 검증 전 임시값) |
| 체크인 / 반납 | 앱에서 운행 시작 등록 / 운행 종료 등록 |

---

## 3. 현행 그룹웨어 명세 (As-Is) — 화면 캡처 확보 후 갱신

> 화면 캡처는 `docs/screenshots/`에 저장하고, 이 절과 `docs/spec/groupware-form.md`를 함께 갱신한다. Mock 그룹웨어(§9.3)는 이 명세를 그대로 따라야 한다.

### 3.1 차량 예약 화면
| 필드 | 입력 방식 | 형식/제약 |
|---|---|---|
| 이용 시작 날짜 | 드롭다운 | `YYYY-MM-DD` |
| 이용 시작 시간 | 드롭다운 | `HH:MM`, **08:00 ~ 20:00, 30분 단위** (25개 옵션) |
| 이용 종료 날짜 | 드롭다운 | `YYYY-MM-DD` |
| 이용 종료 시간 | 드롭다운 | `HH:MM`, **08:00 ~ 20:00, 30분 단위** |
| (기타) | TBD | 차량 선택, 사용 목적 등 — 화면 확보 후 |

### 3.2 차량 일지 등록 화면 — 운행 정보
| # | 필드 | 현행 입력 | 형식/비고 | To-Be 값 출처 |
|---|---|---|---|---|
| 1 | 예약정보 | 드롭다운(최근 예약) | 옵션 라벨 형식 **TBD** | 앱에서 선택한 예약과 매칭 |
| 2 | 운전자 | 자동(예약 연동) | — | 그룹웨어 자동 |
| 3 | 부서 | 자동 | — | 그룹웨어 자동 |
| 4 | 출발일시 | 자동 | 예약 시작 일시 | 그룹웨어 자동 |
| 5 | 도착일시 | 자동 | 예약 종료 일시 | 그룹웨어 자동 |
| 6 | 출발누계(km) | 자동 | 직전 일지의 도착누계 | 그룹웨어 자동 (앱은 조회·표시·검증) |
| 7 | 사용목적 | 드롭다운 | 옵션 목록 **TBD** | 앱 선택(최근 선택값 기본) |
| 8 | 목적지 | 텍스트 | 자유 입력 | 앱 장소검색 결과 명칭 |
| 9 | 경유지 | 텍스트 | 복수 입력 형식 **TBD** (기본안: `, ` 구분) | 앱 장소검색 결과 명칭 |
| 10 | 도착누계(km) | 텍스트(수기) | 정수 | **예측값 → 계기판 OCR → 사용자 확정** |
| 11 | 거리 | 자동 계산 | 도착누계 − 출발누계 | 그룹웨어 자동 (앱도 동일 계산해 검증) |
| 12 | 주차 | 텍스트 | 예: `OO주차장 A-04` | **차량별 고정 주차장명 + 기둥 사진 OCR** |

### 3.3 주유대장 섹션 (주유 시에만)
| 필드 | 현행 입력 | 형식 | To-Be 값 출처 |
|---|---|---|---|
| 주유일시 — 날짜 | 드롭다운 | `YYYY-MM-DD` | 영수증 OCR 거래일시 → 분해 |
| 주유일시 — 시 | 드롭다운 | `00` ~ `23` | 〃 |
| 주유일시 — 분 | 드롭다운 | `00` ~ `59` | 〃 |
| 주유금액 | 텍스트 | 숫자 (콤마 허용 여부 **TBD**) | 영수증 OCR 결제 총액 |
| 지불방법 | 기본값 `법인카드` | 다른 옵션 **TBD** | 기본값 유지 (카드번호 끝 4자리로 검증) |

### 3.4 첨부·저장
- `사진추가+` 버튼으로 사진 첨부 (개수·용량·형식 제한 **TBD**)
- `저장` 버튼으로 등록 완료
- **To-Be**: 앱에서 촬영한 계기판·주차·영수증 사진을 그룹웨어 첨부에도 자동으로 올린다(증빙).

### 3.5 화면 확보 시 반드시 확인할 항목 (체크리스트)
- [ ] 예약정보 드롭다운의 옵션 라벨 형식, 노출 범위(최근 몇 건? 본인 것만?)
- [ ] 사용목적 옵션 전체 목록
- [ ] 필수 입력 항목과 검증 메시지
- [ ] 경유지 복수 입력 방식(한 칸에 구분자? 여러 칸?)
- [ ] 주유금액 입력 형식(콤마, '원' 단위 허용 여부), 지불방법 옵션 목록
- [ ] 사진 첨부 제한(개수, MB, 확장자)
- [ ] 저장 후 수정/삭제 가능 여부, 일지 등록 기한
- [ ] 그룹웨어 로그인 방식(SSO 여부), 모바일 그룹웨어 존재 여부, 외부망 접근 가능 여부
- [ ] 직전 일지 미등록 시 출발누계가 어떻게 표시되는지

---

## 4. To-Be 사용자 시나리오

### 4.1 기본 흐름 (Happy path)
```
[출발 전]  S1 홈: 오늘 내 예약 자동 표시 → [운행 시작]
           S2 체크인: 사용목적 선택 → 목적지 검색 → (경유지 추가) → 왕복 기본
                      → 시스템: 경로 API로 예상 거리 산출 → "예상 도착누계 12,388km" 표시
[운행 중]  S3 운행 중: 예약·예상값 표시, [주유 등록] 버튼, 목적지 수정 가능
[반납 시]  S4 반납 촬영: ① 계기판(필수) ② 주차 기둥(필수) ③ 주유 영수증(주유 시)
           → 시스템: OCR 3종 실행, 검증 규칙 적용
           S5 검토: 도착누계·주차·주유 값 + 출처 배지(자동/예측/OCR/수동) + 경고 → 사용자 확인/수정
           → [제출]
[제출 후]  S6 결과: 그룹웨어 등록 완료(또는 대기/실패 + 재시도/수동 처리 안내)
```

### 4.2 주유 흐름
운행 중 S3에서 [주유 등록] → 영수증 촬영 → OCR → 주유일시(날짜/시/분)·금액·지불방법 확인 → 운행 건에 첨부. 반납 시 S4에서 촬영해도 됨.

### 4.3 예외 흐름
| 상황 | 처리 |
|---|---|
| 계기판 OCR 실패/저신뢰 | 예측값 유지 + 직접 입력 유도, 사진은 첨부 |
| 기둥 번호 인식 실패 | 최근 사용 기둥 목록·직접 입력, 사진은 첨부 |
| 지하주차장 통신 불가 | 사진을 기기에 임시 보관(IndexedDB), 통신 복구 시 자동 업로드 |
| 직전 사용자 일지 미제출 | 출발누계 불확실 경고 표시 (BR-15), 관리자/직전 사용자 알림(선택) |
| 목적지 변경 | S3에서 수정 → 예측 재계산 |
| 그룹웨어 제출 실패 | 자동 재시도(지수 백오프) → 최종 실패 시 **'그룹웨어 입력용 요약 복사'** 제공 후 수동 완료 처리 |
| 예약 취소/미운행 | 체크인 전: 표시만. 체크인 후: 취소 처리(사유) |

---

## 5. 기능 요구사항 (FR)

| ID | 기능 | 수용 기준 (요약) |
|---|---|---|
| FR-01 | 로그인 | 사내 인증 방식 **TBD**. Phase 0~5는 `FakeAuth`(시드 사용자) 사용. 인증 어댑터로 분리 |
| FR-02 | 내 예약 조회 | 오늘 기준 진행 중/예정 예약 목록. 진행 중 예약 1건이면 자동 선택 |
| FR-03 | 출발 체크인 | 사용목적(필수), 목적지(필수, 장소검색), 경유지(0~5개, 순서 변경), 왕복/편도(기본 왕복). 저장 시 예상 거리·예측 도착누계 표시 |
| FR-04 | 운행 중 화면 | 예약 정보, 예측 도착누계, 주유 등록, 목적지/경유지 수정(재계산) |
| FR-05 | 반납 촬영 | 카메라 직접 촬영(`capture="environment"`) 및 앨범 선택. 계기판·주차 필수, 영수증 선택. 촬영 가이드 오버레이 |
| FR-06 | OCR 처리 | 사진별 OCR → 구조화 결과 + 신뢰도. 처리 중 진행 표시, p95 10초 이내 목표 |
| FR-07 | 검토·확정 | 필드별 값, 출처 배지(자동/예측/OCR/수동), 경고 메시지, 수정 가능. 모든 경고 확인 후에만 [제출] 활성 |
| FR-08 | 주유 등록 | 영수증 OCR → 주유일시(날짜/시/분)·금액·지불방법 매핑, 수정 가능 |
| FR-09 | 그룹웨어 제출 | `GroupwareGateway.submitTripLog` 호출, 멱등키, 재시도 큐, 결과 표시, 사진 첨부 |
| FR-10 | 수동 처리 지원 | 제출 실패 시 그룹웨어 입력 순서대로 정리된 요약 화면 + 복사 버튼, [수동 입력 완료] 처리 |
| FR-11 | 관리자 | 차량·주차장(기둥 패턴) 설정, 사용목적 옵션 동기화, 제출 실패 모니터링, OCR 수정률 리포트 |
| FR-12 | 알림(선택) | 반납 미완료 리마인드, 직전 일지 미제출 알림 — 채널 **TBD**(사내 메신저/메일) |

**비기능 요구사항 (NFR)**
- 모바일 우선: 폭 360px 기준, 한 손 조작, 터치 영역 ≥ 44px, 한국어 UI
- 반납 촬영 ~ 제출 완료 **2분 이내**(사용자 체감 기준)
- 이미지: 클라이언트에서 긴 변 2048px·JPEG 품질 0.85로 축소 후 업로드, 서버에서 OCR용 재가공(§8.3)
- 외부 API 장애 시에도 수동 입력으로 업무 완료 가능
- 로그에 개인정보·API 키·이미지 원본 미기록(마스킹)

---

## 6. 업무 규칙 (BR) — 모두 단위 테스트 대상

| ID | 규칙 | 위반 시 |
|---|---|---|
| BR-01 | 도착누계 ≥ 출발누계 | **확정 불가**(오류) |
| BR-02 | 거리 = 도착누계 − 출발누계 (정수 km) | — |
| BR-03 | 거리 ≤ 예약시간(h) × `MAX_KM_PER_HOUR`(기본 100) 그리고 ≤ `MAX_KM_PER_TRIP`(기본 1,000) | 경고 + 사유 입력 |
| BR-04 | OCR 값과 예측값 편차 > max(`DEV_ABS_KM`=20, 예측거리 × `DEV_RATIO`=0.3) | 경고 + 재확인 체크 필수 |
| BR-05 | OCR 결과가 null 또는 신뢰도 `low` | 자동 입력하지 않음(예측값 유지), 수동 입력 유도 |
| BR-06 | 예측 도착누계 = 출발누계 + round(경로거리km × 보정계수) (보정계수 기본 1.0, 차량별 설정) | — |
| BR-07 | 경로 = 기지 → 경유지(입력 순서) → 목적지 → 기지(왕복일 때) | — |
| BR-08 | 주차 텍스트 = `{주차장명} {층?} {기둥}`; 기둥은 주차장별 `pillarPattern` 정규식 통과 필수 | 통과 못하면 후보 목록 제시·직접 입력 |
| BR-09 | 주유일시 → 날짜 `YYYY-MM-DD`, 시 `00`~`23`, 분 `00`~`59` (0 채움) | — |
| BR-10 | 주유일시가 [예약 시작 − 1h, 예약 종료 + 2h] 밖 | 경고 |
| BR-11 | 주유금액: 정수(원), 0 < 금액 ≤ `MAX_FUEL_WON`(기본 300,000) | 범위 밖 오류/경고 |
| BR-12 | 영수증 유종 ≠ 차량 유종 | 경고(오주유 의심 또는 OCR 오류) |
| BR-13 | 지불방법 기본 `법인카드`; 카드 끝 4자리가 등록 법인카드 목록에 없음(목록 있을 때만) | 경고 |
| BR-14 | 같은 예약에 일지 제출은 1회 (멱등키 = 예약 키). 같은 영수증 승인번호 재사용 금지 | 차단 |
| BR-15 | 같은 차량의 직전 예약 일지가 미제출 | 출발누계 불확실 경고 + (선택) 알림 |
| BR-16 | 사진 EXIF 촬영시각이 있고, 예약 시간대 ±12h 밖 | 경고(지난 사진 재사용 의심) |
| BR-17 | OCR·예측으로 채운 값은 사용자 확인 없이는 제출 불가. 원값과 확정값 모두 감사로그 | — |
| BR-18 | 목적지 필수, 경유지 최대 5개 (경로 API 제약) | 입력 제한 |
| BR-19 | 사용목적은 그룹웨어 옵션 목록 중 하나 | 선택 강제 |
| BR-20 | 영수증이 취소 영수증이면 주유 등록 불가 | 오류 |

> 수치형 기준값(`MAX_KM_PER_HOUR` 등)은 모두 설정 파일(`config/rules.ts`)로 분리하고, 파일럿 결과로 조정한다.

---

## 7. 시스템 아키텍처

### 7.1 구성도
```mermaid
flowchart LR
  subgraph Phone[직원 휴대폰]
    PWA[모바일 웹앱 PWA<br/>촬영·이미지 축소·오프라인 임시보관]
  end
  subgraph Server[앱 서버 - 사내 또는 승인된 클라우드]
    API[API 계층<br/>인증·운행·사진·제출]
    DOM[도메인<br/>상태머신·업무규칙 BR]
    Q[제출 큐<br/>멱등·재시도]
    DB[(DB)]
    ST[(사진 저장소)]
  end
  subgraph Ext[외부 서비스 - 어댑터]
    PLACE[장소검색<br/>Kakao Local]
    ROUTE[자동차 경로<br/>Kakao Mobility / Naver Directions]
    OCR[OCR 엔진<br/>Vision LLM 기본]
  end
  GW[사내 그룹웨어<br/>차량 예약·일지·주유대장]

  PWA --> API --> DOM
  API --> DB & ST
  DOM --> Q --> GWG[GroupwareGateway] --> GW
  API --> PLACE & ROUTE & OCR
```

### 7.2 기술 스택 (기본값 — 해당 부서 표준이 있으면 그것을 따르고 ADR로 기록)
| 영역 | 기본 선택 | 이유 |
|---|---|---|
| 언어/런타임 | TypeScript (strict), Node.js 22 LTS | 프론트·백·RPA·LLM SDK를 한 언어로 |
| 패키지 관리 | pnpm workspaces | 모노레포(웹·mock 그룹웨어·도메인·어댑터) |
| 웹 | Next.js (App Router) + React + Tailwind CSS, PWA(manifest + service worker) | 모바일 웹, 서버 API 동시 제공 |
| 스키마 검증 | Zod | 클라이언트·서버·LLM 구조화 출력 스키마 공유 |
| DB | Prisma + SQLite(개발/프로토타입) → PostgreSQL(운영) | 이관 용이 |
| 사진 저장 | `StorageAdapter`: 로컬 디스크(개발) → 사내 S3 호환 저장소(운영) | |
| 이미지 처리 | sharp (서버) | 회전 보정·리사이즈·메타데이터 제거 |
| 테스트 | Vitest(단위·통합), Playwright(E2E, 모바일 뷰포트), MSW(HTTP 모킹) | |
| Mock 그룹웨어 | Hono(경량 서버) + 서버 렌더링 HTML | 실제 폼 구조 모사(RPA 테스트 겸용) |
| 그룹웨어 RPA(선택 시) | Playwright | 테스트 도구와 동일 |
| OCR(LLM) | `@anthropic-ai/sdk`, 구조화 출력(Zod) | §8.3 |

### 7.3 디렉토리 구조
```
vehicle-log/
├─ CLAUDE.md                      # Claude Code 상시 지침 (§11.3)
├─ README.md                      # 사람용: 설치·실행 3단계
├─ docs/
│  ├─ WORK_ORDER.md               # 이 문서
│  ├─ progress.md                 # 진행 기록 (§11.10)
│  ├─ spec/
│  │  ├─ groupware-form.md        # §3 상세 (화면 캡처 기반)
│  │  ├─ business-rules.md        # §6 상세
│  │  └─ adapters.md              # §7.4, §8, §9 상세
│  ├─ decisions/                  # ADR-0001-tech-stack.md ...
│  └─ screenshots/                # 그룹웨어 화면 캡처
├─ apps/
│  ├─ web/                        # 모바일 웹앱 + API (Next.js)
│  └─ mock-groupware/             # 그룹웨어 모사 서버 (하네스)
├─ packages/
│  ├─ domain/                     # 엔티티·상태머신·BR 규칙·포매터 (순수 TS)
│  ├─ adapters/                   # 인터페이스 + Fake + 실구현
│  └─ test-fixtures/              # 시드 데이터·녹화 응답·합성 이미지
├─ evals/
│  ├─ ocr/{odometer,parking,receipt}/
│  │  ├─ synthetic/               # 커밋 가능 (합성 이미지)
│  │  └─ private/                 # 실사진 — git 제외, 접근 통제
│  └─ run-eval.ts
├─ e2e/                           # Playwright 시나리오
├─ config/rules.ts                # BR 기준값
├─ .claude/                       # settings.json, commands/, agents/
└─ .github/workflows/ci.yml       # (또는 사내 CI)
```

### 7.4 어댑터 인터페이스 (요지 — 실제 시그니처는 `docs/spec/adapters.md`에서 확정)
```ts
// 공통
export type LatLng = { lat: number; lng: number };
export type ImageInput = { bytes: Buffer; mime: 'image/jpeg' | 'image/png' | 'image/webp' };
export type Confidence = 'high' | 'medium' | 'low';

// 장소 검색
export interface PlaceSearchProvider {
  search(query: string, opts?: { near?: LatLng; size?: number }): Promise<Place[]>;
}
export type Place = { providerId: string; name: string; address: string; lat: number; lng: number };

// 자동차 경로 거리
export interface RouteProvider {
  readonly name: string; // 'kakao-mobility' | 'naver-directions' | 'fake'
  drivingDistance(input: { origin: LatLng; destination: LatLng; waypoints: LatLng[] }):
    Promise<{ distanceMeters: number; durationSeconds: number }>;
}

// OCR (사진 종류별로 분리)
export interface OdometerReader { read(img: ImageInput): Promise<OdometerResult> }
export interface ParkingSignReader { read(img: ImageInput, lot: ParkingLotProfile): Promise<ParkingResult> }
export interface ReceiptReader { read(img: ImageInput): Promise<ReceiptResult> }

// 그룹웨어
export interface GroupwareGateway {
  listMyReservations(user: UserRef, range: { from: Date; to: Date }): Promise<GwReservation[]>;
  getTripLogDefaults(user: UserRef, reservationKey: string): Promise<GwTripLogDefaults>; // 운전자·부서·출발/도착일시·출발누계
  listPurposeOptions(): Promise<string[]>;
  submitTripLog(user: UserRef, payload: GwTripLogPayload): Promise<GwSubmitResult>;
  findSubmittedLog(reservationKey: string): Promise<GwSubmittedLog | null>; // 중복 제출 방지
}

export type GwTripLogPayload = {
  idempotencyKey: string;          // = reservationKey (BR-14)
  reservationKey: string;          // 예약정보 드롭다운 선택값
  purpose: string;                 // 사용목적
  destination: string;             // 목적지
  waypoints: string;               // 경유지 (구분자 TBD, 기본 ', ')
  arrivalOdometerKm: number;       // 도착누계
  parking: string;                 // 주차 (예: 'OO주차장 B2 A-04')
  fuel?: {
    date: string;                  // 'YYYY-MM-DD'
    hour: string;                  // '00'~'23'
    minute: string;                // '00'~'59'
    amountWon: number;             // 표시 형식(콤마)은 게이트웨이 구현에서 변환
    payment: string;               // 기본 '법인카드'
  };
  photos: { kind: 'odometer' | 'parking' | 'receipt' | 'other'; storageKey: string; mime: string }[];
};
```
그 외 `StorageAdapter`, `Clock`(테스트 시간 고정), `AuthProvider`, `Notifier`(선택)도 같은 방식으로 정의한다. **모든 인터페이스는 Phase 0에서 Fake 구현을 먼저 만든다.**

### 7.5 데이터 모델 (요지)
| 엔티티 | 주요 필드 |
|---|---|
| User | id, employeeNo, name, dept, gwUserId, role(user/admin) |
| Vehicle | id, plateNo, model, fuelType(GASOLINE/DIESEL/LPG/HYBRID/EV), homeLotId, distanceFactor(보정계수, 기본 1.0), active |
| ParkingLot | id, name(예: `OO주차장`), lat, lng, pillarPattern(정규식, 예 `^[A-F]-\d{2}$`), floorPattern, displayFormat |
| Trip | id, userId, vehicleId, reservationKey, reservedStart, reservedEnd, status, purpose, destination(name, lat, lng), waypoints(json), roundTrip, startOdometerKm, estDistanceKm, estArrivalKm, ocrArrivalKm, finalArrivalKm, parkingText, submittedAt |
| FuelRecord | id, tripId, fueledAt, amountWon, liters, unitPriceWon, fuelType, stationName, cardLast4, approvalNo, payment, source(OCR/MANUAL) |
| Photo | id, tripId, kind, storageKey, sha256, exifTakenAt, width, height, uploadedAt, deleteAfter |
| OcrRun | id, photoId, engine, engineVersion, promptVersion, parsedJson, confidence, latencyMs, estCost |
| RouteEstimate | id, tripId, provider, distanceMeters, durationSeconds, createdAt (요청 좌표 외 외부 응답 원문 저장 금지 — §8.1 이용약관) |
| Submission | id, tripId, mode(api/rpa/manual), status, attempt, lastError, idempotencyKey, payloadJson, createdAt |
| AuditLog | id, actorId, tripId, action, before(json), after(json), at |

### 7.6 운행(Trip) 상태 머신
```mermaid
stateDiagram-v2
  [*] --> RESERVED: 예약 동기화
  RESERVED --> IN_USE: 출발 체크인
  IN_USE --> REVIEW: 반납 촬영 업로드 + OCR 완료
  REVIEW --> QUEUED: 사용자 확정
  QUEUED --> SUBMITTED: 그룹웨어 등록 성공
  QUEUED --> FAILED: 재시도 한도 초과
  FAILED --> QUEUED: 재시도
  FAILED --> MANUAL_DONE: 사용자가 그룹웨어 직접 입력 완료
  RESERVED --> CANCELLED
  IN_USE --> CANCELLED: 사유 입력
  REVIEW --> IN_USE: 반납 취소(재촬영)
```
- 허용되지 않은 전이는 예외로 막고, **금지 전이 테스트**를 작성한다.
- 주유 기록(FuelRecord)은 `IN_USE` ~ `REVIEW` 상태에서 추가·수정 가능.

### 7.7 앱 내부 API (예시)
| Method | Path | 설명 |
|---|---|---|
| GET | `/api/reservations?date=` | 내 예약 목록 |
| POST | `/api/trips` | 체크인(예약키, 목적, 목적지, 경유지, 왕복) → 예측 결과 반환 |
| PATCH | `/api/trips/:id` | 목적지 등 수정(예측 재계산) |
| POST | `/api/trips/:id/photos` | 사진 업로드(kind) → OCR 비동기 실행 |
| GET | `/api/trips/:id/review` | 검토 화면 데이터(값·출처·경고) |
| POST | `/api/trips/:id/confirm` | 사용자 확정 → 제출 큐 등록 |
| POST | `/api/trips/:id/fuel` | 주유 등록 |
| GET | `/api/places?q=` | 장소 검색 프록시(키 은닉) |

---

## 8. 외부 서비스

> 무료 이용량·정책은 **2026-12 조사 기준**이며 변경될 수 있다. 착수 시 공식 페이지에서 다시 확인하고 `docs/decisions/`에 기록한다.

### 8.1 장소 검색 — Kakao Local (키워드 장소 검색)
- 사용자가 입력한 "OO시청" 같은 키워드 → 장소명·주소·좌표.
- 서버에서만 호출(REST 키 은닉), 클라이언트는 `/api/places` 프록시 사용.
- **주의**: 카카오 로컬 API는 응답 데이터의 별도 저장을 제한하는 정책이 안내되어 있다. 운행 기록에 필요한 최소 정보(선택한 장소명, 좌표)만 보관하고, 약관을 검토해 ADR로 남긴다.
- 대안: 네이버 검색(지역) API.

### 8.2 자동차 경로 거리 — Kakao Mobility(기본) / Naver Directions 5(대체)
| 서비스 | 용도 | 무료 이용량(조사 시점) | 비고 |
|---|---|---|---|
| 카카오모빌리티 자동차 길찾기 | **기본** | 일 10,000건 | 경유지 지원. **사용 권한 신청이 필요할 수 있음** |
| 네이버 클라우드 Maps Directions 5 | **대체(fallback)** | 월 60,000건 (대표 계정 1개 기준) | 경유지 최대 5개 |
| ODsay | **사용하지 않음** | — | 대중교통 경로 API로 자동차 주행거리 산출에 부적합 |

- 사용량 예상: 차량 10대 × 일 2회 × 2호출 ≈ 일 40건 → 무료 범위 내 (가정).
- 구현: `KakaoMobilityRoute`, `NaverDirectionsRoute` 두 어댑터 + `FallbackRoute`(1차 실패·쿼터 초과 시 2차). 일일 호출 카운터와 임계치(80%) 경고.
- 좌표 순서(경도/위도), 인증 헤더, 경유지 구분자 등 세부 요청 형식은 **각 공식 문서로 확인 후** 구현하고 녹화 fixture로 계약 테스트한다.

### 8.3 OCR 엔진 — Vision LLM 기본, 평가 하네스로 최종 선택
| 후보 | 장점 | 단점 |
|---|---|---|
| **Vision LLM (Claude API) — 기본** | 3종(계기판·기둥·영수증)을 하나의 방식으로 처리, ODO/TRIP 구분 같은 맥락 판단, 구조화 출력(JSON 스키마) | 사진이 외부로 전송됨(보안 검토), 호출당 비용 |
| CLOVA OCR (일반 + 영수증 특화 모델) | 국내 서비스, 영수증 key-value 추출 특화 | 계기판·기둥은 별도 후처리 규칙 필요, 요금 확인 필요 |
| 오픈소스 OCR (사내 설치) | 외부 전송 없음, 무료 | 계기판 세그먼트 숫자·반사 사진 정확도 우려, 운영 부담 |

**Vision LLM 사용 시 구현 지침**
- 모델: `claude-opus-5-5` (설계 시점 기본값). 비용·속도 목적의 모델 변경은 **평가 하네스 결과를 근거로 담당 부서가 결정**하고 ADR로 남긴다.
- 구조화 출력: `client.messages.parse({ ..., output_config: { format: zodOutputFormat(Schema) } })` 형태로 Zod 스키마를 강제한다(부록 A 스키마). `parsed_output`이 null이면 실패로 처리.
- `stop_reason`을 먼저 확인한다(`refusal` 등). 서버 측 fallback 옵션 적용 여부는 `claude-api` 스킬 안내에 따른다.
- 판독 작업이므로 `output_config.effort`를 명시하고(낮은 단계부터) 평가 하네스로 조정한다.
- **전처리(서버, sharp)**: EXIF 기준 회전 보정 → 긴 변 1568px 이하로 리사이즈 → **EXIF·GPS 등 메타데이터 제거 후 전송**(촬영시각은 전송 전에 따로 추출해 보관).
- **앵커링 금지**: 계기판 판독 프롬프트에 예측값·출발누계를 넣지 않는다(모델이 예상값을 따라 적는 오류 방지). 비교는 코드(BR-04)에서 한다.
- 추정 비용(가정: 사진 1장 ≈ 입력 2천 토큰·출력 0.5천 토큰): 1장당 약 $0.02 → 월 1,320장(차량 10대 × 일 2회 × 22일 × 3장) ≈ 월 $26. 실제 값은 Phase 4에서 측정해 갱신.

### 8.4 키·쿼터 관리
- 모든 키는 서버 환경변수(`.env`, 운영은 비밀 저장소). `.env.example`에는 키 이름만.
- 외부 호출은 모두 타임아웃(장소 3s, 경로 5s, OCR 30s)과 재시도 정책을 가진다.
- 호출 수·실패율·지연·추정 비용을 관리자 화면에 노출(FR-11).

---

## 9. 그룹웨어 연동 (GroupwareGateway)

### 9.1 연동 방식 후보 — **결정 필요 (IT 부서 협의)**
| 방식 | 내용 | 장점 | 단점/전제 |
|---|---|---|---|
| **A. 공식 API/DB 연동** | 그룹웨어가 제공하는 API 또는 IT가 열어주는 연동 | 가장 안정적, 화면 변경에 강함 | 제공 여부·일정 불확실 |
| **B. 화면 자동화(RPA)** | 서버의 헤드리스 브라우저가 그룹웨어 화면에 대신 입력·저장 | 그룹웨어 수정 없이 가능 | 사용자 권한 위임(SSO 토큰/서비스계정) **보안 승인 필수**, 화면 변경 시 깨짐 |
| **C. 반자동(입력 도우미)** | 앱이 값을 모두 준비 → 사용자가 그룹웨어에 붙여넣기 | 즉시 가능, 보안 부담 최소 | 사용자가 그룹웨어 화면을 한 번은 열어야 함 |

- **권고**: A 가능 여부를 먼저 확인 → 불가 시 B(보안 승인 전제). **C는 모든 경우의 대체 경로로 항상 구현**(FR-10).
- 도메인 코드는 방식과 무관하게 `GroupwareGateway`만 호출한다. 구현체: `MockGateway`(하네스), `ManualGateway`(C), `RpaGateway`(B), `ApiGateway`(A).

### 9.2 RPA(B) 선택 시 추가 요구사항
- 셀렉터는 한 파일(`selectors.ts`)에 모으고, **셀렉터 계약 테스트**(폼 열기 → 필수 필드 존재 확인 → 저장하지 않음)를 매일 1회 실행해 화면 변경을 조기 감지.
- 저장 후 등록 결과를 다시 조회해 값 일치 확인(사후 검증).
- 사용자 비밀번호를 저장하지 않는다. 위임 방식은 보안 부서 승인 내용대로 구현.

### 9.3 Mock 그룹웨어 (하네스의 핵심)
- `apps/mock-groupware`: §3 명세와 **같은 필드·같은 드롭다운 형식·같은 자동입력 동작**을 가진 HTML 폼 서버.
  - 시드: 차량, 사용자, 예약, **직전 일지(출발누계 체인)**.
  - 저장 시 서버 메모리/JSON에 기록, 테스트용 조회 엔드포인트 `/__test/state`, 초기화 `/__test/reset`.
  - **장애 주입**: 지연, 500 오류, 세션 만료, 필드 id 변경(셀렉터 깨짐), 저장 후 값 누락.
- 그룹웨어 화면 캡처가 확보되면 라벨·순서·옵션을 실제와 맞추고 `docs/spec/groupware-form.md`를 갱신한다.

### 9.4 실연동 안전 수칙
- 🛑 실서버 쓰기는 **테스트 계정 + 테스트 차량(또는 IT가 지정한 테스트 환경)** 에서만, 사람 승인 후 진행.
- 환경 변수 `GW_MODE=mock|manual|rpa|api` — 기본값 `mock`. `rpa|api`는 `GW_WRITE_ENABLED=true`가 함께 있어야 쓰기 허용.
- 모든 제출은 멱등키로 중복 방지, 제출 전 `findSubmittedLog`로 이미 등록됐는지 확인.

---

## 10. 보안·개인정보 요구사항

| 항목 | 요구사항 |
|---|---|
| 외부 전송 | 사진(OCR), 장소 키워드(검색), 좌표(경로)가 외부로 나감 → **보안성 검토 승인 후** 실데이터 사용. 승인 전에는 합성/샘플 데이터만 |
| 사진 메타데이터 | 외부 전송 전 EXIF/GPS 제거 |
| 사진 보관 | 그룹웨어 첨부 완료 후 앱 보관 기간 `PHOTO_RETENTION_DAYS`(기본 90일, TBD) 경과 시 자동 삭제 배치 |
| 인증·권한 | 본인 운행만 조회/수정, 관리자 권한 분리. 세션 만료·CSRF 대책 |
| 비밀정보 | API 키·그룹웨어 자격증명은 코드/로그/커밋 금지. Claude Code 권한 설정으로 `.env` 읽기 차단 |
| 감사로그 | OCR 원값·예측값·사용자 확정값·제출 결과를 모두 기록(BR-17) |
| 평가용 실사진 | `evals/**/private/`에만 보관, git 제외, 얼굴·타 차량 번호판 노출 사진은 제외하거나 가림 처리 |
| 통신 | HTTPS 필수. 외부망에서 접근 시 사내 정책(VPN/MDM 등) 준수 — **TBD** |

---

## 11. 하네스 엔지니어링 (Phase 0 상세)

### 11.1 목적
Claude Code가 **사람의 개입 없이도 스스로 옳고 그름을 판단할 수 있는 작업 환경**을 먼저 만든다. 구체적으로:
- 한 번의 명령으로 "지금 코드가 정상인가?"를 판정할 수 있다(`pnpm check`).
- 실제 그룹웨어·외부 API 없이도 전체 흐름을 재현·테스트할 수 있다(Mock 그룹웨어, Fake 어댑터, 녹화 fixture).
- OCR 품질을 숫자로 측정할 수 있다(평가 하네스).
- 세션이 바뀌어도 맥락이 끊기지 않는다(`CLAUDE.md`, `docs/progress.md`, ADR).

### 11.2 구성요소 체크리스트
| # | 구성요소 | 완료 기준 |
|---|---|---|
| H1 | 모노레포 스캐폴딩 (pnpm, TS strict, ESLint, Prettier) | `pnpm install` 후 `pnpm check` 통과 |
| H2 | `CLAUDE.md` (§11.3 템플릿) | 명령어·규칙·금지사항 포함 |
| H3 | `docs/` 구조 (spec, decisions, progress, screenshots) | ADR-0001(기술 스택) 작성 |
| H4 | 명령어 규약 (§11.4) | 모든 스크립트 동작 |
| H5 | 어댑터 인터페이스 + **Fake 구현 전부** | 단위 테스트에서 Fake로 전체 흐름 구성 가능 |
| H6 | Mock 그룹웨어 + 시드 + 장애 주입 | E2E에서 기동·초기화·상태 조회 가능 |
| H7 | E2E 스모크 (모바일 뷰포트 2종) | 앱 기동 → 홈 → Mock 예약 표시 |
| H8 | OCR 평가 하네스 (§11.6) | 합성 이미지 + Fake 엔진으로 리포트 생성 |
| H9 | Claude Code 설정 (§11.8) | 권한·훅·명령 동작 |
| H10 | CI (§11.9) | PR마다 check + e2e(mock) + eval(fake) |
| H11 | **오프라인 테스트 보장** | 네트워크 차단 상태에서 전체 테스트 통과 |

### 11.3 `CLAUDE.md` 초안 (Phase 0에서 이 내용을 기반으로 작성)
```markdown
# 업무차량 운행일지 자동화 — Claude 작업 지침

## 프로젝트 한 줄 요약
직원이 휴대폰으로 출발 목적지 입력·반납 사진 촬영만 하면, 경로 API 예측 + OCR로
그룹웨어 차량 일지(주유대장 포함)를 채워 사용자 확인 후 제출하는 모바일 웹앱.

## 먼저 읽을 것
1. docs/progress.md (현재 Phase, 다음 할 일)  2. docs/WORK_ORDER.md 의 현재 Phase 절

## 명령어
- pnpm check        # 타입체크 + 린트 + 단위테스트 (작업 후 항상 실행, 실패 상태로 끝내지 않기)
- pnpm test:e2e     # Playwright (Mock 그룹웨어 자동 기동)
- pnpm eval:ocr -- --type odometer --engine fake
- pnpm dev / pnpm mock:gw / pnpm db:reset

## 절대 규칙
- 외부 서비스는 packages/adapters 인터페이스로만 호출. 테스트에서 실제 네트워크 호출 금지.
- 업무 규칙(BR-xx)은 packages/domain 순수 함수. 테스트 이름에 규칙 ID 포함.
- OCR/예측 값은 사용자 확정 전 제출 금지 (BR-17).
- GW_MODE 기본 mock. 실제 그룹웨어 쓰기, 실사진 외부 전송, 운영 키 사용은 사람 승인 없이 금지.
- .env, evals/**/private/** 는 읽거나 커밋하지 않는다.
- TBD 값을 임의 확정하지 말고 설정/어댑터로 분리 후 docs/decisions에 ADR 기록.
- UI 문구는 한국어, 모바일(360px) 우선.

## 작업 마무리 루틴
1. pnpm check 통과  2. 관련 e2e 통과  3. docs/progress.md 갱신(한 일/결정/막힌 점/다음 할 일)
```

### 11.4 명령어 규약 (package.json scripts)
| 명령 | 내용 |
|---|---|
| `pnpm check` | `typecheck` + `lint` + `test`(Vitest, 외부 호출 없음) — **모든 작업의 기본 판정 기준** |
| `pnpm test:e2e` | Mock 그룹웨어·웹앱 기동 후 Playwright(모바일 뷰포트: iPhone 계열 1종, Android 계열 1종) |
| `pnpm eval:ocr -- --type <odometer\|parking\|receipt> --engine <fake\|claude\|...> [--set synthetic\|private]` | OCR 평가 리포트 생성 |
| `pnpm mock:gw` | Mock 그룹웨어 단독 기동 |
| `pnpm dev` | 웹앱 개발 서버 (`GW_MODE=mock` 기본) |
| `pnpm db:reset` | DB 초기화 + 시드 |
| `pnpm gate -- --phase <n>` | 해당 Phase Gate 항목 자동 점검 + 결과 출력 (`/phase-gate` 명령에서 사용) |

### 11.5 테스트 전략
| 층위 | 대상 | 도구 | 원칙 |
|---|---|---|---|
| 단위 | BR 규칙, 상태머신, 포매터(주유일시 분해·주차 텍스트) | Vitest | 경계값 포함, `packages/domain` 커버리지 ≥ 90% |
| 계약 | 각 실 어댑터 ↔ 녹화된 응답 | Vitest + MSW | 외부 응답 형식 변경 감지 |
| 통합 | API 라우트 + Fake 어댑터 + SQLite | Vitest | 시간은 `Clock` 주입으로 고정 |
| E2E | 모바일 화면 시나리오 ↔ Mock 그룹웨어 | Playwright | 장애 주입 시나리오 포함 |
| 평가 | OCR 정확도 | `evals/run-eval.ts` | 수치 기준(§11.6)으로 Gate 판정 |

### 11.6 OCR 평가 하네스
- **데이터 형식**: `evals/ocr/<type>/<set>/labels.jsonl` 한 줄에 한 건.
  ```json
  {"id":"odo-0001","file":"odo-0001.jpg","expected":{"odometer_km":12388},"tags":["digital","night","glare"]}
  {"id":"park-0001","file":"park-0001.jpg","expected":{"floor":"B2","pillar":"A-04"},"tags":["low-light"]}
  {"id":"rcpt-0001","file":"rcpt-0001.jpg","expected":{"transaction_datetime":"2026-12-14 15:32","total_amount_won":72000,"fuel_type":"DIESEL"},"tags":["thermal-paper"]}
  ```
- **지표**: 정답률(필드별/건별), **확신 오답률**(confidence high/medium인데 틀린 비율 — 가장 위험), 판독 포기율(null), 지연 p50/p95, 추정 비용.
- **리포트**: `evals/reports/<date>-<type>-<engine>.md|json`, 태그별 분해(야간·반사 등) 포함.
- **목표 기준(초안, 파일럿 전 확정)**:

| 종류 | 건별 정답률 | 확신 오답률 |
|---|---|---|
| 계기판 ODO | ≥ 95% | ≤ 1% |
| 주차 기둥 | ≥ 90% | ≤ 2% |
| 영수증 (금액·일시) | ≥ 98% (금액), ≥ 95% (일시) | ≤ 1% |

- **데이터 확보**: Phase 0은 sharp로 만든 합성 이미지(숫자 렌더링) 5건/종 + Fake 엔진으로 파이프라인만 검증. Phase 4에서 실사진 종류별 30건 이상(목표 50건, 차종·조명 다양화) 수집·라벨링.

### 11.7 Mock 그룹웨어 — §9.3 참조

### 11.8 Claude Code 설정 (`.claude/`)
- **권한(`settings.json`)**: `pnpm` 스크립트 실행 허용, `.env*`·`evals/**/private/**` 읽기 거부.
- **훅(hooks)**:
  - 파일 편집 후(PostToolUse, Edit|Write): 변경 파일 Prettier 포맷.
  - 편집 전(PreToolUse, Edit|Write): `.env*`, `evals/**/private/**` 경로 수정 차단.
  - 작업 종료 시(Stop): `pnpm check` 빠른 모드 실행 결과 요약(실패 시 알림).
  - 훅 JSON 형식은 Claude Code 최신 문서(또는 `update-config` 스킬)로 확인 후 작성한다.
- **커스텀 명령(`commands/`)**:
  - `/phase-gate` — 현재 Phase의 Gate 항목을 점검하고 `docs/progress.md`에 결과 기록.
  - `/eval-ocr` — 지정 종류·엔진으로 평가 실행 후 요약.
- **서브에이전트(선택, `agents/`)**: `rule-reviewer` — 변경 사항이 BR-xx와 §0 규칙을 위반하는지 검토.

### 11.9 CI
- 트리거: PR, main 푸시. 단계: install → `pnpm check` → `pnpm test:e2e`(mock) → `pnpm eval:ocr --engine fake`(파이프라인 확인).
- 실 API·실사진 평가는 CI에서 돌리지 않는다(수동 실행, 승인된 환경에서만).

### 11.10 `docs/progress.md` 규약
```markdown
# 진행 현황
- 현재 Phase: 2 (모바일 UI & 출발 체크인)
- 마지막 갱신: 2027-01-xx

## 완료된 Gate
- [x] Phase 0 — 2027-01-xx (check/e2e/eval 통과, 리포트 링크)

## 이번 세션에 한 일
## 내린 결정 (ADR 링크)
## 막힌 점 / 사람 확인 필요 (🛑)
## 다음 할 일 (우선순위 순)
```

---

## 12. 단계별 작업 계획

> 기간은 1인 개발 + Claude Code 기준 **추정치**이며, IT·보안 협의 일정에 따라 달라진다.

### Phase 0 — 하네스 구축 (약 1주)
- **작업**: §11.2 H1~H11 전부. 도메인 규칙은 BR-01 하나만 샘플로 구현(테스트 패턴 확립).
- **Gate**
  - [ ] 새로 클론한 저장소에서 README의 3단계 이내 명령으로 설치·실행
  - [ ] `pnpm check` 통과, `pnpm test:e2e` 스모크 통과, `pnpm eval:ocr --engine fake` 리포트 생성
  - [ ] 네트워크 차단 상태에서 위 3개 통과
  - [ ] `CLAUDE.md`, `docs/progress.md`, ADR-0001 존재

### Phase 1 — 도메인 코어 (약 1주)
- **작업**: 엔티티·Zod 스키마, Prisma 스키마·마이그레이션·시드, 상태머신(§7.6), BR-01~20, 그룹웨어 페이로드 포매터(주유일시 분해, 주차 텍스트, 경유지 문자열), `config/rules.ts`.
- **Gate**
  - [ ] BR 전 규칙 테스트(경계값 포함) 통과, domain 커버리지 ≥ 90%
  - [ ] 금지 전이 테스트 통과
  - [ ] 포매터 출력이 §3 형식과 일치(예: 9시 5분 → `09`, `05`)

### Phase 2 — 모바일 UI & 출발 체크인 (Fake 어댑터, 약 1~2주)
- **작업**: S0 로그인(Fake), S1 홈, S2 체크인(장소검색 자동완성, 경유지 순서 변경, 왕복 토글), S3 운행 중. 예측 거리·예측 도착누계 카드.
- **Gate**
  - [ ] E2E "예약 선택 → 체크인 → 예측값 표시" 모바일 2종 통과
  - [ ] 접근성 자동 점검(axe) 치명 위반 0건

### Phase 3 — 장소·경로 실연동 (약 1주)
- 🛑 **STOP**: 키 발급·외부 API 사용 승인 확인 전 실호출 금지.
- **작업**: `KakaoLocalPlaceSearch`, `KakaoMobilityRoute`, `NaverDirectionsRoute`, `FallbackRoute`, 쿼터 카운터·경고, 녹화 fixture 계약 테스트.
- **Gate**
  - [ ] 계약 테스트 통과(CI는 녹화본만 사용)
  - [ ] 실제 키로 수동 검증 5건(기지 → 주요 목적지 왕복) 결과를 progress.md에 기록(지도 앱 거리와 비교)

### Phase 4 — OCR 3종 (약 2주, 사진 수집 포함)
- 🛑 **STOP**: 실사진을 외부 OCR로 보내기 전 보안 승인 확인.
- **작업**: 이미지 전처리(회전·리사이즈·메타데이터 제거·촬영시각 추출), `ClaudeVisionOdometerReader` / `ClaudeVisionParkingReader` / `ClaudeVisionReceiptReader`(부록 A), (선택) 비교 엔진, 실사진 수집·라벨링, 평가 실행 → 엔진·프롬프트·임계값 결정(ADR).
- **Gate**
  - [ ] §11.6 목표 기준 달성, 또는 미달 시 원인·대안 보고서 작성 후 사람 승인
  - [ ] 프롬프트·스키마 버전이 OcrRun에 기록됨

### Phase 5 — 반납·검토·제출 (Mock 그룹웨어, 약 1~2주)
- **작업**: S4 반납 촬영(촬영 가이드, 오프라인 임시 보관·자동 재업로드), S5 검토(출처 배지·경고·재확인 체크), S6 결과, 주유 등록 플로우, 제출 큐(멱등·지수 백오프·실패 알림), `ManualGateway`(입력 도우미), 감사로그.
- **Gate**: Mock 그룹웨어 대상 E2E 전부 통과
  - [ ] 기본 흐름(주유 없음) / 주유 포함
  - [ ] OCR 실패 → 수동 입력
  - [ ] 제출 실패(500·세션 만료) → 재시도 → 성공 / 최종 실패 → 수동 완료
  - [ ] 직전 일지 미제출 경고(BR-15)
  - [ ] 업로드 중 네트워크 끊김 → 복구 후 자동 업로드

### Phase 6 — 그룹웨어 실연동 (결정된 방식, 약 2주 · 협의에 따라 변동)
- 🛑 **STOP**: 연동 방식(§9.1) 결정과 보안 승인 확인 전 착수 금지. 실서버 쓰기 전 매번 승인.
- **작업**: 6a 읽기(예약 목록·일지 기본값·사용목적 옵션) → 6b 쓰기(테스트 계정·테스트 차량) → 등록 후 그룹웨어 화면에서 사람이 대조. RPA라면 셀렉터 계약 테스트 일 1회.
- **Gate**
  - [ ] 테스트 등록 10건이 그룹웨어 화면 값과 100% 일치(대조 체크리스트)
  - [ ] 잘못 등록된 경우의 삭제/정정 절차 문서화

### Phase 7 — 파일럿 준비·운영 (준비 1주 + 파일럿 2~4주)
- **작업**: 사내 배포(HTTPS), 모니터링·알림, 백업, 사진 보존기간 삭제 배치, 사용자 1페이지 가이드, 관리자 가이드, KPI 수집.
- **Gate**
  - [ ] 보안 점검 체크리스트(§10) 통과
  - [ ] 파일럿 KPI 리포트: 작성 소요시간, OCR 값 수정률, 제출 성공률, 사용자 만족도

### Backlog (확장)
- 모바일 **예약 생성**(날짜 `YYYY-MM-DD`, 시간 08:00~20:00 30분 단위 검증 포함)
- 차량별 보정계수 자동 학습(실제/예측 거리 비율)
- 사내 메신저 알림(반납 리마인드, 직전 일지 미제출)
- 관리자 통계(차량별 운행·주유 추이)

---

## 13. 미결정 사항과 기본 가정

| # | 항목 | 기본 가정(구현 기본값) | 결정 주체 |
|---|---|---|---|
| D1 | 그룹웨어 연동 방식 | A 확인 → 불가 시 B, C는 상시 | IT·보안 |
| D2 | 외부 API(지도·OCR) 사용 가능 여부 | 보안 승인 후 사용, 전까지 합성 데이터 | 보안 |
| D3 | 앱 호스팅 위치·외부망 접근 | 사내 서버 + 사내 정책상 허용된 모바일 접근 | IT |
| D4 | 로그인 방식 | 사내 SSO(가능 시), 아니면 사번+사내메일 OTP | IT |
| D5 | OCR 엔진 | Vision LLM 기본, 평가 후 확정 | 개발 부서 |
| D6 | 사진 보관 기간 | 90일 | 총무/보안 |
| D7 | 사용목적 옵션 목록 | 그룹웨어에서 동기화 | 화면 확보 후 |
| D8 | 경유지 입력 형식 | `, ` 구분 한 칸 | 화면 확보 후 |
| D9 | 주유금액 형식 | 숫자만(콤마 없음) | 화면 확보 후 |
| D10 | 왕복 기본 여부 | 왕복 기본, 편도 토글 | 현업 |
| D11 | 알림 채널 | 없음(파일럿 후 결정) | 현업 |
| D12 | 파일럿 대상 | 차량 1~2대, 사용자 5~10명 | 현업 |

---

## 14. 인계 체크리스트 (현업 → 개발 부서 제공 자료)
- [ ] 그룹웨어 화면 캡처: 차량 예약, 차량 일지 등록(빈 화면/입력 완료 화면), 주유대장 섹션, 사진 첨부, 저장 후 화면, 오류 메시지
- [ ] 사용목적 드롭다운 옵션 목록, 지불방법 옵션 목록
- [ ] 차량 목록: 차량번호, 차종, 유종, 고정 주차장명, 주차장 주소
- [ ] 주차장별 기둥 표기 체계(사진 + 규칙, 예: `A~F-01~20`, 층 `B1~B3`)
- [ ] 차종별 계기판 사진 샘플(ODO 표시 방법 확인용), 주유 영수증 샘플(주유소 2~3곳)
- [ ] 법인카드 끝 4자리 목록(선택, BR-13)
- [ ] IT 담당자 연락처(연동 방식 협의), 보안 검토 요청 경로

---

## 부록 A. OCR 프롬프트·출력 스키마 초안 (Vision LLM)

> 프롬프트는 `packages/adapters/src/ocr/prompts/`에 버전과 함께 저장하고, 변경 시 평가 하네스로 회귀 확인한다.

### A.1 계기판 (ODO)
**출력 스키마 (Zod)**
```ts
export const OdometerSchema = z.object({
  odometer_km: z.number().int().nullable(),          // 판독 불가면 null
  display_type: z.enum(['digital', 'analog', 'unknown']),
  visible_readings: z.array(z.object({                // 사진에 보인 숫자들(ODO/TRIP/DTE 등) — 디버깅용
    label: z.string(), value: z.string(),
  })),
  confidence: z.enum(['high', 'medium', 'low']),
  issue: z.enum(['none', 'blurry', 'glare', 'occluded', 'not_odometer', 'trip_only']),
  note: z.string(),
});
```
**프롬프트 요지**
```
당신은 차량 계기판 사진에서 총 누적 주행거리(ODO)만 읽는 판독기입니다.
- ODO만 읽습니다. TRIP A/B, 주행가능거리(DTE), 속도, 연비, 시계, 외기온도 숫자는 무시합니다.
- ODO 표시가 보이지 않거나 숫자 일부가 확실하지 않으면 odometer_km를 null로 두고 issue에 이유를 적습니다.
  추측으로 채우지 않습니다. 틀린 숫자보다 null이 낫습니다.
- 단위가 mile로 보이면 note에 적고 confidence를 low로 둡니다.
```
(예측값·출발누계는 프롬프트에 넣지 않는다 — 앵커링 방지)

### A.2 주차 기둥
```ts
export const ParkingSchema = z.object({
  floor: z.string().nullable(),        // 'B2', '지하2층' 등 원문 — 정규화는 코드에서
  pillar: z.string().nullable(),       // 'A-04' 등 원문
  candidates: z.array(z.string()),     // 사진에 보이는 구역/기둥 표기 후보 전부
  confidence: z.enum(['high', 'medium', 'low']),
  note: z.string(),
});
```
프롬프트에는 주차장 프로필의 **표기 예시**(예: "기둥 표기 예: A-04, C-12 / 층 표기 예: B1~B3")를 넣는다. 가장 가까이·가장 크게 보이는 기둥 표기를 `pillar`로, 나머지는 `candidates`로. 결과는 `pillarPattern`으로 재검증(BR-08).

### A.3 주유 영수증
```ts
export const ReceiptSchema = z.object({
  merchant_name: z.string().nullable(),
  transaction_datetime: z.string().nullable(),   // 'YYYY-MM-DD HH:mm' (24시간)
  total_amount_won: z.number().int().nullable(), // 최종 결제 금액
  liters: z.number().nullable(),
  unit_price_won: z.number().int().nullable(),
  fuel_type: z.enum(['GASOLINE', 'PREMIUM_GASOLINE', 'DIESEL', 'LPG', 'UNKNOWN']),
  card_last4: z.string().nullable(),
  approval_no: z.string().nullable(),
  is_cancelled: z.boolean(),                     // 취소 영수증 여부 (BR-20)
  confidence: z.enum(['high', 'medium', 'low']),
  note: z.string(),
});
```
프롬프트 요지: "결제 총액은 할인·포인트 적용 후 실제 승인 금액. 날짜·시간은 승인 일시 기준. 카드번호는 마스킹되지 않은 끝 4자리만."

---

## 부록 B. 예시 데이터 (fixture 시드 초안)
```json
{
  "vehicles": [
    { "plateNo": "12가3456", "model": "(차종)", "fuelType": "DIESEL", "homeLot": "OO주차장", "distanceFactor": 1.0 }
  ],
  "parkingLots": [
    { "name": "OO주차장", "pillarPattern": "^[A-F]-\\d{2}$", "floorPattern": "^B[1-3]$", "displayFormat": "{lot} {floor} {pillar}" }
  ],
  "reservations": [
    { "key": "R-20261215-001", "plateNo": "12가3456", "driver": "홍길동", "dept": "OO팀",
      "start": "2026-12-15 09:00", "end": "2026-12-15 13:30" }
  ],
  "previousLogs": [
    { "plateNo": "12가3456", "arrivalOdometerKm": 12340, "parking": "OO주차장 B2 A-04" }
  ],
  "exampleTrip": {
    "startOdometerKm": 12340, "route": "기지 → OO시청 → 기지 (왕복 48km)",
    "estArrivalKm": 12388, "ocrArrivalKm": 12391, "finalArrivalKm": 12391, "distanceKm": 51
  }
}
```

## 부록 C. 참고 (착수 시 최신 내용 재확인)
- 카카오 개발자 쿼터 안내: https://developers.kakao.com/docs/latest/ko/getting-started/quota
- 카카오모빌리티 개발자(길찾기·요금): https://developers.kakaomobility.com
- 네이버 클라우드 Maps Directions 5: https://guide.ncloud-docs.com/docs/maps-direction5-api
- CLOVA OCR 영수증 특화 모델: https://api.ncloud-docs.com/docs/ai-application-service-ocr-ocrdocumentocr-receipt
- Claude API 문서: https://platform.claude.com/docs

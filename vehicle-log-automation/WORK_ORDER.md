# 업무차량 운행일지 자동화 (모바일 웹 + 검토 콘솔) — Claude Code 작업지시서

> **문서 성격**: 이 프로젝트의 단일 원천(Single Source of Truth). 개발 착수 시 저장소에 `docs/WORK_ORDER.md`로 두고, Claude Code가 이 문서를 읽고 **Phase 0(하네스 구축)부터 순서대로** 작업한다.
> **버전**: v0.2 (2026-12-15) · **상태**: 그룹웨어 화면 캡처 확보 전. `TBD` 항목은 화면·현황 확인 후 갱신.
> **작성**: BPO지원그룹 (기획·설계) → **주관·인계 대상**: 기업부설연구소 (개발·테스트·운영)

| 버전 | 날짜 | 변경 내용 |
|---|---|---|
| v0.1 | 2026-12-15 | 최초 설계안 (운전자 본인 입력·확정 모델) |
| v0.2 | 2026-12-15 | **조직 맥락 반영**: 운행은 보직자, 일지 작성은 GA센터 1팀 차량 정산 담당자. "사람이 챙기는 구조 → 시스템이 챙기는 구조"로 재설계 (차량 QR 접수, 누락 자동 추적·리마인드, 담당자 검토 콘솔, 확정 주체 = 정산 담당자). 주차 층은 1탭 선택. OCR은 사내 설치형 무료 엔진 우선. 주관 부서 명칭 = 기업부설연구소. 2단계 파일럿 |

---

## 0. 이 문서를 읽는 Claude Code에게 (작업 규칙)

1. **세션 시작 시 읽는 순서**: `CLAUDE.md` → `docs/progress.md` → 이 문서의 **현재 Phase 절(§12)** → 관련 명세(§3, §5, §6).
2. **순서 준수**: §12의 Phase를 순서대로 진행한다. 각 Phase의 **완료 조건(Gate)** 을 모두 통과하기 전에는 다음 Phase로 넘어가지 않는다. Gate 결과는 `docs/progress.md`에 기록한다.
3. **🛑 STOP 표시**: 이 표시가 있는 지점에서는 작업을 멈추고 사람(기업부설연구소 담당자)에게 확인을 받는다. 특히 아래는 어떤 경우에도 임의로 하지 않는다.
   - 실제 그룹웨어 서버에 대한 **쓰기(저장)** 요청
   - 실제 사진(직원 촬영 원본)을 **사외** API로 전송
   - 실제 직원에게 **알림 발송**(메신저·메일·문자)
   - 운영 API 키·계정 정보를 코드/커밋/로그에 기록
4. **TBD 처리 규칙**: `TBD`로 표시된 값은 임의로 확정하지 않는다. **기본값으로 구현하되 설정값/어댑터로 분리**하고, `docs/decisions/`에 ADR로 남긴다.
5. **외부 연동은 반드시 어댑터 뒤로**: 예약 읽기·장소검색·경로·OCR·알림·그룹웨어·저장소·시계(Clock)는 인터페이스를 통해서만 사용한다. 테스트에서는 실제 외부 호출을 하지 않는다(Fake 또는 녹화된 응답 사용).
6. **업무 규칙은 순수 함수로**: §6의 BR-xx 규칙은 `packages/domain`에 부수효과 없는 함수로 구현하고, 규칙 ID를 테스트 이름에 포함한다(예: `BR-01 도착누계는 출발누계보다 작을 수 없다`).
7. **확정 주체는 정산 담당자**: OCR·예측으로 채운 값은 GA센터 1팀 정산 담당자가 검토 콘솔에서 확정하기 전까지 그룹웨어에 등록되지 않는다(BR-17). 이 원칙을 깨는 단축 경로를 만들지 않는다.
8. **보직자 입력 최소화**: 보직자 화면에 입력 단계·필수 항목을 추가하려면 사람 승인 후 ADR로 남긴다. 판독 결과 검토를 보직자에게 요구하지 않는다.
9. **Claude API 코드 작성 전**(§8.3의 Vision LLM 선택 시)에는 `claude-api` 스킬을 로드해 최신 SDK 사용법을 확인한다. 이 문서의 API 예시는 설계 시점(2026-12) 기준이다.

---

## 1. 배경과 목표

### 1.1 현황 (As-Is) — 당 부서 업무차량 한정

| 역할 | 하는 일 |
|---|---|
| **보직자** (운행자) | 업무 차량 예약(예약자는 본인·비서 등 **TBD**), 운행. 반납 시 **계기판 사진·주차 위치 메모를 개인적으로 챙김**, 주유 영수증 보관·전달 |
| **GA센터 1팀 차량 정산 담당자** (일지 작성자) | 그룹웨어 **차량 일지·주유대장 작성**. 도착누계·주차 위치·주유 내역을 얻기 위해 **운행 건마다 보직자에게 확인하거나 연락** |

- 차량은 그룹웨어 **예약시스템 > 차량 예약**에서 예약한다. 일지는 그룹웨어 **차량 일지** 화면에서 등록하며, 주유한 경우 같은 화면의 **주유대장**도 작성한다.
- 운행 정보가 담당자에게 전달되는 **정해진 경로가 없다**(메신저·구두·사진 전송 등 — 현행 방식과 월 건수는 **TBD**, 파일럿 전 측정).

### 1.2 문제점
| # | 문제 | 영향 |
|---|---|---|
| P1 | **담당자의 건별 확인·연락** | 담당자 업무 부담, 보직자도 응대 부담. 일지 작성이 연락 회신에 묶여 지연 |
| P2 | **사람 의존 구조** — 사진·메모를 운행자가 개인적으로 챙김 | 챙기는 사람에 따라 품질·누락 편차. 담당자 교체·부재 시 공백 |
| P3 | 도착누계 기억·메모 의존 | 오기재·누락 시 **다음 운행의 출발누계가 연쇄적으로 틀어짐** |
| P4 | 주차 위치 모호·미공유 (특히 **층** 누락) | 다음 이용자가 차를 찾는 데 시간 소요 |
| P5 | 정보 회수 후 사후 작성 | 일지 등록 지연, 주유 영수증 분실·전달 누락 |
| P6 | 증빙이 개인 휴대폰에 흩어짐 | 사후 확인 불가 |

### 1.3 목표 — "사람이 챙기는 구조 → 시스템이 챙기는 구조"
- **보직자**: 반납 시 차량 안 **QR을 스캔**해 사진 2~3장을 찍고 **층·목적지를 탭**하면 끝(목표 30초, 앱 설치 없음). 판독 결과를 검토하지 않는다.
- **시스템**: 예약과 자동 매칭, 사진 중앙 보관, 판독·검증, **미접수 자동 추적·리마인드**, **다음 예약자에게 주차 위치 공유**.
- **정산 담당자**: 연락 대신 **검토 콘솔**에서 사진과 값을 대조해 확정하고 그룹웨어에 등록(입력 도우미 → 연동 고도화). 직접 연락은 "알림 2회에도 미접수"인 예외만.
- 결과물은 **기존 그룹웨어 일지 형식과 100% 호환**(그룹웨어를 대체하지 않는다).

### 1.4 비목표 (이번 범위 아님)
- 그룹웨어 자체 수정, 차량 예약 정책 변경
- 차량 단말기(OBD/GPS 트래커) 연동
- 모바일 **예약 생성** 기능, 법인카드 사용내역 대사 → 확장 백로그(§12 Backlog)

### 1.5 설계 원칙
1. **시스템이 챙긴다** — 누락은 사람의 기억이 아니라 운행 상태와 알림이 추적한다.
2. **현장에서 한 번에** — 정보는 차 옆에서 사진으로 남기고, 나중에 다시 묻지 않는다.
3. **보직자 부담 최소** — 보직자는 촬영과 탭만. 판독·검토는 시스템과 담당자가 한다.
4. **담당자가 최종 확정** — 자동값은 제안값. 확정은 사진과 대조한 정산 담당자가 한다.
5. **어댑터 패턴·수동 경로 상시 확보** — 외부 서비스·연동 방식이 바뀌거나 실패해도 업무는 끝낼 수 있어야 한다.
6. **최소 수집·사내 처리 우선** — 사진 판독은 사내에서 처리하는 것을 기본으로, 외부 전송은 보안성 검토 후에만.

---

## 2. 용어집

| 용어 | 정의 |
|---|---|
| 보직자 (운행자) | 업무 차량을 운행하는 직원. 시스템에서 역할 `DRIVER` |
| 정산 담당자 | GA센터 1팀 차량 정산 담당자. 일지 작성·확정자. 역할 `STAFF` |
| 기업부설연구소 | 본 시스템의 주관 부서(개발·테스트·운영·연동 협의) |
| 차량 QR | 차량 내부(또는 키 태그)에 부착하는 QR. 차량 코드만 담은 URL(`/v/{vehicleCode}`) |
| 접수 | 보직자가 반납 사진·층·목적지 등을 제출하는 행위. 일지 등록(그룹웨어)과 구분 |
| 대리 접수 | 예약자가 아닌 동승자 등이 접수. 접수자와 예약자를 함께 기록 |
| 검토 콘솔 | 정산 담당자용 PC 웹 화면. 사진·판독값 대조, 확정, 보완 요청, 그룹웨어 등록 |
| 보완 요청 | 담당자가 보직자에게 재촬영 등을 요청하는 기능(알림 발송) |
| 리마인드 | 예약 종료 후 미접수 시 보직자에게 보내는 자동 알림 |
| 입력 도우미 | 그룹웨어 입력 순서대로 값을 정리해 담당자가 복사·붙여넣기(C1) 또는 자동 채우기(C2) 하도록 돕는 기능 |
| 예약정보 | 그룹웨어 일지 화면의 드롭다운. 예약 하나를 선택하면 운전자·부서·출발/도착일시·출발누계가 자동 입력됨 |
| 출발누계 (km) | 운행 시작 시점의 누적 주행거리. 그룹웨어가 **직전 일지의 도착누계**를 불러와 자동 입력 |
| 도착누계 (km) | 운행 종료 시점 계기판의 누적 주행거리(ODO) |
| 거리 (km) | 도착누계 − 출발누계 (그룹웨어 자동 계산) |
| 주차 | 반납 위치 텍스트. 형식 `{주차장명} {층} {기둥}` 예: `OO주차장 B2 A-04` |
| 기지(Home lot) | 차량별로 고정된 주차장. 출발지이자 기본 복귀지 |
| 층 칩 | 주차장 프로필에 등록된 층 목록(예: B3·B2·B1·1F) 버튼. 보직자가 1탭으로 선택 |
| 기둥 번호 | 주차장 기둥에 표기된 구역 코드. 예: `A-04`. **층이 함께 표기되지 않는 경우가 많다** |
| ODO | 계기판의 총 누적 주행거리 표시. TRIP(구간거리)·주행가능거리와 구분해야 함 |
| 예상 거리 | 목적지 기준 경로 API 거리. **입력값이 아니라 담당자 검토용 참고값** |

---

## 3. 현행 그룹웨어 명세 (As-Is) — 화면 캡처 확보 후 갱신

> 화면 캡처는 `docs/screenshots/`에 저장하고, 이 절과 `docs/spec/groupware-form.md`를 함께 갱신한다. Mock 그룹웨어(§9.4)는 이 명세를 그대로 따라야 한다.

### 3.1 차량 예약 화면
| 필드 | 입력 방식 | 형식/제약 |
|---|---|---|
| 이용 시작 날짜 | 드롭다운 | `YYYY-MM-DD` |
| 이용 시작 시간 | 드롭다운 | `HH:MM`, **08:00 ~ 20:00, 30분 단위** (25개 옵션) |
| 이용 종료 날짜 | 드롭다운 | `YYYY-MM-DD` |
| 이용 종료 시간 | 드롭다운 | `HH:MM`, **08:00 ~ 20:00, 30분 단위** |
| (기타) | TBD | 차량 선택, 사용 목적, **목적지 입력란 존재 여부** — 화면 확보 후 |

### 3.2 차량 일지 등록 화면 — 운행 정보 (작성자: 정산 담당자)
| # | 필드 | 현행 입력 | 형식/비고 | To-Be 값 출처 |
|---|---|---|---|---|
| 1 | 예약정보 | 드롭다운(최근 예약) | 옵션 라벨 형식 **TBD**, 담당자에게 타인 예약이 보이는지 **TBD** | 콘솔에서 매칭된 예약을 담당자가 선택 |
| 2 | 운전자 | 자동(예약 연동) | — | 그룹웨어 자동 |
| 3 | 부서 | 자동 | — | 그룹웨어 자동 |
| 4 | 출발일시 | 자동 | 예약 시작 일시 | 그룹웨어 자동 |
| 5 | 도착일시 | 자동 | 예약 종료 일시 | 그룹웨어 자동 |
| 6 | 출발누계(km) | 자동 | 직전 일지의 도착누계 | 그룹웨어 자동 (시스템은 조회·표시·검증, BR-15) |
| 7 | 사용목적 | 드롭다운 | 옵션 목록 **TBD** | 예약에 있으면 자동, 없으면 보직자 1탭(최근값 칩) |
| 8 | 목적지 | 텍스트 | 자유 입력 | 예약에 있으면 자동, 없으면 보직자 칩·장소 검색 |
| 9 | 경유지 | 텍스트 | 복수 입력 형식 **TBD** (기본안: `, ` 구분) | 보직자 선택(있을 때만) |
| 10 | 도착누계(km) | 텍스트(수기) | 정수 | **계기판 사진 판독 → 담당자 확정** |
| 11 | 거리 | 자동 계산 | 도착누계 − 출발누계 | 그룹웨어 자동 (시스템도 동일 계산해 검증) |
| 12 | 주차 | 텍스트 | 예: `OO주차장 B2 A-04` | **차량별 고정 주차장명 + 층(보직자 1탭) + 기둥(사진 판독)** |

### 3.3 주유대장 섹션 (주유 시에만)
| 필드 | 현행 입력 | 형식 | To-Be 값 출처 |
|---|---|---|---|
| 주유일시 — 날짜 | 드롭다운 | `YYYY-MM-DD` | 영수증 판독 거래일시 → 분해 |
| 주유일시 — 시 | 드롭다운 | `00` ~ `23` | 〃 |
| 주유일시 — 분 | 드롭다운 | `00` ~ `59` | 〃 |
| 주유금액 | 텍스트 | 숫자 (콤마 허용 여부 **TBD**) | 영수증 판독 결제 총액 |
| 지불방법 | 기본값 `법인카드` | 다른 옵션 **TBD** | 기본값 유지 (카드번호 끝 4자리로 검증) |

### 3.4 첨부·저장
- `사진추가+` 버튼으로 사진 첨부 (개수·용량·형식 제한 **TBD**)
- `저장` 버튼으로 등록 완료
- **To-Be**: 접수된 계기판·주차·영수증 사진을 그룹웨어 첨부에도 올린다(C1: 담당자가 일괄 다운로드 후 첨부, C2/B/A: 자동 첨부).

### 3.5 화면·현황 확보 시 반드시 확인할 항목 (체크리스트)
- [ ] **정산 담당자가 타인(보직자) 예약의 일지를 작성하는 화면 흐름** — 예약정보 드롭다운에 담당자 기준으로 어떤 예약이 보이는가
- [ ] 예약정보 드롭다운의 옵션 라벨 형식, 노출 범위(최근 몇 건?)
- [ ] 예약 화면에 사용목적·목적지 입력란이 있는가(있으면 보직자 입력 생략)
- [ ] 사용목적 옵션 전체 목록, 지불방법 옵션 목록
- [ ] 필수 입력 항목과 검증 메시지
- [ ] 경유지 복수 입력 방식, 주유금액 입력 형식(콤마, '원')
- [ ] 사진 첨부 제한(개수, MB, 확장자)
- [ ] 저장 후 수정/삭제 가능 여부, 일지 등록 기한
- [ ] 그룹웨어 로그인 방식(SSO 여부), 예약 목록 내보내기(엑셀 등) 기능 여부
- [ ] 직전 일지 미등록 시 출발누계가 어떻게 표시되는지

---

## 4. To-Be 업무 시나리오

### 4.1 기본 흐름 (Happy path)
```
[예약]  보직자(또는 대리인)가 그룹웨어에서 차량 예약
        → 시스템: 예약 동기화(ReservationSource, 읽기 전용)
[운행]  보직자: 입력 없음
[반납]  보직자: 차량 안 QR 스캔 → 해당 차량·예약 자동 표시("12가3456 · 09:00–13:30 · 홍길동 실장")
          ① 계기판 촬영(필수)  ② 주차 기둥 촬영(필수) + 층 칩 1탭(필수)  ③ 주유 시 영수증 촬영
          ④ 사용목적·목적지: 예약에 있으면 자동, 없으면 최근값 칩 1탭 또는 검색
          → [접수] → "접수되었습니다. 담당자가 확인 후 일지를 등록합니다"
        시스템: 판독(OCR)·검증 → 검토 대기, 다음 예약자에게 주차 위치 공유
[누락]  예약 종료 +30분까지 미접수 → 보직자 1차 알림(접수 링크)
        익영업일 09:00 미접수 → 2차 알림 → 담당자 콘솔 '미접수' 목록 표시
[검토]  정산 담당자: 콘솔에서 사진 ↔ 판독값·경고 대조 → 수정·확정 또는 [보완 요청]
[등록]  입력 도우미(C1 복사 / C2 자동 채우기) 또는 연동(A/B)으로 그룹웨어 등록 → 등록 완료
```

### 4.2 주유 흐름
운행 중 주유 → 그 자리에서 QR(또는 접수 링크)로 [영수증만 등록] 하거나, 반납 접수 때 함께 촬영. 영수증 실물 제출 의무 여부는 **TBD**(정산 증빙 규정 확인).

### 4.3 예외 흐름
| 상황 | 처리 |
|---|---|
| 계기판 판독 실패·불확실 | 값을 비워 두고 콘솔에서 사진 강조 → 담당자가 사진 보고 입력. 사진이 흐리면 [보완 요청] |
| 기둥 번호 판독 실패 | 담당자가 사진 보고 입력(최근 기둥 목록 제공) |
| 층 표기가 사진에 보임 | 층 칩을 미리 선택해 두고 보직자가 확인(BR-08) |
| 지하주차장 통신 불가 | 사진·선택값을 기기에 임시 보관(IndexedDB), 통신 복구 시 자동 업로드 |
| 알림 2회 후에도 미접수 | 담당자 '미접수' 목록 → 예외에 한해 직접 연락, 또는 담당자 직접 처리(사유 기록) |
| 예약자가 아닌 사람이 QR 스캔 | 대리 접수로 진행, 접수자·예약자 모두 기록 |
| QR 스캔 시점에 매칭되는 예약 없음 | 최근 예약 후보 선택 또는 '예약 없음' 접수 → 담당자 확인 대상 |
| 같은 차량 직전 운행 미확정 | 확정 순서 경고(BR-15) — 직전 운행부터 처리 유도 |
| 그룹웨어 자동 등록 실패 | 재시도 → 최종 실패 시 입력 도우미로 등록 후 [등록 완료] 표시 |
| 예약 취소·미운행 | 보직자 [미운행] 1탭 또는 담당자 처리 → 리마인드 중단 |

---

## 5. 기능 요구사항 (FR)

| ID | 기능 | 수용 기준 (요약) |
|---|---|---|
| FR-01 | 인증 | 보직자: QR 진입 후 **최초 1회** 인증(사내 SSO 또는 사내메일 OTP — **TBD**), 이후 기기 기억(장기 세션). 담당자: 사내 인증 + `STAFF` 역할. `AuthProvider` 어댑터, Phase 0~4는 `FakeAuth` |
| FR-02 | 예약 동기화 | `ReservationSource` 어댑터(`gw-read` \| `csv` \| `fake`). 차량·예약자·시작/종료·(있으면) 사용목적·목적지. 10분 주기 + 콘솔 수동 새로고침 |
| FR-03 | 차량 QR 진입 | `/v/{vehicleCode}` → 현재 시각 기준 진행 중/직전 종료 예약 자동 매칭. 후보 복수면 선택, 없으면 '예약 없음' 접수. 차량 현재 주차 위치 표시 |
| FR-04 | 반납 촬영 | 계기판(필수)·주차 기둥(필수)·영수증(주유 시). 카메라 직접 촬영(`capture="environment"`) 및 앨범 선택, 촬영 가이드, 클라이언트 축소, 오프라인 큐 |
| FR-05 | 층 선택 | 주차장 프로필의 층 목록 칩. **필수 1탭**. 직전 사용 층은 강조만(자동 선택 안 함). 판독으로 층이 보이면 미리 선택 |
| FR-06 | 사용목적·목적지 | 예약에 있으면 자동 표시(수정 가능). 없으면 최근값 칩 + 장소 검색. 경유지는 선택(최대 5개) |
| FR-07 | 접수 완료 | 접수 번호, "담당자가 확인 후 등록" 안내, 위치 공유 결과. 판독값 표시는 선택(검토 요구 없음) |
| FR-08 | 사진 판독 | 비동기, 3종(계기판·기둥·영수증). 구조화 결과 + 신뢰도 + 엔진/버전 기록. `TextDetector` + 종류별 Reader(§7.4) |
| FR-09 | 누락 추적·리마인드 | 스케줄러가 BR-21 정책으로 알림 예약·발송·중단. `Notifier` 어댑터(채널 **TBD**). 콘솔 미접수 현황판 |
| FR-10 | 주차 위치 공유 | 접수 시 같은 차량 다음 예약자에게 위치 텍스트 + 기둥 사진 링크 알림(BR-22). QR 페이지에 '현재 차량 위치' 표시 |
| FR-11 | 담당자 검토 콘솔 | 목록(상태 필터: 미접수·판독 중·검토 대기·보완 요청·확정·등록 완료, 차량·기간 필터), 상세(사진 확대·회전, 값·출처 배지·경고, 출발누계·예상 거리 참고값), 수정·확정, 보완 요청(사유 → 알림), 확정 취소(등록 전) |
| FR-12 | 그룹웨어 등록 | `GroupwareGateway`. C1: 그룹웨어 입력 순서대로 정리된 값 + 필드별 복사 + 사진 일괄 다운로드 → 담당자 [등록 완료]. C2/B/A는 §9. 멱등(BR-14) |
| FR-13 | 예상 거리 | 목적지 확정 시 서버에서 경로 거리 계산 → 콘솔 참고값·편차 경고(BR-04). 실패해도 흐름에 영향 없음 |
| FR-14 | 관리 | 차량(QR 발급·인쇄용 PDF), 주차장 프로필(층 목록·기둥 규칙), 사용목적 옵션 동기화, 리마인드 정책, 사용자 역할 |
| FR-15 | 리포트 | 월간 지표: 접수율·접수 소요시간, 리마인드 발송 수, 등록 리드타임, 담당자 처리 시간, 판독값 수정률(§12 KPI) |

**비기능 요구사항 (NFR)**
- 보직자: QR 스캔 → 접수 완료 **30초 이내**(사진 3장 기준), 폭 360px, 한 손 조작, 터치 영역 ≥ 44px, 한국어 UI
- 담당자: 1건 확정~등록 **1분 이내**(C1 기준), 데스크톱 1366px 이상
- 이미지: 클라이언트에서 긴 변 2048px·JPEG 품질 0.85로 축소 후 업로드, 서버에서 판독용 재가공(§8.3)
- 외부 서비스 장애 시에도 수동 경로로 업무 완료 가능
- 알림: 야간(`QUIET_HOURS`, 기본 21:00~08:00) 발송 금지, 같은 운행 최대 2회
- 로그에 개인정보·API 키·이미지 원본 미기록(마스킹)

---

## 6. 업무 규칙 (BR) — 모두 단위 테스트 대상

| ID | 규칙 | 위반 시 |
|---|---|---|
| BR-01 | 도착누계 ≥ 출발누계 | **확정 불가**(오류) |
| BR-02 | 거리 = 도착누계 − 출발누계 (정수 km) | — |
| BR-03 | 거리 ≤ 예약시간(h) × `MAX_KM_PER_HOUR`(기본 100) 그리고 ≤ `MAX_KM_PER_TRIP`(기본 1,000) | 경고 + 담당자 사유 입력 |
| BR-04 | 예상 거리가 있을 때: \|판독 거리 − 예상 거리\| > max(`DEV_ABS_KM`=20, 예상 거리 × `DEV_RATIO`=0.3) | 경고(담당자 재확인 체크) |
| BR-05 | 판독 결과가 null 또는 신뢰도 `low` | 자동으로 채우지 않음 — 담당자가 사진 보고 입력 |
| BR-06 | 예상 도착누계 = 출발누계 + round(경로거리km × 보정계수) (보정계수 기본 1.0, 차량별 설정) | — |
| BR-07 | 경로 = 기지 → 경유지(입력 순서, 최대 5개) → 목적지 → 기지(왕복일 때) | 경유지 입력 제한 |
| BR-08 | 주차 = `{주차장명} {층} {기둥}`. 층은 주차장 프로필 층 목록 중 하나(**필수**), 기둥은 `pillarPattern` 정규식 통과 | 기둥 불일치 시 담당자 확인 표시 |
| BR-09 | 주유일시 → 날짜 `YYYY-MM-DD`, 시 `00`~`23`, 분 `00`~`59` (0 채움) | — |
| BR-10 | 주유일시가 [예약 시작 − 1h, 예약 종료 + 2h] 밖 | 경고 |
| BR-11 | 주유금액: 정수(원), 0 < 금액 ≤ `MAX_FUEL_WON`(기본 300,000) | 범위 밖 오류/경고 |
| BR-12 | 영수증 유종 ≠ 차량 유종 | 경고(오주유 의심 또는 판독 오류) |
| BR-13 | 지불방법 기본 `법인카드`; 카드 끝 4자리가 등록 법인카드 목록에 없음(목록 있을 때만) | 경고 |
| BR-14 | 예약당 일지 1건 (멱등키 = 예약 키). 같은 영수증 승인번호 재사용 금지 | 차단 |
| BR-15 | **같은 차량은 운행 순서대로 확정**: 직전 운행이 미확정·미등록이면 다음 운행 확정 시 경고(출발누계 미확정) | 경고 + 직전 운행 바로가기 |
| BR-16 | 사진 EXIF 촬영시각이 있고, 예약 시간대 ±12h 밖 | 경고(지난 사진 재사용 의심) |
| BR-17 | **담당자 확정 전 그룹웨어 등록 금지**. 판독 원값·예상값·확정값·확정자를 모두 감사로그 | 차단 |
| BR-18 | **접수 요건**: 계기판 사진 + 기둥 사진 + 층 선택. 예외: '사진 없음' 사유 선택 시 접수 허용(담당자 확인 대상) | 접수 불가 |
| BR-19 | 사용목적은 그룹웨어 옵션 목록 중 하나 | 선택 강제 |
| BR-20 | 영수증이 취소 영수증이면 주유 등록 불가 | 오류 |
| BR-21 | **리마인드**: 예약 종료 + `REMIND_1_MIN`(30분) 1차, 익영업일 `REMIND_2_AT`(09:00) 2차, 이후 담당자 미접수 목록. `QUIET_HOURS` 중에는 다음 허용 시각으로 연기. 접수·미운행 처리 즉시 남은 알림 취소 | — |
| BR-22 | **위치 공유 범위**: 같은 차량의 다음 예약자에게만, 위치 텍스트·기둥 사진만(다른 사진·주유 정보 제외). 다음 예약 시작 전 `SHARE_BEFORE_MIN`(60분) 이내면 즉시, 아니면 그 시각에 발송 | — |

> 수치형 기준값(`MAX_KM_PER_HOUR`, `REMIND_1_MIN` 등)은 모두 설정 파일(`config/rules.ts`)로 분리하고, 파일럿 결과로 조정한다.

---

## 7. 시스템 아키텍처

### 7.1 구성도
```mermaid
flowchart LR
  subgraph Phone[보직자 휴대폰]
    PWA[모바일 웹 PWA<br/>QR 진입·촬영·층/목적지 탭<br/>오프라인 임시보관]
  end
  subgraph PC[정산 담당자 PC]
    CON[검토 콘솔<br/>대조·확정·보완 요청]
    EXT[입력 도우미 확장 C2<br/>선택·후순위]
  end
  subgraph Server[앱 서버 - 사내]
    API[API 계층<br/>인증·접수·검토·등록]
    DOM[도메인<br/>상태머신·업무규칙 BR]
    SCH[스케줄러<br/>예약 동기화·리마인드·위치 공유]
    OCRW[판독 워커]
    OCRE[사내 OCR 엔진<br/>PaddleOCR 컨테이너]
    Q[등록 큐<br/>멱등·재시도]
    DB[(DB)]
    ST[(사진 저장소)]
  end
  subgraph Ext[외부 서비스 - 어댑터]
    PLACE[장소검색<br/>Kakao Local]
    ROUTE[자동차 경로<br/>Kakao Mobility / Naver]
    CLOUDOCR[클라우드 OCR<br/>보완·승인 시만]
  end
  MSG[알림 채널<br/>사내 메신저·메일 TBD]
  GW[사내 그룹웨어<br/>차량 예약·일지·주유대장]

  PWA --> API --> DOM
  CON --> API
  API --> DB & ST
  API --> OCRW --> OCRE
  OCRW -.-> CLOUDOCR
  SCH --> MSG
  SCH --> GWR[ReservationSource] --> GW
  DOM --> Q --> GWG[GroupwareGateway] --> GW
  EXT --> GW
  API --> PLACE & ROUTE
```

### 7.2 기술 스택 (기본값 — 기업부설연구소 표준이 있으면 그것을 따르고 ADR로 기록)
| 영역 | 기본 선택 | 이유 |
|---|---|---|
| 언어/런타임 | TypeScript (strict), Node.js 22 LTS | 프론트·백·RPA를 한 언어로 |
| 패키지 관리 | pnpm workspaces | 모노레포(웹·mock 그룹웨어·도메인·어댑터) |
| 웹 | Next.js (App Router) + React + Tailwind CSS. `/m/*` 보직자(PWA), `/console/*` 담당자 | 한 앱에서 두 화면·API 제공 |
| 스키마 검증 | Zod | 클라이언트·서버·판독 결과 스키마 공유 |
| DB | Prisma + SQLite(개발/프로토타입) → PostgreSQL(운영) | 이관 용이 |
| 작업 스케줄러 | DB 기반 잡 테이블 + 1분 주기 워커(예: pg-boss 또는 자체 구현) | 리마인드·동기화·위치 공유, 재시작에도 유실 없음 |
| 사진 저장 | `StorageAdapter`: 로컬 디스크(개발) → 사내 S3 호환 저장소(운영) | |
| 이미지 처리 | sharp (서버) | 회전 보정·리사이즈·메타데이터 제거 |
| OCR 엔진(기본) | `services/ocr-engine`: Python 3.11 + PaddleOCR(PP-OCRv5 한국어) + FastAPI, 컨테이너 | 무료·사내 처리. TS에서는 HTTP 어댑터로 호출 |
| 테스트 | Vitest(단위·통합), Playwright(E2E: 모바일·데스크톱), MSW(HTTP 모킹) | |
| Mock 그룹웨어 | Hono(경량 서버) + 서버 렌더링 HTML | 실제 폼 구조 모사(RPA·확장 테스트 겸용) |
| 입력 도우미 확장(C2, 선택) | Chrome/Edge 확장(Manifest V3) | 담당자 브라우저에서 담당자 세션으로 채우기 |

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
│  │  ├─ notifications.md         # 알림 문구·정책 (BR-21, BR-22)
│  │  └─ adapters.md              # §7.4, §8, §9 상세
│  ├─ decisions/                  # ADR-0001-tech-stack.md ...
│  └─ screenshots/                # 그룹웨어 화면 캡처
├─ apps/
│  ├─ web/                        # 보직자 모바일(/m) + 담당자 콘솔(/console) + API (Next.js)
│  ├─ mock-groupware/             # 그룹웨어 모사 서버 (하네스)
│  └─ gw-assist-extension/        # (Phase 7, 선택) 입력 도우미 확장 C2
├─ services/
│  └─ ocr-engine/                 # PaddleOCR + FastAPI (Dockerfile 포함)
├─ packages/
│  ├─ domain/                     # 엔티티·상태머신·BR 규칙·포매터·리마인드 정책 (순수 TS)
│  ├─ adapters/                   # 인터페이스 + Fake + 실구현
│  └─ test-fixtures/              # 시드 데이터·녹화 응답·합성 이미지
├─ evals/
│  ├─ ocr/{odometer,parking,receipt}/
│  │  ├─ synthetic/               # 커밋 가능 (합성 이미지)
│  │  └─ private/                 # 실사진 — git 제외, 접근 통제
│  └─ run-eval.ts
├─ e2e/                           # Playwright 시나리오 (mobile/, console/)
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
export type UserRef = { id: string; gwUserId?: string };

// 예약 읽기 (읽기 전용)
export interface ReservationSource {
  readonly name: string; // 'gw-read' | 'csv' | 'fake'
  list(range: { from: Date; to: Date }): Promise<SyncedReservation[]>;
}
export type SyncedReservation = {
  key: string; plateNo: string; holder: { gwUserId: string; name: string; dept: string };
  start: Date; end: Date; purpose?: string; destination?: string;
};

// 장소 검색 / 자동차 경로 거리
export interface PlaceSearchProvider { search(query: string, opts?: { near?: LatLng; size?: number }): Promise<Place[]> }
export type Place = { providerId: string; name: string; address: string; lat: number; lng: number };
export interface RouteProvider {
  readonly name: string; // 'kakao-mobility' | 'naver-directions' | 'fake'
  drivingDistance(input: { origin: LatLng; destination: LatLng; waypoints: LatLng[] }):
    Promise<{ distanceMeters: number; durationSeconds: number }>;
}

// OCR — 범용 텍스트 검출(엔진 교체 지점) + 종류별 판독기(후처리 규칙)
export interface TextDetector {
  readonly name: string;    // 'paddleocr' | 'azure-read' | 'google-vision' | 'fake' ...
  readonly version: string;
  detect(img: ImageInput): Promise<TextBlock[]>;
}
export type TextBlock = { text: string; confidence: number; box: [number, number][] };
export interface OdometerReader { read(img: ImageInput, ctx: { startOdometerKm?: number }): Promise<OdometerResult> }
export interface ParkingSignReader { read(img: ImageInput, lot: ParkingLotProfile): Promise<ParkingResult> }
export interface ReceiptReader { read(img: ImageInput): Promise<ReceiptResult> }
// 구현: RuleBased*Reader(TextDetector + 부록 A.1 규칙) — 기본, VisionLlm*Reader(부록 A.2) — 선택

// 알림
export interface Notifier {
  readonly channel: string; // 'messenger' | 'email' | 'sms' | 'fake'
  send(to: UserRef, msg: { kind: 'REMIND_1' | 'REMIND_2' | 'NEEDS_INFO' | 'PARKING_SHARE' | 'STAFF_DIGEST';
    title: string; body: string; link: string }): Promise<{ messageId: string }>;
}

// 그룹웨어 (작성 주체 = 정산 담당자)
export interface GroupwareGateway {
  readonly mode: 'mock' | 'assist' | 'rpa' | 'api';
  getTripLogDefaults(actor: UserRef, reservationKey: string): Promise<GwTripLogDefaults>; // 운전자·부서·일시·출발누계
  listPurposeOptions(): Promise<string[]>;
  submitTripLog(actor: UserRef, payload: GwTripLogPayload): Promise<GwSubmitResult>; // assist 모드는 'MANUAL_REQUIRED' 반환
  findSubmittedLog(reservationKey: string): Promise<GwSubmittedLog | null>; // 중복 등록 방지
}

export type GwTripLogPayload = {
  idempotencyKey: string;          // = reservationKey (BR-14)
  reservationKey: string;          // 예약정보 드롭다운 선택값
  purpose: string;                 // 사용목적
  destination: string;             // 목적지
  waypoints: string;               // 경유지 (구분자 TBD, 기본 ', ')
  arrivalOdometerKm: number;       // 도착누계 (담당자 확정값)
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
그 외 `StorageAdapter`, `Clock`(테스트 시간 고정·이동), `AuthProvider`도 같은 방식으로 정의한다. **모든 인터페이스는 Phase 0에서 Fake 구현을 먼저 만든다.** `FakeNotifier`는 발송 내역을 메모리 outbox에 쌓아 테스트에서 검증한다.

### 7.5 데이터 모델 (요지)
| 엔티티 | 주요 필드 |
|---|---|
| User | id, employeeNo, name, dept, title(직위), gwUserId, role(DRIVER/STAFF/ADMIN), notifyChannel, notifyAddress(마스킹 저장) |
| Vehicle | id, plateNo, model, fuelType(GASOLINE/DIESEL/LPG/HYBRID/EV), homeLotId, qrCode(추측 불가 난수), distanceFactor(기본 1.0), lastParkingText, active |
| ParkingLot | id, name(예: `OO주차장`), lat, lng, floors(string[], 예 `["B3","B2","B1","1F"]`), floorAliases(예 `{"지하2층":"B2"}`), pillarPattern(정규식, 예 `^[A-F]-\d{2}$`), displayFormat |
| Reservation | id, key, vehicleId, holderUserId, start, end, purpose?, destination?, syncedAt, source |
| Trip | id, reservationId, status, intakeBy(접수자), isProxy, intakeAt, purpose, destination(name, lat, lng), waypoints(json), roundTrip, startOdometerKm, estDistanceKm, ocrArrivalKm, finalArrivalKm, floor, floorSource(USER/OCR), pillar, parkingText, confirmedBy, confirmedAt, registeredAt, noPhotoReason? |
| FuelRecord | id, tripId, fueledAt, amountWon, liters, unitPriceWon, fuelType, stationName, cardLast4, approvalNo, payment, source(OCR/STAFF) |
| Photo | id, tripId, kind, storageKey, sha256, exifTakenAt, width, height, uploadedAt, deleteAfter |
| OcrRun | id, photoId, engine, engineVersion, rulesVersion(or promptVersion), parsedJson, confidence, latencyMs, estCost |
| RouteEstimate | id, tripId, provider, distanceMeters, durationSeconds, createdAt (외부 응답 원문 저장 금지 — §8.1) |
| Reminder | id, tripId, kind(REMIND_1/REMIND_2/NEEDS_INFO/PARKING_SHARE), toUserId, scheduledAt, sentAt, cancelledAt, channel, messageId |
| Submission | id, tripId, mode(assist/rpa/api), status, attempt, lastError, idempotencyKey, payloadJson, createdAt |
| AuditLog | id, actorId, tripId, action, before(json), after(json), at |

### 7.6 운행(Trip) 상태 머신
```mermaid
stateDiagram-v2
  [*] --> RESERVED: 예약 동기화
  RESERVED --> AWAITING_INPUT: 예약 종료 시각 도래
  RESERVED --> READING: 조기 반납 접수
  AWAITING_INPUT --> READING: 보직자 접수(사진·층)
  READING --> REVIEW: 판독 완료(실패 포함)
  REVIEW --> NEEDS_INFO: 담당자 보완 요청
  NEEDS_INFO --> READING: 보직자 재촬영 접수
  AWAITING_INPUT --> REVIEW: 담당자 직접 처리(사유 기록)
  REVIEW --> CONFIRMED: 담당자 확정
  CONFIRMED --> REVIEW: 확정 취소(등록 전)
  CONFIRMED --> REGISTERED: 자동 등록 성공 또는 담당자 '등록 완료'
  CONFIRMED --> FAILED: 자동 등록 실패
  FAILED --> CONFIRMED: 재시도
  FAILED --> REGISTERED: 입력 도우미로 등록 후 '등록 완료'
  RESERVED --> CANCELLED: 미운행
  AWAITING_INPUT --> CANCELLED: 미운행(보직자·담당자)
```
- 허용되지 않은 전이는 예외로 막고, **금지 전이 테스트**를 작성한다.
- 리마인드는 상태가 아니라 `Reminder` 레코드로 관리한다. `AWAITING_INPUT`을 벗어나면 남은 리마인드를 취소한다(BR-21).
- 주유 기록(FuelRecord)은 `RESERVED`~`REVIEW`에서 추가(보직자), `REVIEW`에서 수정(담당자) 가능.

### 7.7 앱 내부 API (예시)
| Method | Path | 사용자 | 설명 |
|---|---|---|---|
| GET | `/api/v/:qrCode` | 보직자 | 차량·매칭 예약 후보·현재 주차 위치 |
| POST | `/api/trips/:id/photos` | 보직자 | 사진 업로드(kind) → 판독 비동기 실행 |
| POST | `/api/trips/:id/intake` | 보직자 | 층·사용목적·목적지·경유지 + 접수 확정 |
| POST | `/api/trips/:id/no-trip` | 보직자 | 미운행 처리 |
| POST | `/api/trips/:id/fuel` | 보직자 | 영수증만 등록 |
| GET | `/api/console/trips?status=&vehicle=&from=&to=` | 담당자 | 목록·현황판 |
| GET | `/api/console/trips/:id` | 담당자 | 상세(값·출처·경고·사진·직전 운행) |
| PATCH | `/api/console/trips/:id` | 담당자 | 값 수정 |
| POST | `/api/console/trips/:id/confirm` | 담당자 | 확정 → 등록 큐 |
| POST | `/api/console/trips/:id/needs-info` | 담당자 | 보완 요청(사유) → 알림 |
| GET | `/api/console/trips/:id/assist-sheet` | 담당자 | 입력 도우미 데이터(그룹웨어 입력 순서) + 사진 ZIP |
| POST | `/api/console/trips/:id/registered` | 담당자 | 등록 완료 표시(C1) |
| GET | `/api/places?q=` | 보직자 | 장소 검색 프록시(키 은닉) |

---

## 8. 외부 서비스

> 무료 이용량·정책은 **2026-12 조사 기준**이며 변경될 수 있다. 착수 시 공식 페이지에서 다시 확인하고 `docs/decisions/`에 기록한다.

### 8.1 장소 검색 — Kakao Local (키워드 장소 검색)
- 보직자가 목적지를 직접 검색할 때만 사용. 서버에서만 호출(REST 키 은닉), 클라이언트는 `/api/places` 프록시 사용.
- **주의**: 카카오 로컬 API는 응답 데이터의 별도 저장을 제한하는 정책이 안내되어 있다. 운행 기록에 필요한 최소 정보(선택한 장소명, 좌표)만 보관하고, 약관을 검토해 ADR로 남긴다.
- 대안: 네이버 검색(지역) API.

### 8.2 자동차 경로 거리 — 검토 참고값 (Kakao Mobility 기본 / Naver Directions 5 대체)
| 서비스 | 용도 | 무료 이용량(조사 시점) | 비고 |
|---|---|---|---|
| 카카오모빌리티 자동차 길찾기 | **기본** | 일 10,000건 | 경유지 지원. **사용 권한 신청이 필요할 수 있음** |
| 네이버 클라우드 Maps Directions 5 | **대체(fallback)** | 월 60,000건 (대표 계정 1개 기준) | 경유지 최대 5개 |
| ODsay | **사용하지 않음** | — | 대중교통 경로 API로 자동차 주행거리 산출에 부적합 |

- 역할: **입력값이 아니라 담당자 검토용 참고값**(BR-04 편차 경고). 경로 계산 실패는 접수·확정을 막지 않는다.
- 사용량 예상: 차량 10대 × 일 2회 × 22일 × 1호출 ≈ 월 440건 → 무료 범위 내 (가정).
- 구현: `KakaoMobilityRoute`, `NaverDirectionsRoute` + `FallbackRoute`(1차 실패·쿼터 초과 시 2차). 좌표 순서·인증 헤더·경유지 구분자 등 세부 요청 형식은 **각 공식 문서로 확인 후** 구현하고 녹화 fixture로 계약 테스트한다.

### 8.3 OCR 엔진 — 사내 설치형 무료 엔진 우선, 평가 하네스로 보완 여부 결정

**왜 무료 엔진으로 충분할 수 있는가**: 모든 값은 정산 담당자가 사진과 대조해 확정한다. OCR은 "정답 생성기"가 아니라 **입력 보조**이므로, 맞으면 시간을 줄이고 틀리거나 비어 있으면 담당자가 사진을 보고 입력한다. 가장 중요한 지표는 정답률보다 **확신 오답률**(틀렸는데 확신하는 비율)이다.

**후보 비교 (2026-12 조사 기준)**
| 구분 | 후보 | 무료 범위 | 장점 | 유의사항 | 판단 |
|---|---|---|---|---|---|
| 사내 설치(오픈소스) | **PaddleOCR** (PP-OCRv5 한국어 인식 모델), Tesseract(kor) | 무료 (PaddleOCR 모델 Apache-2.0) | **사진 외부 전송 없음**, 사용량 제한 없음 | 서버(컨테이너) 운영 필요. 계기판 세그먼트 숫자·반사 사진 정확도는 실측 필요 | **기본** |
| 클라우드 무료 이용량 | Azure AI Vision Read | F0 월 5,000건(분당 20건) | 한국어 인식, 부서 사용량에 충분 | 사진 외부 전송 → 보안성 검토. 결제 수단 등록 필요할 수 있음 | 보완 후보 |
| 클라우드 무료 이용량 | Google Cloud Vision (TEXT_DETECTION) | 월 1,000 units | 한국어 인식, 구축 간단 | 외부 전송. 초과 시 1,000 units당 $1.50 | 보완 후보 |
| 클라우드 무료 이용량 | Azure Document Intelligence (영수증 모델) | 월 500페이지 | 영수증 항목 구조화 추출 | 영수증 모델의 **한국어 지원 미확인** — 실측 필요 | 참고 |
| 국내 상용 | 네이버 CLOVA OCR (General / 영수증 특화) | 종량제(무료 플랜·단가는 콘솔 확인) | 국내 서비스, 영수증 key-value 추출 | 유료 가능성, 외부 전송, 일부 플랜은 기본 유지 비용 | 영수증 정확도 부족 시 |
| 생성형 AI 판독 | Vision LLM (Claude 등) | 무료 없음 (장당 약 $0.02 추정) | ODO/TRIP 구분 같은 맥락 판단, 3종을 한 방식으로 | 유료, 외부 전송 | 정확도 부족 항목만 |
| 사용 부적합 | Gemini API **무료 등급**, OCR.space 무료 | 무료 | — | Gemini 무료 등급은 입력이 제품 개선에 쓰일 수 있음(약관). OCR.space는 제3자 서비스·해외 서버 가능성 | **제외** |

**결정 절차 (Phase 5)**
1. 사내 엔진(PaddleOCR) + 부록 A.1 후처리 규칙으로 실사진 평가(§11.6).
2. 기준 미달 항목만 보완 엔진 후보를 같은 평가 세트로 비교(🛑 외부 전송은 보안성 검토 승인 후). 종류별로 다른 엔진을 써도 된다(예: 기둥·영수증은 사내, 계기판만 보완).
3. 결과를 ADR로 기록(엔진, 버전, 규칙/프롬프트 버전, 임계값, 비용).

**공통 구현 지침**
- **전처리(서버, sharp)**: EXIF 기준 회전 보정 → 리사이즈(엔진 권장 크기) → **외부 엔진으로 보낼 때는 EXIF·GPS 등 메타데이터 제거**(촬영시각은 먼저 추출해 보관).
- **앵커링 금지**: 판독 단계에서 예상값으로 값을 고르거나 프롬프트에 넣지 않는다. 후보 거르기는 범위 조건(출발누계 ≤ x ≤ 출발누계 + `MAX_KM_PER_TRIP`)까지만 허용하고, 예상값 비교는 BR-04에서만 한다.
- 엔진·버전·규칙(또는 프롬프트) 버전을 `OcrRun`에 기록한다.
- 사용량 추정: 부서 차량 3~10대 × 일 2회 × 22일 × 사진 2~3장 ≈ **월 300~1,320장**. 사내 엔진은 추가 비용 없음(서버 자원), Azure Read 무료 범위(월 5,000건) 이내. Vision LLM 채택 시 최대 월 약 $26(장당 약 $0.02, 입력 2천·출력 0.5천 토큰 가정).

**Vision LLM 사용 시 (선택 항목)**
- 모델: `claude-opus-5-5` (설계 시점 기본값). 모델 변경은 평가 결과를 근거로 기업부설연구소가 결정하고 ADR로 남긴다.
- 구조화 출력: `client.messages.parse({ ..., output_config: { format: zodOutputFormat(Schema) } })` 형태로 부록 A.2 스키마를 강제. `parsed_output`이 null이면 실패 처리. `stop_reason`을 먼저 확인한다.

### 8.4 알림 채널
| 후보 | 장점 | 유의사항 |
|---|---|---|
| **사내 메신저 봇/웹훅** (기본 희망) | 보직자가 가장 빨리 확인, 링크 한 번으로 접수 | API 제공 여부·승인 **TBD**(기업부설연구소) |
| 사내 메일(SMTP) | 대부분 즉시 가능 | 확인 지연 가능 |
| 문자(SMS) | 확인율 높음 | 유료, 휴대폰 번호 보관 필요 |
- `Notifier` 어댑터로 분리, 사용자별 채널 지정 가능. 🛑 실제 발송은 승인 후, 개발·테스트는 `FakeNotifier`(outbox)만.
- 메시지에는 최소 정보만: 차량번호·예약 시간·접수 링크(로그인 필요). 주유 금액 등은 넣지 않는다.

### 8.5 키·쿼터 관리
- 모든 키는 서버 환경변수(`.env`, 운영은 비밀 저장소). `.env.example`에는 키 이름만.
- 외부 호출은 모두 타임아웃(장소 3s, 경로 5s, OCR 30s)과 재시도 정책을 가진다.
- 호출 수·실패율·지연·추정 비용을 관리 화면에 노출(FR-14).

---

## 9. 그룹웨어 연동 (GroupwareGateway · ReservationSource)

### 9.1 전제
- 일지 **작성 주체는 GA센터 1팀 정산 담당자**다. 등록은 담당자 계정(또는 승인된 계정) 기준으로 한다.
- 담당자가 확정한 값만 등록한다(BR-17). 보직자 계정 권한을 위임받지 않는다.

### 9.2 등록 방식 — **결정 필요 (기업부설연구소 협의)**
| 방식 | 내용 | 장점 | 단점/전제 |
|---|---|---|---|
| **C1. 복사 도우미** | 콘솔이 그룹웨어 입력 순서대로 값을 정리, 필드별 복사 버튼 + 사진 일괄 다운로드. 담당자가 그룹웨어에 붙여넣고 저장 후 [등록 완료] | 즉시 적용, 보안 부담 없음 | 담당자가 그룹웨어 화면을 직접 조작 |
| **C2. 자동 채우기 (브라우저 확장)** | 담당자 PC의 확장이 열린 일지 화면에 값을 채움(사진 첨부 포함 가능 여부 검증). **저장은 담당자가 클릭** | 권한 위임 없음, 사람이 저장, 그룹웨어 수정 불필요 | 확장 설치 정책 승인, 화면 구조(iframe 등) 의존 |
| **A. 공식 API/DB 연동** | 그룹웨어 제공 API 또는 기업부설연구소가 여는 연동 | 가장 안정적, 담당자는 [확정]만 | 제공 여부·일정 불확실 |
| **B. 화면 자동화(RPA)** | 서버 헤드리스 브라우저가 담당자(또는 서비스 계정) 대신 입력·저장 | 그룹웨어 수정 없이 완전 자동 | 계정 위임 **보안 승인 필수**, 화면 변경 시 깨짐 |

- **권고**: 1차 파일럿은 **C1**로 시작 → 효과 확인 후 **A 가능 여부 확인** → 불가 시 C2 또는 B 중 선택. C1은 모든 경우의 대체 경로로 항상 유지한다.
- 도메인 코드는 방식과 무관하게 `GroupwareGateway`만 호출한다. 구현체: `MockGateway`(하네스), `AssistGateway`(C1/C2, `MANUAL_REQUIRED` 반환), `RpaGateway`(B), `ApiGateway`(A).

### 9.3 예약 읽기 (ReservationSource)
| 방식 | 내용 | 비고 |
|---|---|---|
| `gw-read` | 그룹웨어 API(A) 또는 화면 읽기(B, 읽기 전용)로 예약 목록 조회 | 리마인드·자동 매칭의 전제. 쓰기보다 보안 부담 작음 |
| `csv` | 담당자가 그룹웨어 예약 목록을 내보내 업로드(일 1회 이상) | 내보내기 기능 존재 여부 **TBD** |
| (임시) QR 기반 | 예약 없이 QR 접수 시각으로 운행 생성, 담당자가 그룹웨어 예약과 매칭 | 미접수 추적(리마인드) 불가 — 1차 파일럿 최후 수단 |

### 9.4 Mock 그룹웨어 (하네스의 핵심)
- `apps/mock-groupware`: §3 명세와 **같은 필드·같은 드롭다운 형식·같은 자동입력 동작**을 가진 HTML 폼 서버.
  - 시드: 차량, 보직자, **정산 담당자 계정**, 예약, **직전 일지(출발누계 체인)**.
  - 담당자 로그인 시 타인 예약으로 일지를 작성하는 흐름 모사(실제 화면 확인 후 맞춤).
  - 예약 목록 조회(읽기)·CSV 내보내기 엔드포인트.
  - 저장 시 서버 메모리/JSON에 기록, 테스트용 조회 `/__test/state`, 초기화 `/__test/reset`.
  - **장애 주입**: 지연, 500 오류, 세션 만료, 필드 id 변경(셀렉터 깨짐), 저장 후 값 누락.

### 9.5 실연동 안전 수칙
- 🛑 실서버 쓰기는 **테스트 계정 + 테스트 차량(또는 기업부설연구소가 지정한 테스트 환경)** 에서만, 사람 승인 후 진행.
- 환경 변수 `GW_MODE=mock|assist|rpa|api` — 기본값 `mock`. `rpa|api`는 `GW_WRITE_ENABLED=true`가 함께 있어야 쓰기 허용. `RESERVATION_SOURCE=fake|csv|gw-read` — 기본값 `fake`.
- 모든 등록은 멱등키로 중복 방지, 등록 전 `findSubmittedLog`로 이미 등록됐는지 확인.

---

## 10. 보안·개인정보 요구사항

| 항목 | 요구사항 |
|---|---|
| 사진 판독 | 기본안은 **사내 OCR 엔진**(외부 전송 없음). 클라우드 OCR은 **무료 이용량이라도 외부 전송이므로 보안성 검토 승인 후**에만, 승인 전에는 합성/샘플 데이터만 |
| 무료 등급 약관 | 입력 데이터를 제품 개선·학습에 쓰는 무료 등급(예: Gemini API 무료 등급)은 사용하지 않는다 |
| 외부 전송 | 장소 키워드(검색)·좌표(경로)도 외부로 나감 → 보안성 검토 범위에 포함 |
| 사진 메타데이터 | 외부 전송 전 EXIF/GPS 제거 |
| 사진 보관 | 그룹웨어 첨부 완료 후 앱 보관 기간 `PHOTO_RETENTION_DAYS`(기본 90일, TBD) 경과 시 자동 삭제 배치 |
| 차량 QR | URL에는 추측 불가한 차량 코드만. 접근 시 로그인 필수. QR 재발급(분실·유출 시) 기능 |
| 인증·권한 | 보직자: 본인 예약(및 대리 접수한 건)만 조회. 담당자: 부서 차량 전체. 관리자 권한 분리. 세션 만료·CSRF 대책 |
| 알림 | 최소 정보(차량·시간·링크). 위치 공유는 같은 차량 다음 예약자에게만(BR-22) |
| 개인정보 | 알림 주소는 필요한 채널만, 마스킹 저장. 보직자 연락처를 화면에 노출하지 않음 |
| 비밀정보 | API 키·그룹웨어 자격증명은 코드/로그/커밋 금지. Claude Code 권한 설정으로 `.env` 읽기 차단 |
| 감사로그 | 판독 원값·예상값·확정값·확정자·등록 결과·알림 발송을 모두 기록(BR-17) |
| 평가용 실사진 | `evals/**/private/`에만 보관, git 제외, 얼굴·타 차량 번호판 노출 사진은 제외하거나 가림 처리 |
| 통신 | HTTPS 필수. 보직자 휴대폰의 사내 시스템 접속 방식(외부망/VPN/MDM) — **TBD** |

---

## 11. 하네스 엔지니어링 (Phase 0 상세)

### 11.1 목적
Claude Code가 **사람의 개입 없이도 스스로 옳고 그름을 판단할 수 있는 작업 환경**을 먼저 만든다. 구체적으로:
- 한 번의 명령으로 "지금 코드가 정상인가?"를 판정할 수 있다(`pnpm check`).
- 실제 그룹웨어·외부 API·알림 채널 없이도 전체 흐름(접수 → 리마인드 → 검토 → 등록)을 재현·테스트할 수 있다(Mock 그룹웨어, Fake 어댑터, 녹화 fixture, 시간 이동).
- OCR 품질을 숫자로 측정할 수 있다(평가 하네스).
- 세션이 바뀌어도 맥락이 끊기지 않는다(`CLAUDE.md`, `docs/progress.md`, ADR).

### 11.2 구성요소 체크리스트
| # | 구성요소 | 완료 기준 |
|---|---|---|
| H1 | 모노레포 스캐폴딩 (pnpm, TS strict, ESLint, Prettier) | `pnpm install` 후 `pnpm check` 통과 |
| H2 | `CLAUDE.md` (§11.3 템플릿) | 명령어·규칙·금지사항 포함 |
| H3 | `docs/` 구조 (spec, decisions, progress, screenshots) | ADR-0001(기술 스택) 작성 |
| H4 | 명령어 규약 (§11.4) | 모든 스크립트 동작 |
| H5 | 어댑터 인터페이스 + **Fake 구현 전부** (ReservationSource, TextDetector, Notifier(outbox), Route, Place, Storage, Clock, Auth, Gateway) | 단위 테스트에서 Fake로 전체 흐름 구성 가능 |
| H6 | Mock 그룹웨어 + 시드(보직자·담당자·예약·직전 일지) + 장애 주입 | E2E에서 기동·초기화·상태 조회 가능 |
| H7 | E2E 스모크 2종: 모바일(QR 진입 → 차량·예약 표시), 콘솔(목록 표시) | 모바일 뷰포트 2종 + 데스크톱 1종 통과 |
| H8 | OCR 평가 하네스 (§11.6) | 합성 이미지 + Fake 엔진으로 리포트 생성 |
| H9 | Claude Code 설정 (§11.8) | 권한·훅·명령 동작 |
| H10 | CI (§11.9) | PR마다 check + e2e(mock) + eval(fake) |
| H11 | **오프라인 테스트 보장** | 네트워크 차단 상태에서 전체 테스트 통과 |
| H12 | **시간 이동 테스트** | `Clock` 주입으로 "예약 종료 → +30분 → 익일 09:00" 리마인드 시나리오를 즉시 재현 |

### 11.3 `CLAUDE.md` 초안 (Phase 0에서 이 내용을 기반으로 작성)
```markdown
# 업무차량 운행일지 자동화 — Claude 작업 지침

## 프로젝트 한 줄 요약
보직자는 반납 때 차량 QR로 사진·층만 접수하고, 시스템이 판독·누락 추적·위치 공유를 하며,
GA센터 1팀 정산 담당자가 검토 콘솔에서 확정해 그룹웨어 차량 일지(주유대장 포함)에 등록한다.

## 먼저 읽을 것
1. docs/progress.md (현재 Phase, 다음 할 일)  2. docs/WORK_ORDER.md 의 현재 Phase 절

## 명령어
- pnpm check        # 타입체크 + 린트 + 단위테스트 (작업 후 항상 실행, 실패 상태로 끝내지 않기)
- pnpm test:e2e     # Playwright (Mock 그룹웨어 자동 기동, 모바일·콘솔)
- pnpm eval:ocr -- --type odometer --engine fake
- pnpm dev / pnpm mock:gw / pnpm ocr:engine / pnpm db:reset

## 절대 규칙
- 외부 서비스는 packages/adapters 인터페이스로만 호출. 테스트에서 실제 네트워크 호출 금지.
- 업무 규칙(BR-xx)은 packages/domain 순수 함수. 테스트 이름에 규칙 ID 포함.
- 담당자 확정 전 그룹웨어 등록 금지 (BR-17). 보직자 화면에 입력 단계 추가는 사람 승인 후.
- GW_MODE 기본 mock, Notifier 기본 fake. 실제 그룹웨어 쓰기, 실제 알림 발송,
  실사진 사외 전송, 운영 키 사용은 사람 승인 없이 금지.
- .env, evals/**/private/** 는 읽거나 커밋하지 않는다.
- TBD 값을 임의 확정하지 말고 설정/어댑터로 분리 후 docs/decisions에 ADR 기록.
- UI 문구는 한국어. 보직자 화면은 모바일(360px) 우선, 콘솔은 데스크톱.

## 작업 마무리 루틴
1. pnpm check 통과  2. 관련 e2e 통과  3. docs/progress.md 갱신(한 일/결정/막힌 점/다음 할 일)
```

### 11.4 명령어 규약 (package.json scripts)
| 명령 | 내용 |
|---|---|
| `pnpm check` | `typecheck` + `lint` + `test`(Vitest, 외부 호출 없음) — **모든 작업의 기본 판정 기준** |
| `pnpm test:e2e` | Mock 그룹웨어·웹앱 기동 후 Playwright(모바일: iPhone 계열 1종·Android 계열 1종, 데스크톱 1종) |
| `pnpm eval:ocr -- --type <odometer\|parking\|receipt> --engine <fake\|paddleocr\|azure-read\|google-vision\|vision-llm> [--set synthetic\|private]` | OCR 평가 리포트 생성 |
| `pnpm mock:gw` | Mock 그룹웨어 단독 기동 |
| `pnpm ocr:engine` | 사내 OCR 엔진 컨테이너 기동(Phase 5부터) |
| `pnpm dev` | 웹앱 개발 서버 (`GW_MODE=mock`, `NOTIFIER=fake` 기본) |
| `pnpm db:reset` | DB 초기화 + 시드 |
| `pnpm gate -- --phase <n>` | 해당 Phase Gate 항목 자동 점검 + 결과 출력 (`/phase-gate` 명령에서 사용) |

### 11.5 테스트 전략
| 층위 | 대상 | 도구 | 원칙 |
|---|---|---|---|
| 단위 | BR 규칙, 상태머신, 리마인드 일정 계산, 포매터(주유일시 분해·주차 텍스트·입력 도우미 순서), OCR 후처리 규칙 | Vitest | 경계값 포함, `packages/domain` 커버리지 ≥ 90% |
| 계약 | 각 실 어댑터 ↔ 녹화된 응답 | Vitest + MSW | 외부 응답 형식 변경 감지 |
| 통합 | API 라우트 + Fake 어댑터 + SQLite + 스케줄러 | Vitest | 시간은 `Clock` 주입으로 고정·이동 |
| E2E | 보직자 모바일 · 담당자 콘솔 ↔ Mock 그룹웨어 | Playwright | 장애 주입·시간 이동 시나리오 포함 |
| 평가 | OCR 정확도 | `evals/run-eval.ts` | 수치 기준(§11.6)으로 Gate 판정 |

### 11.6 OCR 평가 하네스
- **데이터 형식**: `evals/ocr/<type>/<set>/labels.jsonl` 한 줄에 한 건.
  ```json
  {"id":"odo-0001","file":"odo-0001.jpg","expected":{"odometer_km":12391},"ctx":{"startOdometerKm":12340},"tags":["digital","night","glare"]}
  {"id":"park-0001","file":"park-0001.jpg","expected":{"pillar":"A-04","floor":null},"tags":["low-light","no-floor-mark"]}
  {"id":"rcpt-0001","file":"rcpt-0001.jpg","expected":{"transaction_datetime":"2026-12-15 11:42","total_amount_won":72000,"fuel_type":"DIESEL"},"tags":["thermal-paper"]}
  ```
- **정답 데이터 확보**: 1차 파일럿에서 담당자가 사진을 보고 확정한 값이 곧 라벨이 된다(사진은 `private/`로 반출, 접근 통제). 별도 라벨링 부담을 줄인다.
- **지표**: 정답률(필드별/건별), **확신 오답률**(confidence high/medium인데 틀린 비율 — 가장 위험), 판독 포기율(null), 지연 p50/p95, 추정 비용. 엔진별·태그별(야간·반사·차종) 분해.
- **리포트**: `evals/reports/<date>-<type>-<engine>.md|json`.
- **목표 기준(초안, 파일럿 전 확정)** — 담당자 검토 전제이므로 "자동 채움" 기준:

| 종류 | 자동 채움 정답률 | 확신 오답률 |
|---|---|---|
| 계기판 ODO | ≥ 90% | ≤ 1% |
| 주차 기둥 | ≥ 90% | ≤ 2% |
| 영수증 (금액·일시) | ≥ 95% | ≤ 1% |

- 기준 미달이어도 담당자가 사진을 보고 입력하면 업무는 성립한다. 미달 항목은 §8.3 결정 절차로 보완 엔진을 비교한다.

### 11.7 Mock 그룹웨어 — §9.4 참조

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
- **서브에이전트(선택, `agents/`)**: `rule-reviewer` — 변경 사항이 BR-xx와 §0 규칙(특히 보직자 입력 최소화·담당자 확정)을 위반하는지 검토.

### 11.9 CI
- 트리거: PR, main 푸시. 단계: install → `pnpm check` → `pnpm test:e2e`(mock) → `pnpm eval:ocr --engine fake`(파이프라인 확인).
- 실 API·실사진·실알림은 CI에서 돌리지 않는다(수동 실행, 승인된 환경에서만).

### 11.10 `docs/progress.md` 규약
```markdown
# 진행 현황
- 현재 Phase: 2 (보직자 반납 접수)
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

> 기간은 1인 개발 + Claude Code 기준 **추정치**이며, 기업부설연구소 내부 일정과 연동·보안 협의에 따라 달라진다. **Phase 4까지 마치면 판독 없이도 "확인·연락 → 시스템 추적" 전환 효과를 검증할 수 있다(1차 파일럿).**

| 주차 | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | W10 | W11 | W12~14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Phase | 0 | 1 | 2 | 2·3 | 3 | 4 | 1차 파일럿 · 5 | 1차 파일럿 · 5 | 6 · 7 | 7 | 8 준비 | 2차 파일럿 |

### Phase 0 — 하네스 구축 (W1)
- **작업**: §11.2 H1~H12 전부. 도메인 규칙은 BR-01 하나만 샘플로 구현(테스트 패턴 확립).
- **Gate**
  - [ ] 새로 클론한 저장소에서 README의 3단계 이내 명령으로 설치·실행
  - [ ] `pnpm check` 통과, `pnpm test:e2e` 스모크(모바일·콘솔) 통과, `pnpm eval:ocr --engine fake` 리포트 생성
  - [ ] 네트워크 차단 상태에서 위 3개 통과
  - [ ] `CLAUDE.md`, `docs/progress.md`, ADR-0001 존재

### Phase 1 — 도메인 코어 (W2)
- **작업**: 엔티티·Zod 스키마, Prisma 스키마·마이그레이션·시드, 상태머신(§7.6), BR-01~22, 리마인드 일정 계산(BR-21, 휴일·야간 처리), 포매터(주유일시 분해, 주차 텍스트, 경유지 문자열, **입력 도우미 시트 — 그룹웨어 입력 순서**), `config/rules.ts`.
- **Gate**
  - [ ] BR 전 규칙 테스트(경계값 포함) 통과, domain 커버리지 ≥ 90%
  - [ ] 금지 전이 테스트 통과
  - [ ] 포매터 출력이 §3 형식과 일치(예: 9시 5분 → `09`, `05`)
  - [ ] 리마인드 일정 테스트: 금요일 19:30 종료 → 1차 20:00, 2차 월요일 09:00 (휴일 달력은 설정)

### Phase 2 — 보직자 반납 접수 (모바일, Fake 어댑터, W3~W4)
- **작업**: QR 진입(`/v/:qrCode`)·예약 매칭·대리 접수, 촬영 화면(가이드 오버레이, 클라이언트 축소, 오프라인 큐), 층 칩(필수, 직전 층 강조), 사용목적·목적지 칩·검색, 접수 완료 화면, 미운행 처리, 영수증만 등록, 관리 화면의 차량 QR 발급(인쇄용 PDF).
- **Gate**
  - [ ] E2E "QR 진입 → 사진 3장 → 층 탭 → 접수" 모바일 2종 통과, **조작 시간 측정 30초 이내**(자동화 스크립트 기준 탭 수 ≤ 8)
  - [ ] 층 미선택·필수 사진 누락 시 접수 불가(BR-18)
  - [ ] 업로드 중 네트워크 끊김 → 복구 후 자동 업로드
  - [ ] 접근성 자동 점검(axe) 치명 위반 0건

### Phase 3 — 담당자 검토 콘솔 + 입력 도우미 C1 (W4~W5)
- **작업**: 목록·필터·상태 배지, 상세(사진 뷰어 확대·회전, 값·출처·경고, 직전 운행·출발누계), 수정·확정·확정 취소, 보완 요청, 차량별 순서 확정 경고(BR-15), 입력 도우미 시트(필드별 복사, 사진 ZIP), [등록 완료], 감사로그, `AssistGateway`.
- **Gate**
  - [ ] E2E "접수 → 콘솔 확정 → 입력 도우미 → Mock 그룹웨어에 붙여넣기 저장 → 등록 완료" 통과, Mock 그룹웨어 저장값과 확정값 100% 일치
  - [ ] 보완 요청 → (Fake 알림) → 보직자 재촬영 → 검토 대기 복귀
  - [ ] 담당자 1건 처리 조작 시간 측정(목표 1분 이내)

### Phase 4 — 예약 동기화 · 알림 · 누락 추적 · 위치 공유 (W6)
- **작업**: `ReservationSource`(fake → csv, 가능 시 gw-read 읽기), 스케줄러·잡 테이블, 리마인드 발송·취소, 미접수 현황판, 다음 예약자 위치 공유, 담당자 일일 요약(선택). 실채널 Notifier 구현(메신저 또는 메일).
- 🛑 **STOP**: 실제 직원 대상 알림 발송·실예약 데이터 사용 전 승인 확인.
- **Gate**
  - [ ] 시간 이동 E2E: 미접수 → 1차·2차 알림 → 현황판 표시 / 접수 시 남은 알림 취소 / 야간 연기
  - [ ] 위치 공유가 다음 예약자에게만, 정해진 정보만 전달(BR-22)
  - [ ] 1차 파일럿 준비 체크리스트(사용자 1페이지 가이드, 차량 QR 부착, 담당자 교육) 완료

### 🚩 1차 파일럿 (W7~W8, 2주) — 판독 없이 "수집·추적·검토"만
- **범위**: 당 부서 업무차량 전체(또는 합의된 차량), 보직자 전원, 정산 담당자. 판독 기능은 끄고(담당자가 사진 보고 입력) 등록은 C1.
- **측정**: 담당자 확인·연락 건수, 반납 후 24시간 내 접수율, 반납→등록 리드타임, 담당자 1건 처리 시간, 주차 위치(층 포함) 기재율 — 현행 기준값(사전 2주 측정)과 비교.
- **부수 효과**: 담당자 확정값 = OCR 평가 라벨(실사진 평가 세트 확보).

### Phase 5 — 사진 판독 (사내 엔진 우선, W7~W8 병행)
- 🛑 **STOP**: 실사진을 **사외** OCR로 보내기 전 보안성 검토 승인 확인. 사내 엔진 평가는 사내 서버에서만.
- **작업**: 이미지 전처리(회전·리사이즈·메타데이터 제거·촬영시각 추출), `services/ocr-engine`(PaddleOCR 컨테이너), `RuleBasedOdometerReader` / `RuleBasedParkingReader` / `RuleBasedReceiptReader`(부록 A.1), 층 표기 자동 선택, 실사진 평가 → 기준 미달 항목만 보완 엔진 비교(§8.3) → ADR.
- **Gate**
  - [ ] §11.6 목표 기준 달성, 또는 미달 시 원인·대안 보고서 작성 후 사람 승인
  - [ ] 엔진·버전·규칙 버전이 OcrRun에 기록됨, 판독 실패가 접수·확정을 막지 않음

### Phase 6 — 장소·경로 예상거리 (W9)
- 🛑 **STOP**: 키 발급·외부 API 사용 승인 확인 전 실호출 금지.
- **작업**: `KakaoLocalPlaceSearch`, `KakaoMobilityRoute`, `NaverDirectionsRoute`, `FallbackRoute`, 쿼터 카운터·경고, 녹화 fixture 계약 테스트, 콘솔 참고값·편차 경고(BR-04).
- **Gate**
  - [ ] 계약 테스트 통과(CI는 녹화본만 사용)
  - [ ] 실제 키로 수동 검증 5건(기지 → 주요 목적지 왕복) 결과를 progress.md에 기록(지도 앱 거리와 비교)

### Phase 7 — 그룹웨어 등록 고도화 (W9~W10 · 협의에 따라 변동)
- 🛑 **STOP**: 연동 방식(§9.2) 결정과 보안 승인 확인 전 착수 금지. 실서버 쓰기 전 매번 승인.
- **작업**: 결정된 방식 구현 — C2(브라우저 확장: 값 채우기, 사진 첨부 가능 여부 검증) 또는 A(공식 API) 또는 B(RPA, 셀렉터 계약 테스트 일 1회). 등록 후 그룹웨어 화면에서 사람이 대조.
- **Gate**
  - [ ] 테스트 등록 10건이 그룹웨어 화면 값과 100% 일치(대조 체크리스트)
  - [ ] 잘못 등록된 경우의 삭제/정정 절차 문서화

### Phase 8 — 2차 파일럿 · 운영 준비 (준비 W11 + 파일럿 W12~W14)
- **작업**: 사내 배포(HTTPS), 모니터링·알림, 백업, 사진 보존기간 삭제 배치, 사용자 가이드(보직자 1페이지·담당자 가이드), KPI 리포트 자동화(FR-15).
- **Gate**
  - [ ] 보안 점검 체크리스트(§10) 통과
  - [ ] 2차 파일럿 KPI 리포트(아래) — 1차 대비 판독·연동 효과 포함

**파일럿 KPI (목표는 현행 측정 후 확정)**
| 지표 | 측정 | 목표(안) |
|---|---|---|
| 담당자 확인·연락 건수 | 월간 건수 vs 현행 | 90% 이상 감소 |
| 반납 후 24시간 내 접수율 | 접수 시각 − 예약 종료 | 95% 이상 |
| 반납 → 일지 등록 기간 | 등록일 − 운행일 | 1영업일 이내 |
| 담당자 1건 처리 시간 | 콘솔 열람 ~ 등록 완료 | 1분 이내(C1) |
| 도착누계 오류 | 출발누계 역전·정정 건수 | 0건 |
| 주차 위치(층 포함) 기재율 | 층·기둥 모두 기재 비율 | 100% |
| 판독값 수정률 (2차) | 담당자가 판독값을 고친 비율 | 10% 이하 |

### Backlog (확장)
- 법인카드 사용내역 업로드 → 주유 기록 자동 대사(정산 업무 연계)
- 모바일 **예약 생성**(날짜 `YYYY-MM-DD`, 시간 08:00~20:00 30분 단위 검증 포함)
- 층별 QR/NFC 스티커(층 선택 자동화), 주차장 층 색상 규칙 판독
- 차량별 보정계수 자동 학습(실제/예상 거리 비율)
- 관리 통계(차량별 운행·주유 추이)

---

## 13. 미결정 사항과 기본 가정

| # | 항목 | 기본 가정(구현 기본값) | 결정 주체 |
|---|---|---|---|
| D1 | 그룹웨어 등록 방식 | C1로 시작 → A 확인 → 불가 시 C2 또는 B | 기업부설연구소 (보안성 검토 포함) |
| D2 | 예약 정보 읽기 | gw-read(읽기 전용), 불가 시 csv 업로드 | 기업부설연구소 |
| D3 | 알림 채널 | 사내 메신저, 불가 시 사내 메일 | 기업부설연구소 |
| D4 | OCR 엔진 | 사내 PaddleOCR, 실측 후 항목별 보완 | 기업부설연구소 |
| D5 | 외부 API 사용 범위 | 지도·경로만(승인 후), 사진은 사내 처리 | 보안성 검토 부서 |
| D6 | 앱 호스팅·보직자 모바일 접속 | 사내 서버 + 사내 정책상 허용된 모바일 접근 | 기업부설연구소 |
| D7 | 로그인 방식 | 사내 SSO(가능 시), 아니면 사번 + 사내메일 OTP, 기기 기억 | 기업부설연구소 |
| D8 | 사진 보관 기간 | 90일 | GA센터 · 보안성 검토 부서 |
| D9 | 목적지·사용목적 입력 주체 | 예약에 있으면 자동, 없으면 보직자 칩 선택 | 현업 · GA센터 1팀 |
| D10 | 리마인드 정책 | 종료+30분, 익영업일 09:00, 야간 금지 | 현업 · GA센터 1팀 |
| D11 | 경유지·주유금액 입력 형식 | `, ` 구분 / 숫자만 | 화면 확보 후 |
| D12 | 파일럿 대상 | 당 부서 업무차량 전체, 1차 2주 · 2차 2~4주 | 현업 · GA센터 1팀 |

**조직 맥락 확인 질문 (답에 따라 설계가 달라지는 항목)**
1. 차량 예약은 누가 하는가(보직자 본인·비서·담당자)? → 리마인드 수신자, 목적지 입력 주체
2. 정산 담당자가 그룹웨어에서 타인 예약의 일지를 어떻게 작성하는가? → §9 등록 방식, Mock 그룹웨어
3. 부서 차량 대수, 월 운행 건수, 보직자 수, 차량별 주차장·층 구성은? → 용량·층 칩·QR 수량
4. 현재 담당자가 정보를 받는 방식과 월 확인·연락 건수는? → KPI 기준값
5. 주유 영수증 실물 제출 의무가 있는가? → 영수증 흐름
6. 보직자 휴대폰에서 사내 시스템 접속이 가능한가(외부망·VPN·MDM, SSO)? → 인증·호스팅
7. 사내 메신저에 봇/웹훅 API가 있는가? → 알림 채널

---

## 14. 인계 체크리스트 (현업·GA센터 1팀 → 기업부설연구소 제공 자료)
- [ ] 그룹웨어 화면 캡처: 차량 예약, 차량 일지 등록(**담당자 계정 기준** 빈 화면/입력 완료 화면), 주유대장 섹션, 사진 첨부, 저장 후 화면, 오류 메시지, 예약 목록(내보내기 기능 포함)
- [ ] 사용목적 드롭다운 옵션 목록, 지불방법 옵션 목록
- [ ] 차량 목록: 차량번호, 차종, 유종, 고정 주차장명, 주차장 주소
- [ ] 주차장별 **층 구성**과 기둥 표기 체계(사진 + 규칙, 예: 층 `B1~B3`, 기둥 `A~F-01~20`, 기둥에 층 표기가 있는지)
- [ ] 차종별 계기판 사진 샘플(ODO 표시 방법 확인용), 주유 영수증 샘플(주유소 2~3곳)
- [ ] 보직자 명단·직위·알림 수신 방법, 정산 담당자 지정
- [ ] 현행 기준값: 최근 1~2개월 확인·연락 건수(추정 가능 범위), 일지 등록 소요일
- [ ] 법인카드 끝 4자리 목록(선택, BR-13)
- [ ] 기업부설연구소 담당자, 보안성 검토 요청 경로

---

## 부록 A. 사진 판독 후처리 규칙·스키마

> 규칙·프롬프트는 `packages/adapters/src/ocr/`에 버전과 함께 저장하고, 변경 시 평가 하네스로 회귀 확인한다. 결과는 아래 Zod 스키마로 통일해 엔진과 무관하게 같은 형식으로 저장한다.

### A.1 범용 OCR(사내 엔진 기본) 후처리 규칙
**계기판 ODO** (`RuleBasedOdometerReader`)
1. 텍스트 블록에서 숫자 토큰 추출(콤마·공백 제거). 소수점이 있는 토큰은 제외(TRIP은 소수점 표시가 흔함).
2. `ODO`·`누적`·`TOTAL` 라벨과 같은 줄이거나 가장 가까운 숫자 토큰을 우선한다.
3. `TRIP`·`A`·`B`·`주행가능`·`DTE`·`km/h`·`L/100km`·`km/L`·시각 패턴 인접 숫자는 제외한다.
4. 남은 후보 중 [출발누계, 출발누계 + `MAX_KM_PER_TRIP`] 범위만 유지한다(예상값으로 고르지 않는다).
5. 후보가 정확히 1개면 값으로, confidence는 엔진 신뢰도·라벨 근접 여부로 산정. 0개 또는 2개 이상이면 null.

**주차 기둥·층** (`RuleBasedParkingReader`)
1. 블록 텍스트 정규화: 전각→반각, `–`·`—`·`ㅡ`→`-`, 공백 제거, 대문자화.
2. `pillarPattern` 매칭 토큰을 박스 면적이 큰 순으로 정렬 → 1순위 `pillar`, 나머지 `candidates`.
3. 층 토큰: `floors` 목록 또는 `floorAliases`(예 `지하2층`→`B2`) 매칭 → 있으면 `floor`(보직자 화면에서 칩 미리 선택), 없으면 null(보직자 1탭).

**주유 영수증** (`RuleBasedReceiptReader`)
1. 박스 y 좌표로 줄 단위 정렬.
2. 금액: `합계`·`결제금액`·`승인금액`·`받을금액` 라벨 줄의 금액 우선. 없으면 `원`이 붙은 최대 금액(confidence low).
3. 일시: `YYYY[-./]MM[-./]DD` + `HH:mm(:ss)?`. 여러 개면 `승인` 인접 우선.
4. 카드 끝 4자리: 마스킹 패턴(예 `\*{2,}[-\s]?(\d{4})`). 승인번호: `승인번호` 라벨 인접 6~10자리.
5. 유종: `경유|디젤`→DIESEL, `고급휘발유`→PREMIUM_GASOLINE, `휘발유|가솔린`→GASOLINE, `LPG`→LPG.
6. `취소` 문구가 있으면 `is_cancelled = true`(BR-20).

### A.2 출력 스키마 (Zod) — 모든 엔진 공통, Vision LLM 사용 시 구조화 출력 스키마로도 사용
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

export const ParkingSchema = z.object({
  floor: z.string().nullable(),        // 사진에 층 표기가 있을 때만. 없으면 null → 보직자 1탭
  pillar: z.string().nullable(),       // 'A-04' 등 원문
  candidates: z.array(z.string()),     // 사진에 보이는 구역/기둥 표기 후보 전부
  confidence: z.enum(['high', 'medium', 'low']),
  note: z.string(),
});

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

### A.3 Vision LLM 프롬프트 요지 (선택 엔진)
- **계기판**: "총 누적 주행거리(ODO)만 읽는다. TRIP A/B, 주행가능거리, 속도, 연비, 시계, 외기온도는 무시한다. ODO가 보이지 않거나 숫자 일부가 불확실하면 `odometer_km`를 null로 두고 `issue`에 이유를 적는다. 추측하지 않는다 — 틀린 숫자보다 null이 낫다. 단위가 mile이면 note에 적고 confidence를 low로 둔다." (예상값·출발누계는 넣지 않는다 — 앵커링 방지)
- **주차**: 주차장 프로필의 표기 예시(예: "기둥 표기 예: A-04, C-12 / 층 목록: B3, B2, B1, 1F")를 넣는다. 가장 가까이·크게 보이는 기둥 표기를 `pillar`로. **층 표기가 사진에 없으면 floor는 null**(추정 금지). 결과는 `pillarPattern`으로 재검증(BR-08).
- **영수증**: "결제 총액은 할인·포인트 적용 후 실제 승인 금액. 날짜·시간은 승인 일시 기준. 카드번호는 마스킹되지 않은 끝 4자리만."

---

## 부록 B. 예시 데이터 (fixture 시드 초안)
```json
{
  "users": [
    { "name": "홍길동", "title": "실장", "role": "DRIVER", "notifyChannel": "messenger" },
    { "name": "김정산", "dept": "GA센터 1팀", "role": "STAFF", "notifyChannel": "email" }
  ],
  "vehicles": [
    { "plateNo": "12가3456", "model": "(차종)", "fuelType": "DIESEL", "homeLot": "OO주차장", "qrCode": "v_7Kq2xR", "distanceFactor": 1.0 }
  ],
  "parkingLots": [
    { "name": "OO주차장", "floors": ["B3", "B2", "B1", "1F"], "floorAliases": { "지하2층": "B2" },
      "pillarPattern": "^[A-F]-\\d{2}$", "displayFormat": "{lot} {floor} {pillar}" }
  ],
  "reservations": [
    { "key": "R-20261215-001", "plateNo": "12가3456", "holder": "홍길동",
      "start": "2026-12-15 09:00", "end": "2026-12-15 13:30" },
    { "key": "R-20261215-002", "plateNo": "12가3456", "holder": "이OO",
      "start": "2026-12-15 15:00", "end": "2026-12-15 18:00" }
  ],
  "previousLogs": [
    { "plateNo": "12가3456", "arrivalOdometerKm": 12340, "parking": "OO주차장 B1 C-12" }
  ],
  "exampleTrip": {
    "startOdometerKm": 12340, "intake": { "floor": "B2", "floorSource": "USER", "destination": "OO시청" },
    "ocr": { "odometer_km": 12391, "pillar": "A-04" }, "estDistanceKm": 48,
    "finalArrivalKm": 12391, "distanceKm": 51, "parking": "OO주차장 B2 A-04",
    "reminders": [], "parkingShareTo": "이OO (15:00 예약)"
  }
}
```

## 부록 C. 참고 (착수 시 최신 내용 재확인)
- 카카오 개발자 쿼터 안내: https://developers.kakao.com/docs/latest/ko/getting-started/quota
- 카카오모빌리티 개발자(길찾기·요금): https://developers.kakaomobility.com
- 네이버 클라우드 Maps Directions 5: https://guide.ncloud-docs.com/docs/maps-direction5-api
- PaddleOCR PP-OCRv5 다국어(한국어) 인식: https://paddlepaddle.github.io/PaddleOCR/main/en/version3.x/algorithm/PP-OCRv5/PP-OCRv5_multi_languages.html
- PaddleOCR 한국어 인식 모델 카드(Apache-2.0): https://huggingface.co/PaddlePaddle/korean_PP-OCRv5_mobile_rec
- Azure AI Vision 요금(F0 무료 등급): https://azure.microsoft.com/pricing/details/cognitive-services/computer-vision/
- Azure Document Intelligence 요금: https://azure.microsoft.com/pricing/details/ai-document-intelligence/
- Google Cloud Vision 요금: https://cloud.google.com/vision/pricing
- CLOVA OCR 가이드(요금 구조): https://guide.ncloud-docs.com/docs/clovaocr-spec
- Gemini API 추가 약관(무료 등급 데이터 사용): https://ai.google.dev/gemini-api/terms
- Claude API 문서: https://platform.claude.com/docs

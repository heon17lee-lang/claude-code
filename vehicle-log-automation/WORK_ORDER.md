# 업무차량 운행일지 자동화 (모바일 웹 + 검토 콘솔) — Claude Code 작업지시서

> **문서 성격**: 이 프로젝트의 단일 원천(Single Source of Truth). 개발 착수 시 저장소에 `docs/WORK_ORDER.md`로 두고, Claude Code가 이 문서를 읽고 **Phase 0(하네스 구축)부터 순서대로** 작업한다.
> **버전**: v0.4 (2026-12-17) · **상태**: 그룹웨어 화면 캡처 확보 전. `TBD` 항목은 화면·현황 확인 후 갱신.
> **작성**: BPO지원그룹 (기획·설계) → **주관·인계 대상**: 기업부설연구소 (개발·테스트·운영)
> **화면 목업**: 같은 폴더의 `업무차량_운행일지_Mockup.html` — 운행자 모바일(차량 공유 앱식 반납 흐름: 이용 중 차량 → 반납 전 확인 → 가이드 촬영 → 반납 위치 선택·입력 → 운행 정보 확인 → 반납, 예약 없이 이용, 보완하기)과 정산 담당자 검토 콘솔(운행 검토 · 미접수·예외 · 차량·주차 현황 · 입력 도우미 C1 · 알림·워크플로)의 UI 참고용. 가상 데이터·백엔드 없음. 화면 문구·흐름은 참고값이며 규칙·상태의 기준은 이 문서다.

| 버전 | 날짜 | 변경 내용 |
|---|---|---|
| v0.1 | 2026-12-15 | 최초 설계안 (운전자 본인 입력·확정 모델) |
| v0.2 | 2026-12-15 | **조직 맥락 반영**: 운행은 보직자, 일지 작성은 GA센터 1팀 차량 정산 담당자. "사람이 챙기는 구조 → 시스템이 챙기는 구조"로 재설계 (차량 QR 접수, 누락 자동 추적·리마인드, 담당자 검토 콘솔, 확정 주체 = 정산 담당자). 주차 층은 1탭 선택. 주관 부서 명칭 = 기업부설연구소. 2단계 파일럿 |
| v0.3 | 2026-12-15 | **개별 프로젝트 · 클라우드 구성으로 전환**: 사내 서버·사내 OCR 엔진 설치 대신 **웹 호스팅(Vercel) + Supabase(DB·인증·사진 저장) + n8n(워크플로우 자동화) + OCR API**. 업무 규칙은 앱 코드에 두고 n8n은 트리거·호출·발송만 담당. 사내 OCR 모델 연계는 **장기 과제**(Backlog). 그룹웨어 연동은 외부 호스팅 전제(사내망 접근 불가)로 재정리. **현업 답변 반영**: 차량 3대(스타리아 2·셀토스 1), 보직자의 예약 없는 이용 지원(BR-23), 영수증 실물 제출 없음(사진 = 유일한 증빙), 사내 메신저 폐쇄망 → 알림은 메일(SMS 선택), 용량·비용 재산정 |
| v0.4 | 2026-12-17 | **운행자 반납 화면을 차량 공유 앱식 반납 흐름으로 변경**: 반납 전 확인(소지품·등·문·키, 주유 여부) → 가이드 촬영(계기판 → 주차 위치 → 영수증, 장별 미리보기·다시 찍기) → **반납 위치 직접 선택·입력**(주차장·층·구역 선택, 기둥 번호 입력) → 운행 정보 확인(사진에서 읽은 도착누계·주유를 운행자가 확인·수정) → 반납. **주차 위치는 사진 판독이 아니라 운행자 입력값이 기준**이고, 주차 위치 사진은 다음 예약자 공유·담당자 대조용(기둥 번호 판독은 입력값과 다를 때만 표시하는 보조 기능). 운행자가 도착누계를 고치면 담당자 화면에 판독값과 함께 표시(BR-24). 영향: §1.3·§2·§3.2·§4·FR-04·05·07·BR-08·18·22·24·§7.4~7.5·§8.3·§11.6·Phase 2·§12·§13·부록 A |

---

## 0. 이 문서를 읽는 Claude Code에게 (작업 규칙)

1. **세션 시작 시 읽는 순서**: `CLAUDE.md` → `docs/progress.md` → 이 문서의 **현재 Phase 절(§12)** → 관련 명세(§3, §5, §6, §7.8).
2. **순서 준수**: §12의 Phase를 순서대로 진행한다. 각 Phase의 **완료 조건(Gate)** 을 모두 통과하기 전에는 다음 Phase로 넘어가지 않는다. Gate 결과는 `docs/progress.md`에 기록한다.
3. **🛑 STOP 표시**: 이 표시가 있는 지점에서는 작업을 멈추고 사람(기업부설연구소 담당자)에게 확인을 받는다. 특히 아래는 어떤 경우에도 임의로 하지 않는다.
   - 실제 그룹웨어 서버에 대한 **쓰기(저장)** 요청
   - 실제 사진(직원 촬영 원본)을 **외부 OCR API**로 전송 (보안성 검토 승인 전)
   - 실제 직원에게 **알림 발송**(메일·문자)
   - **운영** Supabase 프로젝트의 스키마 변경·데이터 삭제, **운영** n8n 워크플로우 활성화·수정
   - 운영 API 키·계정 정보를 코드/커밋/로그/워크플로우 JSON에 기록
4. **TBD 처리 규칙**: `TBD`로 표시된 값은 임의로 확정하지 않는다. **기본값으로 구현하되 설정값/어댑터로 분리**하고, `docs/decisions/`에 ADR로 남긴다.
5. **외부 연동은 반드시 어댑터 또는 계약(contract) 뒤로**: 예약 읽기·장소검색·경로·그룹웨어·저장소·시계(Clock)는 앱의 인터페이스를 통해서만 사용한다. 앱 ↔ n8n 사이는 `packages/contracts`의 Zod 스키마로 정의한 이벤트·내부 API로만 주고받는다. 테스트에서는 실제 외부 호출을 하지 않는다(Fake·Mock 서버·녹화 응답).
6. **업무 규칙은 앱 코드에, n8n에는 두지 않는다**: §6의 BR-xx 규칙·상태 전이·알림 대상 계산·메시지 문구는 `packages/domain`(순수 함수)과 앱 내부 API에 둔다. n8n 워크플로우는 **트리거 → 앱 내부 API 호출 → 외부 API 호출·발송 → 결과 보고**만 한다. n8n Code 노드에 업무 판단 로직을 넣지 않는다(테스트할 수 없기 때문). 규칙 ID를 테스트 이름에 포함한다(예: `BR-01 도착누계는 출발누계보다 작을 수 없다`).
7. **n8n 워크플로우는 코드처럼 관리**: 워크플로우는 JSON으로 `n8n/workflows/`에 커밋하고(자격증명·키 제외), 로컬 n8n에서 계약 테스트를 통과해야 운영에 반영한다. 운영 n8n에서 직접 고친 경우에도 즉시 내보내기(export)해 커밋한다.
8. **확정 주체는 정산 담당자**: OCR·예측으로 채운 값은 GA센터 1팀 정산 담당자가 검토 콘솔에서 확정하기 전까지 그룹웨어에 등록되지 않는다(BR-17). 이 원칙을 깨는 단축 경로를 만들지 않는다.
9. **보직자 입력 최소화**: 보직자 화면에 입력 단계·필수 항목을 추가하려면 사람 승인 후 ADR로 남긴다. 판독 결과 검토를 보직자에게 요구하지 않는다.
10. **최신 문서 확인**: Claude API 요청(§8.3)을 만들기 전에는 `claude-api` 스킬을 로드해 최신 요청 형식을 확인한다. Supabase(@supabase/ssr, RLS, Storage)·n8n(노드, CLI, 실행 데이터 설정)·Vercel 설정도 착수 시 공식 문서로 확인한다. 이 문서의 요금·제한·API 예시는 설계 시점(2026-12) 기준이다.

---

## 1. 배경과 목표

### 1.1 현황 (As-Is) — 당 부서 업무차량 한정

| 역할 | 하는 일 |
|---|---|
| **운행자** (보직자·실무 담당자) | 차량 예약은 보통 **실제 이용할 담당자**가 한다. **보직자는 예약 없이 이용하기도 한다.** 반납 시 **계기판 사진·주차 위치 메모를 개인적으로 챙김**. 주유 영수증은 **실물 제출 없음** |
| **GA센터 1팀 차량 정산 담당자** (일지 작성자) | 그룹웨어 **차량 일지·주유대장 작성**. 도착누계·주차 위치·주유 내역을 얻기 위해 **운행 건마다 보직자에게 확인하거나 연락** |

- 차량은 그룹웨어 **예약시스템 > 차량 예약**에서 예약한다. 일지는 그룹웨어 **차량 일지** 화면에서 등록하며, 주유한 경우 같은 화면의 **주유대장**도 작성한다.
- 운행 정보가 담당자에게 전달되는 **정해진 경로가 없다**.

| 차량 | 대수 | 이용 빈도 | 현재 일지 작성 | 비고 |
|---|---|---|---|---|
| 스타리아 | 2 | 매일 | 담당자가 직접 입력(별도 연락 없음) | 예약 후 이용 |
| 셀토스 | 1 | 주 2~3회 | **이용할 때마다 정산 담당자가 연락** | 보직자 이용, **예약 없이 이용하기도 함** |

- **용량 추정**: 스타리아 2대 × 일 1~2회 × 22일 + 셀토스 월 9~13회 ≈ **월 50~100건**, 사진 2~3장/건 ≈ 월 110~300장.
- **현행 확인·연락 기준값**: 셀토스 이용 건수 ≈ **월 약 9~13건**으로 잡는다(파일럿 전 2주 실측으로 확인).
- 사내 시스템은 모바일에서 **별도 앱**으로 접속 가능. **사내 메신저는 폐쇄망**이라 외부 서비스에서 접근할 수 없다(알림 채널 §8.4).
- 그룹웨어 화면 캡처는 추후 제공 예정(§3은 그때 갱신).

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
- **보직자**: 반납 시 메일 링크나 차량 안 **QR**로 들어와, 차량 공유 앱처럼 **안내대로 사진 2~3장을 찍고 반납 위치(층·구역·번호)를 고르면** 끝(목표 1분, 앱 설치 없음). 사진에서 읽은 도착누계는 반납 직전에 한 번 보고 틀리면 고친다. 일지 항목을 직접 쓰지는 않는다.
- **시스템**: 예약과 자동 매칭, 사진 중앙 보관, OCR API 판독·검증, **미접수 자동 추적·리마인드**, **다음 예약자에게 주차 위치 공유** — 정기·이벤트 작업은 **n8n 워크플로우**가 수행.
- **셀토스(보직자·예약 없는 이용)의 건별 연락을 없애는 것이 1차 목표**이고, 스타리아도 같은 흐름으로 사진·주차 위치를 중앙화한다.
- **정산 담당자**: 연락 대신 **검토 콘솔**에서 사진과 값을 대조해 확정하고 그룹웨어에 등록(입력 도우미 → 연동 고도화). 직접 연락은 "알림 2회에도 미접수"인 예외만.
- 결과물은 **기존 그룹웨어 일지 형식과 100% 호환**(그룹웨어를 대체하지 않는다).
- **개별 프로젝트로 구축**: 사내 서버·사내 OCR 모델에 의존하지 않고, 관리형 클라우드 서비스로 빠르게 구축·운영한다.

### 1.4 비목표 (이번 범위 아님)
- 그룹웨어 자체 수정, 차량 예약 정책 변경
- 사내 서버 설치·운영, **사내 OCR 모델 연계**(장기 과제 → §12 Backlog)
- 차량 단말기(OBD/GPS 트래커) 연동
- 모바일 **예약 생성** 기능, 법인카드 사용내역 대사 → 확장 백로그(§12 Backlog)

### 1.5 설계 원칙
1. **시스템이 챙긴다** — 누락은 사람의 기억이 아니라 운행 상태와 알림이 추적한다.
2. **현장에서 한 번에** — 정보는 차 옆에서 사진으로 남기고, 나중에 다시 묻지 않는다.
3. **보직자 부담 최소** — 보직자는 촬영과 선택만. 익숙한 차량 공유 앱의 반납 순서(확인 → 촬영 → 위치 → 반납)를 따른다. 판독·검토는 시스템과 담당자가 한다.
4. **담당자가 최종 확정** — 자동값은 제안값. 확정은 사진과 대조한 정산 담당자가 한다.
5. **관리형 서비스 + 얇은 워크플로우** — 서버는 직접 운영하지 않는다(호스팅·DB·워크플로우 모두 관리형). 판단은 테스트 가능한 앱 코드, n8n은 연결과 일정만.
6. **교체 가능·수동 경로 상시 확보** — OCR API·알림 채널·그룹웨어 연동 방식이 바뀌거나 n8n이 멈춰도 담당자는 콘솔에서 업무를 끝낼 수 있어야 한다.
7. **최소 수집·최소 전송** — 외부 서비스로는 업무에 필요한 최소 정보만 보낸다. 데이터는 국내 리전 우선, 실데이터 사용은 보안성 검토 후.
8. **계정은 조직 소유** — 클라우드 계정·결제·키는 개인 명의가 아니라 조직 계정(공용 메일)으로 만들고 관리자 2인 이상을 둔다(사람 의존 제거).

---

## 2. 용어집

| 용어 | 정의 |
|---|---|
| 운행자 (보직자·실무 담당자) | 업무 차량을 운행하는 직원. 시스템에서 역할 `DRIVER`. 이 문서에서 '보직자'는 운행자를 대표해 부르는 말로도 쓴다 |
| 예약 없는 이용 | 그룹웨어 예약 없이 차량을 쓴 운행(주로 보직자·셀토스). QR 접수가 유일한 기록이 된다(BR-23) |
| 정산 담당자 | GA센터 1팀 차량 정산 담당자. 일지 작성·확정자. 역할 `STAFF` |
| 기업부설연구소 | 본 시스템의 주관 부서(개발·테스트·운영·연동 협의) |
| 차량 QR | 차량 내부(또는 키 태그)에 부착하는 QR. 차량 코드만 담은 URL(`/v/{vehicleCode}`) |
| 접수 | 보직자가 반납 사진·층·목적지 등을 제출하는 행위. 일지 등록(그룹웨어)과 구분 |
| 대리 접수 | 예약자가 아닌 동승자 등이 접수. 접수자와 예약자를 함께 기록 |
| 검토 콘솔 | 정산 담당자용 PC 웹 화면. 사진·판독값 대조, 확정, 보완 요청, 그룹웨어 등록 |
| 보완 요청 | 담당자가 보직자에게 재촬영 등을 요청하는 기능(알림 발송) |
| 리마인드 | 예약 종료 후 미접수 시 보직자에게 보내는 자동 알림 |
| 입력 도우미 | 그룹웨어 입력 순서대로 값을 정리해 담당자가 복사·붙여넣기(C1) 또는 자동 채우기(C2) 하도록 돕는 기능 |
| Supabase | 관리형 Postgres + 인증(Auth) + 파일 저장(Storage) 서비스. 본 시스템의 DB·로그인·사진 저장소 |
| n8n | 워크플로우 자동화 도구. 본 시스템의 이벤트 처리·정기 작업·외부 API 호출·알림 발송 담당 |
| 워크플로우 (WF-xx) | n8n에 정의한 자동화 단위. 목록은 §7.8 |
| 내부 API | n8n만 호출하는 앱 API(`/api/internal/*`). HMAC 서명으로 보호 |
| 이벤트 | 앱이 n8n에 보내는 알림성 호출(예: `trip.received`). 미전송분은 앱의 이벤트 테이블(outbox)에 남아 재전송 |
| OCR API | 사진에서 값을 추출하는 외부 API. Vision LLM(구조화 추출) 또는 범용 OCR(텍스트 추출 + 규칙 후처리) |
| 서명 URL | 일정 시간(기본 5분)만 유효한 비공개 사진 접근 주소. OCR API가 이 주소로 사진을 직접 가져간다 |
| 예약정보 | 그룹웨어 일지 화면의 드롭다운. 예약 하나를 선택하면 운전자·부서·출발/도착일시·출발누계가 자동 입력됨 |
| 출발누계 (km) | 운행 시작 시점의 누적 주행거리. 그룹웨어가 **직전 일지의 도착누계**를 불러와 자동 입력 |
| 도착누계 (km) | 운행 종료 시점 계기판의 누적 주행거리(ODO) |
| 거리 (km) | 도착누계 − 출발누계 (그룹웨어 자동 계산) |
| 주차 | 반납 위치 텍스트. 형식 `{주차장명} {층} {구역}-{번호}` 예: `OO주차장 B2 A-04`. **운행자가 반납 화면에서 직접 고르고 입력한 값** |
| 기지(Home lot) | 차량별로 고정된 주차장. 출발지이자 기본 복귀지 |
| 반납 위치 선택 | 반납 화면의 위치 단계. 주차장(기지 기본·다른 곳 직접 입력) → 층 버튼(주차장 프로필의 층 목록) → 구역 버튼(프로필의 구역 목록, 간단한 배치도 형태) → 기둥 번호 숫자 입력(선택) |
| 기둥 번호 | 주차장 기둥에 표기된 구역·번호 코드. 예: `A-04`. **층이 함께 표기되지 않는 경우가 많다**. 운행자가 구역(A)을 고르고 번호(04)를 입력한다 |
| 반납 전 확인 | 반납 첫 단계의 체크 목록(소지품, 전조등·실내등, 창문·문 잠금, 키 반납)과 '오늘 주유했어요' 선택. 일지 값은 아니며, 반납 흐름의 시작점 |
| 가이드 촬영 | 종류별(계기판 → 주차 위치 → 영수증) 전체 화면 카메라. 촬영 틀·안내 문구, 촬영 직후 밝기·흔들림 확인과 미리보기(다시 찍기 / 사용하기) |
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
| 10 | 도착누계(km) | 텍스트(수기) | 정수 | **계기판 사진 판독 → 운행자 확인(필요 시 수정) → 담당자 확정** |
| 11 | 거리 | 자동 계산 | 도착누계 − 출발누계 | 그룹웨어 자동 (시스템도 동일 계산해 검증) |
| 12 | 주차 | 텍스트 | 예: `OO주차장 B2 A-04` | **운행자 선택·입력**: 주차장(기지 기본) + 층(선택) + 구역(선택) + 기둥 번호(입력). 사진은 공유·대조용 |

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
- **To-Be**: 접수된 계기판·주차·영수증 사진을 그룹웨어 첨부에도 올린다(C1: 담당자가 일괄 다운로드 후 첨부, C2/A: 자동 첨부 가능 여부 검증).

### 3.5 화면·현황 확보 시 반드시 확인할 항목 (체크리스트)
- [ ] **정산 담당자가 타인(보직자) 예약의 일지를 작성하는 화면 흐름** — 예약정보 드롭다운에 담당자 기준으로 어떤 예약이 보이는가
- [ ] 예약정보 드롭다운의 옵션 라벨 형식, 노출 범위(최근 몇 건?)
- [ ] 예약 화면에 사용목적·목적지 입력란이 있는가(있으면 보직자 입력 생략)
- [ ] 사용목적 옵션 전체 목록, 지불방법 옵션 목록
- [ ] 필수 입력 항목과 검증 메시지
- [ ] 경유지 복수 입력 방식, 주유금액 입력 형식(콤마, '원')
- [ ] 사진 첨부 제한(개수, MB, 확장자)
- [ ] 저장 후 수정/삭제 가능 여부, 일지 등록 기한
- [ ] 그룹웨어 로그인 방식(SSO 여부), **예약 목록 내보내기(엑셀·CSV) 기능 여부**
- [ ] **그룹웨어에 사외(인터넷)에서 접근할 수 있는가, 공식 API가 있는가** — 외부 호스팅 앱이 직접 연동할 수 있는지(§9)
- [ ] 직전 일지 미등록 시 출발누계가 어떻게 표시되는지
- [ ] **예약 없이 이용한 운행의 일지 처리 방법** — 사후 예약 생성이 가능한지, 예약정보 없이 일지를 쓸 수 있는지

---

## 4. To-Be 업무 시나리오

### 4.1 기본 흐름 (Happy path)
```
[예약]  운행자(보통 실제 이용할 담당자)가 그룹웨어에서 차량 예약 — 보직자는 예약 없이 쓰기도 함(→ 4.3)
        → 시스템: 예약 가져오기(ReservationSource — 담당자 CSV 업로드 / 담당자 PC 확장 / API)
[운행]  보직자: 입력 없음
[반납]  보직자: 메일 링크 또는 차량 안 QR → '이용 중인 차량' 카드("셀토스 12가3456 · 09:00–13:30 · 종료 12분 지남") → [반납하기]
          ① 반납 전 확인: 소지품·전조등·창문/문·키 체크 + '오늘 주유했어요' 선택
          ② 가이드 촬영: 계기판(필수) → 주차 위치(필수, 차와 기둥 번호가 함께) → 영수증(주유 시)
             장마다 밝기·흔들림 확인 → 미리보기 [다시 찍기 / 사용하기]. 계기판은 읽은 누계를 바로 보여 줌(가능할 때)
          ③ 반납 위치: 주차장(기지 기본) · 층 · 구역 선택, 기둥 번호 입력(선택) — 사진 판독값으로 채우지 않음
          ④ 운행 정보 확인: 출발→도착누계·거리, 주유, 반납 위치 요약(수정 가능) + 사용목적·목적지(예약값 기본)
          → [반납하기] 확인 시트 → "반납 완료" 화면(이용 내역 · 다음 예약자 공유됨 · 연락 없음 안내)
        앱: 사진은 Supabase Storage에 저장, 이벤트 trip.received → n8n
        n8n WF-01: OCR API 판독(계기판·영수증, 주차 사진은 대조용 선택) → 앱이 정규화·검증 → 검토 대기 / 다음 예약자에게 반납 위치·사진 공유
[누락]  n8n WF-03(30분 주기): 예약 종료 +30분 이후 미접수 → 운행자 1차 메일(접수 링크)  ※ 예약 건만
        익영업일 09:00 미접수 → 2차 메일 → 담당자 콘솔 '미접수' 목록 표시
        예약 없는 이용은 접수가 없으면 알 수 없으므로, 다음 접수 때 누계 공백으로 감지(BR-23)
[검토]  정산 담당자: 콘솔에서 사진 ↔ 판독값·경고 대조 → 수정·확정 또는 [보완 요청](n8n WF-02 알림)
[등록]  입력 도우미(C1 복사 / C2 자동 채우기) 또는 연동(A)으로 그룹웨어 등록 → 등록 완료
```

### 4.2 주유 흐름
운행 중 주유 → 그 자리에서 QR(또는 접수 링크)로 [영수증만 등록] 하거나, 반납 접수 때 함께 촬영. **영수증 실물은 제출하지 않으므로 영수증 사진이 유일한 증빙**이다 — 접수 즉시 중앙 보관하고, 그룹웨어 일지에 첨부해 원본으로 남긴다. 영수증 누락은 정산 담당자가 법인카드 사용내역과 대조할 때 확인한다(자동 대사는 Backlog).

### 4.3 예외 흐름
| 상황 | 처리 |
|---|---|
| 계기판 판독 실패·불확실 | 값을 비워 두고 콘솔에서 사진 강조 → 담당자가 사진 보고 입력. 사진이 흐리면 [보완 요청] |
| 기둥 번호를 모름 | 번호는 비워 두고 층·구역만으로 반납 가능. 사진이 함께 공유되므로 다음 예약자가 찾을 수 있다 |
| 입력한 위치와 사진이 달라 보임 | 대조 기능이 사진 속 기둥·층 표기를 읽었고 입력값과 다르면 콘솔에 '위치 사진 대조' 표시(BR-08). **값은 운행자 입력을 유지**하고, 담당자가 사진을 보고 판단하거나 [보완 요청: 주차 위치 다시 확인] |
| 사진에서 읽은 도착누계가 틀림 | 운행자가 반납 직전 '운행 정보 확인'에서 고친다 → 콘솔에 '누계 직접 수정' 표시와 판독값 병기(BR-24) |
| 반납 도중 앱을 닫음 | 진행 상태(체크·사진·선택값)를 기기에 보관, 홈의 [반납 이어서 하기]로 이어서 진행 |
| OCR API 장애·한도 초과 | 판독 없이 검토 대기로 전환(담당자 입력). WF-03이 재시도. 업무 흐름은 멈추지 않음 |
| n8n 장애 | 접수·검토·확정·등록(C1)은 앱만으로 동작. 알림·판독·위치 공유만 지연되고, 미전송 이벤트는 복구 후 재처리(§7.8) |
| 지하주차장 통신 불가 | 사진·선택값을 기기에 임시 보관(IndexedDB), 통신 복구 시 자동 업로드 |
| 알림 2회 후에도 미접수 | 담당자 '미접수' 목록 → 예외에 한해 직접 연락, 또는 담당자 직접 처리(사유 기록) |
| 예약자가 아닌 사람이 QR 스캔 | 대리 접수로 진행, 접수자·예약자 모두 기록 |
| **예약 없이 이용**(주로 보직자·셀토스) | QR → [예약 없이 이용] → 시작 시각(30분 단위) 1탭 + 사용목적·목적지 → 반납 흐름(확인 → 촬영 → 위치 → 반납)과 같음. 콘솔에 '예약 없음' 배지, 담당자 확인 대상. 그룹웨어 일지 처리 방법(사후 예약 등)은 **TBD** |
| 예약 없이 이용하고 접수도 안 함 | 시스템이 알 수 없으므로 **다음 접수의 판독 거리**가 시간·예상 거리 기준을 넘으면 '미기록 운행 의심'으로 표시(BR-23) → 담당자가 확인 |
| 같은 차량 직전 운행 미확정 | 확정 순서 경고(BR-15) — 직전 운행부터 처리 유도 |
| 그룹웨어 자동 등록 실패 | 재시도 → 최종 실패 시 입력 도우미로 등록 후 [등록 완료] 표시 |
| 예약 취소·미운행 | 보직자 [미운행] 1탭 또는 담당자 처리 → 리마인드 중단 |

---

## 5. 기능 요구사항 (FR)

| ID | 기능 | 수용 기준 (요약) |
|---|---|---|
| FR-01 | 인증 | **Supabase Auth**. 사전 등록된 사용자만 로그인(가입 비활성화). 보직자: QR 진입 후 **최초 1회** 회사 메일 OTP(6자리) 인증, 이후 기기 기억(장기 세션). 담당자: 같은 방식 + `STAFF` 역할. 사내 SSO 연동은 회사 IdP 지원 여부 확인 후(**TBD**). Phase 0~1은 테스트용 로그인 우회(`APP_ENV=test` 한정) |
| FR-02 | 예약 가져오기 | `ReservationSource` 어댑터: `csv`(담당자가 그룹웨어 예약 목록을 콘솔에 업로드) \| `extension`(담당자 PC 확장이 그룹웨어 예약 목록을 읽어 전송, Phase 7) \| `api`(그룹웨어 API가 사외에서 접근 가능할 때) \| `fake`. 키 기준 upsert, 취소된 예약 반영 |
| FR-03 | 차량 QR 진입 | `/v/{vehicleCode}` → 현재 시각 기준 진행 중/직전 종료 예약 자동 매칭. 후보 복수면 선택, 없으면 '예약 없음' 접수. 차량 현재 주차 위치 표시. 매칭 예약이 없으면 **[예약 없이 이용]**(시작 시각 30분 단위 1탭, BR-23) |
| FR-04 | 반납 흐름 · 가이드 촬영 | 차량 공유 앱식 단계(반납 전 확인 → 촬영 → 위치 → 운행 정보 확인 → 반납, 진행 바 표시, 중간 이탈 시 이어하기). 촬영은 계기판(필수) → 주차 위치(필수, 차와 기둥 번호가 함께) → 영수증(주유 시 — 실물 제출이 없어 사진이 유일한 증빙) 순서의 전체 화면 카메라(`getUserMedia`, 미지원 시 `capture="environment"`) 및 앨범 선택, 촬영 틀·안내 문구, 촬영 직후 밝기·흔들림 검사와 미리보기([다시 찍기]/[사용하기]), **클라이언트에서 축소·재인코딩(EXIF·GPS 제거, 촬영시각은 먼저 추출해 별도 전송)** → 앱이 발급한 **서명 업로드 URL**로 Supabase Storage(비공개 버킷)에 업로드, 오프라인 큐 |
| FR-05 | 반납 위치 선택·입력 | 주차장(기지 기본, [다른 곳]은 직접 입력) · 층(주차장 프로필 층 목록 버튼, **필수**) · 구역(프로필 구역 목록, 배치도형 버튼, **필수**) · 기둥 번호(숫자 키패드, 선택). **사진 판독값으로 미리 채우지 않는다**(직전 값은 강조만). 화면 상단에 '다음 예약자에게 이렇게 보여요' 미리보기(위치 텍스트 + 주차 위치 사진) |
| FR-06 | 운행 정보 확인 · 사용목적·목적지 | 반납 직전 요약: 출발누계(직전 운행) → 도착누계(사진 판독, **운행자 수정 가능**, BR-24)·거리, 주유(영수증 판독, 다시 찍기), 반납 위치(변경). 사용목적·목적지는 예약에 있으면 자동 표시(수정 가능), 없으면 최근값 칩 + 장소 검색. 경유지는 선택(최대 5개). [반납하기] → 확인 시트 |
| FR-07 | 반납 완료 | 반납 내역 영수증형 요약(이용 시간·주행·반납 위치·주유·사진 썸네일), "담당자가 확인 후 등록 · 따로 연락하지 않음" 안내, 다음 예약자 공유 안내, [예약 없이 이용한 운행 추가]. 접수 트랜잭션에서 이벤트 `trip.received`를 outbox에 기록 후 n8n으로 전송 |
| FR-08 | 사진 판독 | n8n **WF-01**이 앱에서 판독 작업(서명 URL + 공급자 요청 본문)을 받아 **OCR API** 호출 → 원응답을 앱에 제출 → 앱이 공급자별 정규화 + Zod 검증 + BR 검증 후 저장. 공급자·모델·프롬프트/규칙 버전·지연·추정 비용 기록. 모든 사진 처리(성공·실패) 또는 시간 초과 시 `REVIEW` |
| FR-09 | 누락 추적·리마인드 | **예약 건 대상.** n8n **WF-03**(평일 30분 주기)이 앱 `/api/internal/tick` 호출 → 앱이 시간 기반 상태 갱신과 발송 대상·문구 계산(BR-21) → n8n이 발송 후 결과 보고. 콘솔 미접수 현황판은 n8n과 무관하게 앱이 계산 |
| FR-10 | 주차 위치 공유 | 반납 즉시 앱이 공유 대상·문구를 만들고 WF-01이 다음 예약자에게 발송(BR-22, 판독 완료를 기다리지 않음 — 위치는 운행자 입력값). QR 페이지·'주차 위치' 탭에 '현재 차량 위치'(위치 텍스트 + 주차 위치 사진) 표시 |
| FR-11 | 담당자 검토 콘솔 | 목록(상태 필터: 미접수·판독 중·검토 대기·보완 요청·확정·등록 완료, 차량·기간 필터), 상세(사진 확대·회전, 값·출처 배지·경고, 출발누계·예상 거리 참고값), 수정·확정, 보완 요청(사유 → WF-02 알림), 확정 취소(등록 전), 예약 CSV 업로드 |
| FR-12 | 그룹웨어 등록 | `GroupwareGateway`. C1: 그룹웨어 입력 순서대로 정리된 값 + 필드별 복사 + 사진 일괄 다운로드 → 담당자 [등록 완료]. C2/A는 §9. 멱등(BR-14) |
| FR-13 | 예상 거리 | 목적지 확정 시 앱 서버에서 경로 거리 계산 → 콘솔 참고값·편차 경고(BR-04). 실패해도 흐름에 영향 없음 |
| FR-14 | 관리 | 차량(QR 발급·인쇄용 PDF), 주차장 프로필(층 목록·구역 목록·배치도 배치·기둥 번호 규칙), 사용목적 옵션, 리마인드 정책, 사용자·역할, **외부 연동 상태(n8n 마지막 실행·미전송 이벤트·OCR 호출 수·추정 비용)** |
| FR-15 | 리포트 | 월간 지표: 접수율·접수 소요시간, 리마인드 발송 수, 등록 리드타임, 담당자 처리 시간, 판독값 수정률(§12 KPI) |

**비기능 요구사항 (NFR)**
- 보직자: [반납하기] → 반납 완료 **1분 이내**(사진 3장 기준, 체크 4개 포함), 폭 360px, 한 손 조작, 터치 영역 ≥ 44px, 주요 버튼은 화면 하단 고정, 한국어 UI
- 담당자: 1건 확정~등록 **1분 이내**(C1 기준), 데스크톱 1366px 이상
- 이미지: 클라이언트에서 긴 변 2048px·JPEG 품질 0.85로 축소·재인코딩 후 업로드
- **판독 지연**: 접수 후 검토 대기 전환까지 p95 2분 이내(OCR API 정상 시)
- **리마인드 정밀도**: 스케줄 주기(기본 30분)만큼 늦을 수 있음 — 종료 +30분 알림은 실제로 +30~60분 사이 발송
- **n8n 실행량**: 월 실행 횟수를 FR-14에 표시하고, 요금제 한도의 80% 도달 시 관리자 알림(§8.6)
- 외부 서비스·n8n 장애 시에도 수동 경로(콘솔 + C1)로 업무 완료 가능
- 알림: 야간(`QUIET_HOURS`, 기본 21:00~08:00) 발송 금지, 같은 운행 최대 2회
- 로그·n8n 실행 기록에 개인정보·API 키·이미지 원본 미기록(마스킹, 성공 실행 데이터 미저장 — §10)

---

## 6. 업무 규칙 (BR) — 모두 단위 테스트 대상

| ID | 규칙 | 위반 시 |
|---|---|---|
| BR-01 | 도착누계 ≥ 출발누계 | **확정 불가**(오류) |
| BR-02 | 거리 = 도착누계 − 출발누계 (정수 km) | — |
| BR-03 | 거리 ≤ 예약시간(h) × `MAX_KM_PER_HOUR`(기본 100) 그리고 ≤ `MAX_KM_PER_TRIP`(기본 1,000) | 경고 + 담당자 사유 입력 |
| BR-04 | 예상 거리가 있을 때: \|판독 거리 − 예상 거리\| > max(`DEV_ABS_KM`=20, 예상 거리 × `DEV_RATIO`=0.3) | 경고(담당자 재확인 체크) |
| BR-05 | 판독 결과가 null 또는 신뢰도 `low`, 또는 판독 실패 | 자동으로 채우지 않음 — 담당자가 사진 보고 입력 |
| BR-06 | 예상 도착누계 = 출발누계 + round(경로거리km × 보정계수) (보정계수 기본 1.0, 차량별 설정) | — |
| BR-07 | 경로 = 기지 → 경유지(입력 순서, 최대 5개) → 목적지 → 기지(왕복일 때) | 경유지 입력 제한 |
| BR-08 | 주차 = `{주차장명} {층} {구역}-{번호}` (번호 없으면 `{구역}`). **값은 운행자 입력이 기준**: 층·구역은 주차장 프로필 목록 중 하나(**필수**), 번호는 숫자 1~3자리(선택), 합친 값은 `pillarPattern` 통과. 기지가 아닌 곳은 자유 텍스트. 주차 위치 사진에서 기둥·층 표기를 읽은 경우(보조 대조, 선택 기능)에만 입력값과 비교해 다르면 표시 — **판독값으로 덮어쓰지 않는다** | 불일치 시 '위치 사진 대조' 표시(담당자 확인) |
| BR-09 | 주유일시 → 날짜 `YYYY-MM-DD`, 시 `00`~`23`, 분 `00`~`59` (0 채움) | — |
| BR-10 | 주유일시가 [예약 시작 − 1h, 예약 종료 + 2h] 밖 | 경고 |
| BR-11 | 주유금액: 정수(원), 0 < 금액 ≤ `MAX_FUEL_WON`(기본 300,000) | 범위 밖 오류/경고 |
| BR-12 | 영수증 유종 ≠ 차량 유종 | 경고(오주유 의심 또는 판독 오류) |
| BR-13 | 지불방법 기본 `법인카드`; 카드 끝 4자리가 등록 법인카드 목록에 없음(목록 있을 때만) | 경고 |
| BR-14 | 예약당 일지 1건 (멱등키 = 예약 키). 같은 영수증 승인번호 재사용 금지 | 차단 |
| BR-15 | **같은 차량은 운행 순서대로 확정**: 직전 운행이 미확정·미등록이면 다음 운행 확정 시 경고(출발누계 미확정) | 경고 + 직전 운행 바로가기 |
| BR-16 | 사진 촬영시각(클라이언트가 EXIF에서 추출해 전송)이 있고, 예약 시간대 ±12h 밖 | 경고(지난 사진 재사용 의심) |
| BR-17 | **담당자 확정 전 그룹웨어 등록 금지**. 판독 원값·예상값·확정값·확정자를 모두 감사로그 | 차단 |
| BR-18 | **반납 요건**: 반납 전 확인 4개 체크 + 계기판 사진 + 주차 위치 사진 + 층·구역 선택(기지 주차장일 때) + 주유 선택 시 영수증 사진. 예외: '사진 없음' 사유 선택 시 반납 허용(담당자 확인 대상) | 반납 불가 |
| BR-19 | 사용목적은 그룹웨어 옵션 목록 중 하나 | 선택 강제 |
| BR-20 | 영수증이 취소 영수증이면 주유 등록 불가 | 오류 |
| BR-21 | **리마인드**: 예약 종료 + `REMIND_1_MIN`(30분) 이후 첫 점검 때 1차, 익영업일 `REMIND_2_AT`(09:00) 이후 첫 점검 때 2차, 이후 담당자 미접수 목록. `QUIET_HOURS` 중에는 다음 허용 시각으로 연기. 접수·미운행 처리 즉시 남은 알림 취소. 같은 알림은 한 번만(멱등키 = tripId + 종류) | — |
| BR-22 | **위치 공유 범위**: 같은 차량의 다음 예약자에게만, 위치 텍스트·주차 위치 사진 링크만(계기판·영수증 사진·주유 정보 제외). 다음 예약 시작 전 `SHARE_BEFORE_MIN`(60분) 이내면 즉시, 아니면 그 시각 이후 첫 점검 때 발송 | — |
| BR-23 | **예약 없는 이용**: 예약 없이 접수하면 운행 시작 시각(30분 단위 선택)·목적지 필수, '예약 없음' 배지로 담당자 확인 대상. 또한 판독 거리가 BR-03(시간 상한) 또는 BR-04(예상 거리 편차)를 넘으면 '**미기록 운행 의심**'(직전 확정 이후 접수 없이 운행된 건이 섞였을 가능성) 표시 | 담당자 확인 |
| BR-24 | **운행자 수정**: 운행자가 반납 직전 도착누계(또는 주유 값)를 판독값과 다르게 고치면 수정값을 접수값으로 쓰고 판독값을 함께 저장, '누계 직접 수정' 표시. 수정값도 BR-01·03·04를 그대로 적용 | 담당자 확인 표시 |

> 수치형 기준값(`MAX_KM_PER_HOUR`, `REMIND_1_MIN` 등)은 모두 설정 파일(`config/rules.ts`)로 분리하고, 파일럿 결과로 조정한다. **이 규칙들은 n8n이 아니라 `packages/domain`에서 판단한다**(§0-6).

---

## 7. 시스템 아키텍처

### 7.1 구성도
```mermaid
flowchart LR
  subgraph Phone[보직자 휴대폰]
    PWA[모바일 웹 PWA<br/>QR·메일 링크 진입 · 반납 흐름<br/>가이드 촬영 · 위치 선택<br/>오프라인 임시보관]
  end
  subgraph Office[정산 담당자 PC · 사내망]
    CON[검토 콘솔<br/>대조·확정·보완 요청]
    EXT[입력 도우미 확장 C2<br/>Phase 7]
    GW[사내 그룹웨어<br/>차량 예약·일지·주유대장]
  end
  subgraph Host[웹 호스팅 - Vercel]
    APP[Next.js 앱<br/>화면 + API + 업무 규칙<br/>packages/domain]
  end
  subgraph SB[Supabase - 서울 리전]
    AUTH[Auth<br/>메일 OTP]
    DB[(Postgres<br/>+ RLS)]
    ST[(Storage<br/>비공개 버킷)]
  end
  subgraph N8N[n8n - 워크플로우]
    WF[WF-01 접수 후처리<br/>WF-02 보완 요청 알림<br/>WF-03 정기 점검 30분<br/>WF-04 담당자 일일 요약<br/>WF-05 보관 기간 정리]
  end
  OCR[OCR API<br/>Vision LLM / 범용 OCR]
  NOTI[알림 채널<br/>회사 메일 SMTP / SMS 선택]
  MAP[Kakao Local<br/>경로 API]

  PWA -->|로그인| AUTH
  PWA -->|서명 URL 업로드| ST
  PWA --> APP
  CON --> APP
  APP --> DB & ST
  APP -->|이벤트 웹훅 · HMAC| WF
  WF -->|내부 API · HMAC| APP
  WF -->|서명 URL + 요청 본문| OCR
  OCR -.->|사진 직접 조회| ST
  WF --> NOTI
  APP --> MAP
  EXT -->|확정값 조회 · 예약 목록 전송| APP
  EXT -->|값 채우기| GW
  CON -.->|C1 복사·붙여넣기| GW
```
- **역할 분담**: 앱(Next.js) = 화면·API·업무 규칙·상태 전이·메시지 문구 / Supabase = 데이터·로그인·사진 / n8n = 이벤트 처리·정기 실행·외부 API 호출·발송·재시도 / OCR API = 값 추출.
- **사진 경로**: 휴대폰 → Storage(직접 업로드) → OCR API(서명 URL로 직접 조회). 사진 본문은 앱 서버와 n8n을 거치지 않는다(URL 입력을 지원하지 않는 공급자만 n8n이 내려받아 전달 — §8.3).
- **그룹웨어 경로**: 외부 호스팅 앱은 사내망 그룹웨어에 직접 접근하지 않는다(접근 가능 여부 **TBD**). 그룹웨어와의 접점은 **담당자 PC**(C1 복사, C2 확장)다(§9).

### 7.2 기술 스택 (기본값 — 기업부설연구소 표준이 있으면 그것을 따르고 ADR로 기록)
| 영역 | 기본 선택 | 이유·유의사항 |
|---|---|---|
| 언어/런타임 | TypeScript (strict), Node.js 22 LTS | 앱·도메인·확장·Mock을 한 언어로 |
| 패키지 관리 | pnpm workspaces | 모노레포 |
| 웹 | Next.js (App Router) + React + Tailwind CSS. `/m/*` 보직자(PWA), `/console/*` 담당자, `/api/*` | 한 앱에서 두 화면·API 제공 |
| **웹 호스팅** | **Vercel Pro** (함수 리전은 서울 등 가까운 리전으로 설정) | Hobby 플랜은 **비상업적 개인 용도 전용**이라 회사 업무에 쓸 수 없음. 대안: Cloudflare·Netlify 등(약관·요금 확인 후 ADR) |
| **DB·인증·저장소** | **Supabase** (Postgres + Auth + Storage, **서울 리전**) | 마이그레이션은 Supabase CLI SQL, 타입은 `supabase gen types`. 서버 세션은 `@supabase/ssr`. Free 플랜은 **7일 비활성 시 일시정지** → 운영은 Pro |
| **워크플로우** | **n8n** — 1차 파일럿 n8n Cloud Starter, 요건에 따라 Pro 또는 자체 호스팅(D8) | Cloud는 EU(프랑크푸르트) 저장 안내, 월 실행 횟수 한도. 자체 호스팅(Community Edition)은 사내 업무용 무료(Sustainable Use License) |
| **OCR API** | Vision LLM(Claude API) 기본 후보 + 범용 OCR(Google Cloud Vision 등) 비교 — Phase 5 평가로 결정(D4) | §8.3 |
| 메일 발송 | 트랜잭션 메일 SMTP(서비스 또는 회사 릴레이) — Supabase Auth OTP와 n8n 알림이 함께 사용 | Supabase 기본 메일은 테스트용 제한이 있으므로 운영은 사용자 SMTP 설정(착수 시 확인) |
| 스키마 검증 | Zod (`packages/contracts`, `packages/domain`) | 앱 API·n8n 계약·판독 결과 스키마 공유 |
| 테스트 | Vitest(단위·통합), Playwright(E2E), pgTAP 또는 SQL 테스트(RLS), MSW(HTTP 모킹) | |
| 로컬 스택 | Docker: `supabase start`(로컬 Supabase) + `docker compose`(n8n, Mailpit, Mock OCR, Mock 그룹웨어) | 실제 클라우드 없이 전체 흐름 재현 |
| Mock 그룹웨어 | Hono + 서버 렌더링 HTML | 실제 폼 구조 모사(확장·E2E용) |
| 입력 도우미 확장(C2) | Chrome/Edge 확장(Manifest V3) | 담당자 브라우저에서 담당자 세션으로 채우기 |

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
│  │  ├─ contracts.md             # 앱 ↔ n8n 이벤트·내부 API (§7.7, §7.8)
│  │  └─ workflows.md             # n8n 워크플로우 명세 (§7.8, 부록 D)
│  ├─ decisions/                  # ADR-0001-tech-stack.md ...
│  └─ screenshots/                # 그룹웨어 화면 캡처
├─ apps/
│  ├─ web/                        # Next.js: 보직자(/m) + 담당자 콘솔(/console) + API(/api, /api/internal)
│  ├─ mock-groupware/             # 그룹웨어 모사 서버 (하네스)
│  ├─ mock-ocr/                   # OCR API 모사 서버 — 공급자별 응답 형식 재현, fixture 응답·장애 주입
│  └─ gw-assist-extension/        # (Phase 7) 입력 도우미 확장 C2 + 예약 목록 읽기
├─ packages/
│  ├─ domain/                     # 엔티티·상태머신·BR 규칙·포매터·리마인드/공유 정책·메시지 문구 (순수 TS)
│  ├─ contracts/                  # 앱 ↔ n8n 이벤트·내부 API Zod 스키마, HMAC 서명 유틸
│  ├─ ocr/                        # 공급자별 요청 본문 생성(프롬프트·스키마 버전) + 원응답 정규화 + 규칙 후처리(부록 A)
│  ├─ adapters/                   # ReservationSource·Place·Route·Storage·Clock·Gateway 인터페이스 + Fake + 실구현
│  └─ test-fixtures/              # 시드 데이터·녹화 응답·합성 이미지
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/                 # 테이블·RLS·Storage 정책 (SQL)
│  ├─ seed.sql
│  └─ tests/                      # RLS·정책 테스트
├─ n8n/
│  ├─ workflows/                  # WF-xx JSON (자격증명·키 제외, 커밋 대상)
│  ├─ credentials.example.json    # 로컬용 자격증명 형식 예시(값 없음)
│  └─ README.md                   # 가져오기·내보내기·활성화 절차
├─ docker-compose.yml             # 로컬: n8n, mailpit, mock-ocr, mock-groupware
├─ evals/
│  ├─ ocr/{odometer,parking,receipt}/
│  │  ├─ synthetic/               # 커밋 가능 (합성 이미지)
│  │  └─ private/                 # 실사진 — git 제외, 접근 통제
│  └─ run-eval.ts
├─ e2e/                           # Playwright 시나리오 (mobile/, console/, workflows/)
├─ config/rules.ts                # BR 기준값
├─ .claude/                       # settings.json, commands/, agents/
└─ .github/workflows/ci.yml       # (또는 사내 CI)
```

### 7.4 인터페이스 (요지 — 실제 시그니처는 `docs/spec/*.md`에서 확정)
```ts
// 공통
export type LatLng = { lat: number; lng: number };
export type Confidence = 'high' | 'medium' | 'low';
export type UserRef = { id: string; gwUserId?: string };

// 예약 읽기 (읽기 전용)
export interface ReservationSource {
  readonly name: 'csv' | 'extension' | 'api' | 'fake';
  parse(input: unknown): Promise<SyncedReservation[]>; // csv 파일·확장 전송 본문·API 응답을 공통 형식으로
}
export type SyncedReservation = {
  key: string; plateNo: string; holder: { gwUserId: string; name: string; dept: string };
  start: Date; end: Date; purpose?: string; destination?: string; cancelled?: boolean;
};

// 장소 검색 / 자동차 경로 거리 (앱 서버에서 호출)
export interface PlaceSearchProvider { search(query: string, opts?: { near?: LatLng; size?: number }): Promise<Place[]> }
export type Place = { providerId: string; name: string; address: string; lat: number; lng: number };
export interface RouteProvider {
  readonly name: 'kakao-mobility' | 'naver-directions' | 'fake';
  drivingDistance(input: { origin: LatLng; destination: LatLng; waypoints: LatLng[] }):
    Promise<{ distanceMeters: number; durationSeconds: number }>;
}

// OCR — 호출은 n8n, 요청 본문 생성·정규화는 앱(packages/ocr)
export type OcrKind = 'odometer' | 'parking' | 'receipt';
export type OcrProviderName = 'claude-vision' | 'google-vision' | 'clova' | 'mock';
export interface OcrRequestBuilder {           // n8n이 그대로 전송할 요청을 만든다 (키는 n8n 자격증명에서 주입)
  build(kind: OcrKind, imageUrl: string, ctx: { lot?: ParkingLotProfile }):
    { provider: OcrProviderName; url: string; body: unknown; promptVersion: string };
}
export interface OcrNormalizer {               // 공급자 원응답 → 부록 A.2 스키마
  normalize(kind: OcrKind, raw: unknown, ctx: { startOdometerKm?: number; lot?: ParkingLotProfile }):
    OdometerResult | ParkingResult | ReceiptResult;
}

// 저장소 (Supabase Storage)
export interface StorageAdapter {
  createUploadUrl(key: string): Promise<{ url: string; token: string }>;
  createReadUrl(key: string, ttlSec: number): Promise<string>;   // 기본 300초
  remove(keys: string[]): Promise<void>;
}

// 시계 (테스트에서 고정·이동)
export interface Clock { now(): Date }

// 그룹웨어 (작성 주체 = 정산 담당자)
export interface GroupwareGateway {
  readonly mode: 'mock' | 'assist' | 'extension' | 'api';
  getTripLogDefaults(actor: UserRef, reservationKey: string): Promise<GwTripLogDefaults>;
  listPurposeOptions(): Promise<string[]>;
  submitTripLog(actor: UserRef, payload: GwTripLogPayload): Promise<GwSubmitResult>; // assist·extension은 'MANUAL_REQUIRED'
  findSubmittedLog(reservationKey: string): Promise<GwSubmittedLog | null>;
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
- **알림 발송은 앱 인터페이스가 아니라 n8n(WF-90 하위 워크플로우)** 이 한다. 앱은 발송 대상과 문구(`NotificationRequest`)만 만든다 — 문구·대상 계산은 단위 테스트 대상.
- **모든 인터페이스는 Phase 0에서 Fake 구현을 먼저 만든다.** n8n 쪽은 로컬 n8n + Mock OCR + Mailpit으로 대체한다.

### 7.5 데이터 모델 (요지 — Supabase Postgres, 모든 테이블 RLS 활성화)
| 테이블 | 주요 필드 |
|---|---|
| profiles | id(= auth.users.id), employee_no, name, dept, title(직위), gw_user_id, role(DRIVER/STAFF/ADMIN), notify_channel, notify_address(마스킹 표시) |
| vehicles | id, plate_no, model, fuel_type(GASOLINE/DIESEL/LPG/HYBRID/EV), home_lot_id, qr_code(추측 불가 난수), distance_factor(기본 1.0), last_parking_text, active |
| parking_lots | id, name(예: `OO주차장`), lat, lng, floors(text[], 예 `{B3,B2,B1,1F}`), zones(text[], 예 `{A,B,C,D,E,F}`), zone_layout(jsonb, 배치도 버튼 배치·표지 예 '출입 램프'·'엘리베이터'), floor_aliases(jsonb, 예 `{"지하2층":"B2"}`), pillar_pattern(정규식, 예 `^[A-F]-\d{2}$`), display_format |
| reservations | id, key, vehicle_id, holder_id, start_at, end_at, purpose?, destination?, cancelled, source, imported_at |
| trips | id, reservation_id, status, intake_by(접수자), is_proxy, intake_at, purpose, destination(name, lat, lng), waypoints(jsonb), round_trip, start_odometer_km, est_distance_km, ocr_arrival_km, rider_arrival_km(운행자 수정값, BR-24), final_arrival_km, parking_lot_text, floor, zone, spot_no(운행자 입력), ocr_floor?, ocr_pillar?(대조용), parking_check(MATCH/MISMATCH/UNREAD), parking_text, return_checklist(jsonb), confirmed_by, confirmed_at, registered_at, no_photo_reason? |
| fuel_records | id, trip_id, fueled_at, amount_won, liters, unit_price_won, fuel_type, station_name, card_last4, approval_no(unique), payment, source(OCR/STAFF) |
| photos | id, trip_id, kind, storage_key, sha256, taken_at(클라이언트 추출), width, height, uploaded_at, delete_after |
| ocr_runs | id, photo_id, provider, model, prompt_version(또는 rules_version), status(OK/ERROR/TIMEOUT), parsed(jsonb), confidence, latency_ms, est_cost_usd, error_code |
| route_estimates | id, trip_id, provider, distance_meters, duration_seconds, created_at (외부 응답 원문 저장 금지 — §8.1) |
| notifications | id, trip_id?, kind(REMIND_1/REMIND_2/NEEDS_INFO/PARKING_SHARE/STAFF_DIGEST), to_user_id, due_at, sent_at, cancelled_at, channel, message_id, idempotency_key(unique) |
| outbound_events | id, type(`trip.received`/`trip.needs_info`), payload(jsonb), status(PENDING/SENT/FAILED), attempts, next_attempt_at, last_error — **앱 → n8n 전송용 outbox** |
| submissions | id, trip_id, mode(assist/extension/api), status, attempt, last_error, idempotency_key, payload(jsonb), created_at |
| audit_logs | id, actor_id(사용자 또는 `n8n`), trip_id, action, before(jsonb), after(jsonb), at |

- **쓰기는 모두 앱 서버(API)를 통해서** 한다(서버 전용 service role 키 사용, 도메인 규칙 적용). 브라우저는 Supabase에 직접 쓰지 않는다(사진 업로드는 앱이 발급한 서명 업로드 URL로만).
- RLS는 이중 방어: 기본 거부, 보직자는 본인 예약·본인이 접수한 운행만 조회, 담당자는 부서 차량 전체 조회. RLS 정책은 테스트로 검증(§11.5).
- Storage 버킷 `trip-photos`는 **비공개**. 경로 `{tripId}/{photoId}.jpg`. 읽기는 서명 URL(기본 5분)만.

### 7.6 운행(Trip) 상태 머신
```mermaid
stateDiagram-v2
  [*] --> RESERVED: 예약 가져오기
  [*] --> READING: 예약 없이 접수(BR-23)
  RESERVED --> AWAITING_INPUT: 예약 종료 시각 도래 (정기 점검)
  RESERVED --> READING: 조기 반납 접수
  AWAITING_INPUT --> READING: 보직자 접수(사진·층)
  READING --> REVIEW: 판독 완료(실패 포함) 또는 시간 초과
  REVIEW --> NEEDS_INFO: 담당자 보완 요청
  NEEDS_INFO --> READING: 보직자 재촬영 접수
  AWAITING_INPUT --> REVIEW: 담당자 직접 처리(사유 기록)
  REVIEW --> CONFIRMED: 담당자 확정
  CONFIRMED --> REVIEW: 확정 취소(등록 전)
  CONFIRMED --> REGISTERED: 자동 등록 성공 또는 담당자 '등록 완료'
  CONFIRMED --> FAILED: 자동 등록 실패
  FAILED --> CONFIRMED: 재시도
  FAILED --> REGISTERED: 입력 도우미로 등록 후 '등록 완료'
  RESERVED --> CANCELLED: 미운행·예약 취소
  AWAITING_INPUT --> CANCELLED: 미운행(보직자·담당자)
```
- 허용되지 않은 전이는 예외로 막고, **금지 전이 테스트**를 작성한다. 상태 전이는 **앱만** 수행한다(n8n은 내부 API를 호출할 뿐 상태를 직접 바꾸지 않는다).
- 시간 기반 전이(RESERVED → AWAITING_INPUT, READING 시간 초과 `READING_TIMEOUT_MIN`=15분 → REVIEW)는 `/api/internal/tick`에서 처리하고, 화면 조회 시에도 같은 계산을 적용해 n8n이 멈춰도 현황판은 정확하게 유지한다.
- 리마인드는 상태가 아니라 `notifications` 레코드로 관리한다. `AWAITING_INPUT`을 벗어나면 남은 리마인드를 취소한다(BR-21).
- 주유 기록은 `RESERVED`~`REVIEW`에서 추가(보직자), `REVIEW`에서 수정(담당자) 가능.

### 7.7 앱 API (예시)
**사용자 API** (Supabase 세션 쿠키 인증)
| Method | Path | 사용자 | 설명 |
|---|---|---|---|
| GET | `/api/v/:qrCode` | 보직자 | 차량·매칭 예약 후보·현재 주차 위치 |
| POST | `/api/trips/:id/photos/upload-url` | 보직자 | 사진 종류별 서명 업로드 URL 발급 |
| POST | `/api/trips/:id/photos` | 보직자 | 업로드 완료 등록(kind, sha256, taken_at) |
| POST | `/api/trips/:id/intake` | 보직자 | 층·사용목적·목적지·경유지 + 접수 확정 → 이벤트 `trip.received` |
| POST | `/api/trips/:id/no-trip` | 보직자 | 미운행 처리 |
| POST | `/api/trips/:id/fuel` | 보직자 | 영수증만 등록 |
| GET | `/api/places?q=` | 보직자 | 장소 검색 프록시(키 은닉) |
| GET | `/api/console/trips?status=&vehicle=&from=&to=` | 담당자 | 목록·현황판 |
| GET | `/api/console/trips/:id` | 담당자 | 상세(값·출처·경고·사진 서명 URL·직전 운행) |
| PATCH | `/api/console/trips/:id` | 담당자 | 값 수정 |
| POST | `/api/console/trips/:id/confirm` | 담당자 | 확정 → 등록 대기 |
| POST | `/api/console/trips/:id/needs-info` | 담당자 | 보완 요청(사유) → 이벤트 `trip.needs_info` |
| GET | `/api/console/trips/:id/assist-sheet` | 담당자 | 입력 도우미 데이터(그룹웨어 입력 순서) + 사진 ZIP |
| POST | `/api/console/trips/:id/registered` | 담당자 | 등록 완료 표시(C1) |
| POST | `/api/console/reservations/import` | 담당자 | 예약 CSV 업로드(`csv` 소스) |
| POST | `/api/ext/reservations` | 확장(C2) | 확장이 읽은 예약 목록 전송(`extension` 소스, 담당자 세션) |
| GET | `/api/ext/trips/:id/fill` | 확장(C2) | 자동 채우기 값(확정된 운행만, BR-17) |

**내부 API** (n8n 전용 — `X-Signature: HMAC-SHA256(본문, INTERNAL_API_SECRET)` + `X-Timestamp` 5분 이내, `Idempotency-Key` 필수)
| Method | Path | 호출 WF | 설명 |
|---|---|---|---|
| GET | `/api/internal/ocr/jobs/:tripId` | WF-01 | 판독할 사진 목록: `[{photoId, kind, provider, request:{url, body}, promptVersion}]` — 요청 본문 안에 서명 URL(5분) 포함 |
| POST | `/api/internal/ocr/results` | WF-01·03 | 공급자 원응답(또는 오류) 제출 → 정규화·Zod·BR → 저장, 모든 사진 처리 시 `REVIEW` |
| GET | `/api/internal/parking-share/:tripId` | WF-01 | 다음 예약자 공유 알림 요청(대상 없거나 아직 이르면 빈 목록) |
| GET | `/api/internal/needs-info/:tripId` | WF-02 | 보완 요청 알림 요청 |
| POST | `/api/internal/tick` | WF-03 | 시간 기반 상태 갱신 + `{notifications:[...], events:[...], ocrRetries:[...]}` 반환 |
| POST | `/api/internal/notifications/ack` | WF-01~04 | 발송 결과(messageId 또는 오류) 기록 |
| GET | `/api/internal/digest/staff` | WF-04 | 담당자 일일 요약 알림 요청 |
| POST | `/api/internal/retention/run` | WF-05 | 보관 기간 지난 사진 삭제 실행·결과 반환 |

**앱 → n8n 이벤트 웹훅** (`X-Signature: HMAC-SHA256(본문, N8N_WEBHOOK_SECRET)`)
| 이벤트 | n8n 웹훅 | 본문 |
|---|---|---|
| `trip.received` | `/webhook/trip-received` → WF-01 | `{ eventId, tripId, occurredAt }` |
| `trip.needs_info` | `/webhook/trip-needs-info` → WF-02 | `{ eventId, tripId, occurredAt }` |
- 이벤트는 접수 트랜잭션에서 `outbound_events`에 먼저 기록하고 커밋 후 전송한다(outbox). 전송 실패분은 WF-03이 `tick` 응답의 `events`로 받아 재처리한다. n8n은 `eventId`로 중복을 무시한다(멱등).
- 이벤트·내부 API 본문은 **ID 중심**으로 최소화한다(이름·메일 주소·사진은 넣지 않음). 알림 발송에 필요한 수신 주소·문구만 `NotificationRequest`로 전달한다.

### 7.8 n8n 워크플로우 설계
| ID | 이름 | 트리거 | 단계 | 월 실행(추정) |
|---|---|---|---|---|
| WF-01 | 접수 후처리 | 웹훅 `trip-received` | ① 서명 검증 ② `GET ocr/jobs` ③ 사진별 OCR API 호출(공급자 스위치: claude-vision / google-vision / clova / mock, 타임아웃 30s, 재시도 2회) ④ `POST ocr/results` ⑤ `GET parking-share` → 알림 발송(WF-90) → `ack` (⑤는 판독 결과와 무관 — 위치는 운행자 입력값이므로 ③ 실패해도 진행) | ~100 |
| WF-02 | 보완 요청 알림 | 웹훅 `trip-needs-info` | 서명 검증 → `GET needs-info` → 발송(WF-90) → `ack` | ~10 |
| WF-03 | 정기 점검 | 스케줄: 평일 08:00~21:00, 30분 주기 | `POST tick` → ① 알림 발송(WF-90) → `ack` ② 미전송 이벤트 재처리(WF-01·02 실행) ③ 판독 실패 재시도 | ~570 |
| WF-04 | 담당자 일일 요약 | 스케줄: 평일 09:10 | `GET digest/staff` → 발송 → `ack` | ~22 |
| WF-05 | 보관 기간 정리 | 스케줄: 매일 02:30 | `POST retention/run` → 결과 기록 | ~30 |
| WF-90 | 알림 발송 (하위) | 다른 WF에서 호출 | 채널 스위치: email(SMTP) / sms(선택) / mock → 결과 반환 | (하위) |
| WF-99 | 오류 처리 | Error Trigger | 관리자 메일 + 실패 내용 앱에 기록(개인정보 제외) | 소량 |

- **월 실행 추정 합계 ≈ 730회**(차량 3대·월 50~100건 기준, 정기 점검이 대부분). 하위 워크플로우 실행이 별도로 집계되더라도 약 1,000회로 n8n Cloud Starter 한도(월 2,500회) 안이다. 실제 집계 방식은 착수 시 확인.
- **스케줄 워크플로우 테스트**: 핵심 단계는 하위 워크플로우로 분리하고, **로컬 환경에서만 활성화되는 테스트용 웹훅 트리거**를 함께 두어 E2E에서 즉시 실행한다. 시간은 앱의 `Clock`(테스트 모드에서 `/api/__test/clock`으로 이동)으로 제어한다.
- 워크플로우 공통 설정·규약은 부록 D.

---

## 8. 외부 서비스

> 요금·무료 이용량·정책은 **2026-12 조사 기준**이며 변경될 수 있다. 착수 시 공식 페이지에서 다시 확인하고 `docs/decisions/`에 기록한다.

### 8.1 장소 검색 — Kakao Local (키워드 장소 검색)
- 보직자가 목적지를 직접 검색할 때만 사용. 앱 서버에서만 호출(REST 키 은닉), 클라이언트는 `/api/places` 프록시 사용.
- **주의**: 카카오 로컬 API는 응답 데이터의 별도 저장을 제한하는 정책이 안내되어 있다. 운행 기록에 필요한 최소 정보(선택한 장소명, 좌표)만 보관하고, 약관을 검토해 ADR로 남긴다.
- 대안: 네이버 검색(지역) API.

### 8.2 자동차 경로 거리 — 검토 참고값 (Kakao Mobility 기본 / Naver Directions 5 대체)
| 서비스 | 용도 | 무료 이용량(조사 시점) | 비고 |
|---|---|---|---|
| 카카오모빌리티 자동차 길찾기 | **기본** | 일 10,000건 | 경유지 지원. **사용 권한 신청이 필요할 수 있음** |
| 네이버 클라우드 Maps Directions 5 | **대체(fallback)** | 월 60,000건 (대표 계정 1개 기준) | 경유지 최대 5개 |
| ODsay | **사용하지 않음** | — | 대중교통 경로 API로 자동차 주행거리 산출에 부적합 |

- 역할: **입력값이 아니라 담당자 검토용 참고값**(BR-04 편차 경고). 경로 계산 실패는 접수·확정을 막지 않는다.
- 사용량 예상: 월 50~100건 × 1호출 → 무료 범위 내.
- 구현: 앱 서버의 `KakaoMobilityRoute`, `NaverDirectionsRoute` + `FallbackRoute`. 세부 요청 형식은 **각 공식 문서로 확인 후** 구현하고 녹화 fixture로 계약 테스트한다.

### 8.3 OCR API — 구조화 추출(Vision LLM) 기본 후보, Phase 5 비교 평가로 결정

**전제**: 모든 값은 정산 담당자가 사진과 대조해 확정한다. OCR은 "정답 생성기"가 아니라 **입력 보조**다. 가장 중요한 지표는 정답률보다 **확신 오답률**(틀렸는데 확신하는 비율)이다.

**후보 비교 (2026-12 조사 기준)**
| 방식 | 후보 | 비용(조사 시점) | 장점 | 유의사항 | 판단 |
|---|---|---|---|---|---|
| 구조화 추출 (Vision LLM) | **Claude API** (Vision 지원 최신 기본 모델 — 구현 시점에 확인해 설정값으로 지정) | 무료 없음. 장당 약 $0.02~0.05 추정 → 월 최대 약 $15 | 사진 → 필드(JSON)를 바로 추출. ODO/TRIP 구분, 영수증 항목, 층 표기 같은 맥락 판단. 3종을 한 방식으로 → **n8n·앱 구현이 가장 단순** | 유료, 해외 전송. 상용 약관상 고객 입력을 학습에 쓰지 않음(보존 기간 등은 보안성 검토 시 확인). 추측 방지 프롬프트·스키마 필수 | **기본 후보** |
| 범용 OCR + 규칙 후처리 | Google Cloud Vision (TEXT_DETECTION) | 월 1,000건 무료, 초과 1,000건당 $1.50 → 월 $0~1 | 저렴, 텍스트를 지어내지 않음 | 텍스트만 반환 → 부록 A.1 규칙 후처리 필요. 7세그먼트 계기판 숫자 정확도 실측 필요 | 비교 후보 |
| 범용 OCR + 규칙 후처리 | Azure AI Vision Read | 무료 등급 월 5,000건(분당 20건) | 무료 범위 넉넉 | 위와 동일 | 비교 후보 |
| 국내 상용 | 네이버 CLOVA OCR (General / 영수증 특화) | 종량제(단가는 콘솔 확인), 영수증 등 일부 플랜은 기본 유지 비용 | 국내 서비스, 한국 영수증 항목 추출 | 비용 구조 확인 필요 | 영수증 비교 후보 |
| 사용 부적합 | Gemini API **무료 등급**, OCR.space 무료 | 무료 | — | Gemini 무료 등급은 입력이 제품 개선에 쓰일 수 있음(약관). OCR.space는 제3자·해외 서버 가능성 | **제외** |
| 장기 과제 | **사내 OCR 모델** | — | 사외 전송 없음 | 이번 범위 밖 | Backlog — 공급자 하나로 추가해 같은 평가로 비교 후 전환 |

**결정 절차 (Phase 5)**
1. 1차 파일럿에서 담당자가 확정한 값 = 실사진 정답 라벨(§11.6). 🛑 실사진을 외부 OCR API로 보내기 전 보안성 검토 승인.
2. 같은 평가 세트로 **Vision LLM vs 범용 OCR(+규칙) vs CLOVA(영수증)** 비교 — 정답률, 확신 오답률, 지연, 비용.
3. **종류별로 다른 공급자를 써도 된다**(예: 계기판은 Vision LLM, 영수증은 CLOVA). 주차 위치 사진 판독은 입력값 대조용 **선택 기능**이라 평가·도입 우선순위가 가장 낮다(미도입이어도 업무 성립). 결과를 ADR로 기록(공급자, 모델, 프롬프트/규칙 버전, 임계값, 비용).

**공통 구현 지침**
- **요청 본문은 앱이 만든다**(`packages/ocr`의 `OcrRequestBuilder`): 프롬프트·JSON 스키마·모델명은 코드에서 버전 관리하고, n8n은 받은 본문에 자격증명만 붙여 전송한다. n8n에서 프롬프트를 직접 고치지 않는다.
- **사진 전달**: 서명 URL(5분)을 요청 본문에 넣어 공급자가 직접 가져가게 한다. URL 입력을 지원하지 않는 공급자만 n8n이 내려받아 base64로 전달(이 경우에도 n8n 실행 데이터에 저장하지 않음 — 부록 D).
- **메타데이터**: 클라이언트 재인코딩으로 EXIF·GPS가 없는 사진만 저장·전송한다(촬영시각은 업로드 전 별도 추출).
- **앵커링 금지**: 예상값·출발누계를 프롬프트에 넣거나 예상값으로 후보를 고르지 않는다. 후보 거르기는 범위 조건(출발누계 ≤ x ≤ 출발누계 + `MAX_KM_PER_TRIP`)까지만, 예상값 비교는 BR-04에서만 한다.
- 공급자·모델·프롬프트(또는 규칙) 버전·지연·추정 비용을 `ocr_runs`에 기록한다.
- 사용량 추정: 월 50~100건 × 사진 2~3장 ≈ **월 110~300장**(범용 OCR은 무료 이용량 안, Vision LLM은 월 최대 약 $15).

**Vision LLM(Claude API) 사용 시**
- 요청 형식(엔드포인트·헤더·버전, 이미지 URL 입력, 구조화 출력 `output_config.format` 의 JSON 스키마, effort 설정, `stop_reason` 확인과 refusal·fallback 처리)은 **착수 시 `claude-api` 스킬로 확인**한 뒤 `OcrRequestBuilder`/`OcrNormalizer`에 구현한다. 스키마는 부록 A.2의 Zod에서 JSON 스키마로 변환해 쓴다.
- 응답이 스키마에 맞지 않거나 `stop_reason`이 정상 종료가 아니면 판독 실패로 처리한다(BR-05 — 자동 채움 없음).
- 모델·effort 변경은 평가 결과를 근거로 기업부설연구소가 결정하고 ADR로 남긴다.

### 8.4 알림 채널 (n8n WF-90)
| 후보 | 장점 | 유의사항 |
|---|---|---|
| **회사 메일(SMTP)** (기본) | 외부 호스팅에서 바로 가능, n8n 기본 노드. 휴대폰의 사내 앱에서 메일 확인 가능 여부 **TBD** | 회사 메일이 외부 발신 메일을 받는지·스팸 분류 확인, 발신 도메인 인증(SPF·DKIM) |
| 문자(SMS) (선택) | 확인율 높음. 발송량이 월 수십 건 수준이라 비용 미미 | 유료, 휴대폰 번호 보관(개인정보 추가). 메일 확인이 늦은 사용자의 리마인드에만 적용 |
| ~~사내 메신저~~ | — | **폐쇄망이라 외부 서비스에서 접근 불가 → 사용하지 않음** |
- 사용자별 채널 지정 가능. 🛑 실제 발송은 승인 후, 개발·테스트는 Mailpit(로컬 메일 수신함)·mock 채널만.
- 메시지에는 최소 정보만: 차량번호·예약 시간·접수 링크(로그인 필요). 주유 금액 등은 넣지 않는다. 문구는 앱(`packages/domain`)이 만든다.

### 8.5 키·자격증명 관리
| 위치 | 보관하는 것 |
|---|---|
| Vercel 환경변수 | Supabase URL·anon 키·**service role 키(서버 전용)**, `INTERNAL_API_SECRET`, `N8N_WEBHOOK_SECRET`, 지도·경로 API 키 |
| n8n 자격증명(Credentials) | OCR API 키, SMTP 계정, SMS 발송 키(선택), `INTERNAL_API_SECRET`·`N8N_WEBHOOK_SECRET` |
| Supabase | Auth SMTP 설정 |
- 워크플로우 JSON·코드·로그에 키를 넣지 않는다. `.env.example`에는 이름만. 키는 분기마다 교체 절차를 문서화한다.
- 외부 호출은 모두 타임아웃(장소 3s, 경로 5s, OCR 30s)과 재시도 정책을 가진다. 호출 수·실패율·추정 비용을 관리 화면에 노출(FR-14).

### 8.6 클라우드 서비스 · 월 비용 (2026-12 조사 기준, 환율 1,400원/$·€1 ≈ $1.1 가정)
| 항목 | 1차 파일럿 (판독 없음) | 운영 (2차 파일럿~) | 근거·유의사항 |
|---|---|---|---|
| 웹 호스팅 — Vercel Pro | $20 | $20 | Hobby는 비상업 전용. Pro에 사용 크레딧 포함 |
| Supabase | Free $0 | **Pro $25** | Free는 7일 비활성 시 일시정지 — 운영 부적합 |
| n8n | Cloud Starter 약 €24(월 2,500회) | Starter 또는 Pro / 자체 호스팅 | 실행량·데이터 위치 요건에 따라(D8) |
| OCR API | $0 | Vision LLM 월 최대 약 $15 / 범용 OCR $0 | Phase 5 평가로 결정 (월 110~300장) |
| 장소·경로 API | $0 | $0 | 무료 이용량 내 |
| 메일 발송 (SMS 선택) | $0~ | $0~ | 무료 등급 또는 회사 릴레이. SMS는 월 수십 건 |
| **합계** | **약 $46 (약 6.5만원)** | **약 $70~90 (약 10~12만원)** | 결제 수단·비용 부서 **TBD**(D14) |
| 절감안 | — | 약 $25~40 (약 4~6만원) | n8n 자체 호스팅(소형 VM) + Supabase Free 유지. 서버 관리 부담·장기 연휴(7일 이상 미사용) 시 일시정지 위험 |

---

## 9. 그룹웨어 연동 (GroupwareGateway · ReservationSource)

### 9.1 전제
- 일지 **작성 주체는 GA센터 1팀 정산 담당자**다. 등록은 담당자 계정 기준으로 한다.
- 담당자가 확정한 값만 등록한다(BR-17). 보직자 계정 권한을 위임받지 않는다.
- **앱은 외부(Vercel)에서 실행되므로 사내망 그룹웨어에 직접 접근하지 않는 것을 기본 전제**로 한다. 그룹웨어와의 접점은 사내망에 있는 담당자 PC다. 그룹웨어가 사외에서 접근 가능하거나 공식 API가 있으면(**TBD**) A 방식을 검토한다.

### 9.2 등록 방식 — **결정 필요 (기업부설연구소 협의)**
| 방식 | 내용 | 장점 | 단점/전제 |
|---|---|---|---|
| **C1. 복사 도우미** | 콘솔이 그룹웨어 입력 순서대로 값을 정리, 필드별 복사 버튼 + 사진 일괄 다운로드. 담당자가 그룹웨어에 붙여넣고 저장 후 [등록 완료] | 즉시 적용, 보안 부담 없음, 네트워크 무관 | 담당자가 그룹웨어 화면을 직접 조작 |
| **C2. 자동 채우기 (브라우저 확장)** | 담당자 PC의 확장이 앱에서 확정값을 받아 열린 일지 화면에 채움(사진 첨부 가능 여부 검증). **저장은 담당자가 클릭**. 예약 목록 화면을 읽어 앱에 전송(`extension` 예약 소스)도 겸함 | 권한 위임 없음, 사내망 안에서 동작, 그룹웨어 수정 불필요 | 확장 설치 정책 승인, 화면 구조(iframe 등) 의존 |
| **A. 공식 API 연동** | 그룹웨어 제공 API로 예약 읽기·일지 등록 | 가장 안정적, 담당자는 [확정]만 | API 제공·**사외 접근 허용** 여부 불확실 |
| ~~B. 서버 화면 자동화(RPA)~~ | 서버 헤드리스 브라우저가 대신 입력·저장 | — | 외부 호스팅에서는 사내망 접근 불가 → **이번 범위 제외**(사내 실행기가 필요해 개별 프로젝트 취지와 맞지 않음) |

- **권고**: 1차 파일럿은 **C1**로 시작 → 효과 확인 후 **C2**(등록 + 예약 읽기) → A는 제공 여부 확인 시 검토. C1은 모든 경우의 대체 경로로 항상 유지한다.
- 도메인 코드는 방식과 무관하게 `GroupwareGateway`만 호출한다. 구현체: `MockGateway`(하네스), `AssistGateway`(C1), `ExtensionGateway`(C2, `MANUAL_REQUIRED` 반환 후 확장이 등록 결과 보고), `ApiGateway`(A).

### 9.3 예약 가져오기 (ReservationSource)
| 방식 | 내용 | 비고 |
|---|---|---|
| `csv` | 담당자가 그룹웨어 예약 목록을 내보내 콘솔에 업로드(일 1회 이상, 아침 권장) | 내보내기 기능 존재 여부 **TBD**. 1차 파일럿 기본 |
| `extension` | 담당자 PC 확장이 예약 목록 화면을 읽어 앱에 전송(담당자가 그룹웨어를 열 때 자동) | Phase 7 |
| `api` | 그룹웨어 API가 사외 접근 가능할 때 n8n 정기 실행으로 동기화 | 제공 여부 **TBD** |
| (임시) QR 기반 | 예약 없이 QR 접수 시각으로 운행 생성, 담당자가 그룹웨어 예약과 매칭 | 미접수 추적(리마인드) 불가 — 최후 수단 |

### 9.4 Mock 그룹웨어 (하네스의 핵심)
- `apps/mock-groupware`: §3 명세와 **같은 필드·같은 드롭다운 형식·같은 자동입력 동작**을 가진 HTML 폼 서버.
  - 시드: 차량, 보직자, **정산 담당자 계정**, 예약, **직전 일지(출발누계 체인)**.
  - 담당자 로그인 시 타인 예약으로 일지를 작성하는 흐름 모사(실제 화면 확인 후 맞춤).
  - 예약 목록 화면·CSV 내보내기(확장·CSV 소스 테스트용).
  - 저장 시 서버 메모리/JSON에 기록, 테스트용 조회 `/__test/state`, 초기화 `/__test/reset`.
  - **장애 주입**: 지연, 500 오류, 세션 만료, 필드 id 변경(셀렉터 깨짐), 저장 후 값 누락.

### 9.5 실연동 안전 수칙
- 🛑 실서버 쓰기는 **테스트 계정 + 테스트 차량(또는 기업부설연구소가 지정한 테스트 환경)** 에서만, 사람 승인 후 진행.
- 환경 변수 `GW_MODE=mock|assist|extension|api` — 기본값 `mock`. `api`는 `GW_WRITE_ENABLED=true`가 함께 있어야 쓰기 허용. `RESERVATION_SOURCE=fake|csv|extension|api` — 기본값 `fake`.
- 모든 등록은 멱등키로 중복 방지, 등록 전 `findSubmittedLog`로 이미 등록됐는지 확인.

---

## 10. 보안·개인정보 요구사항

> 이 구성은 회사 데이터가 **외부 클라우드**(Vercel, Supabase, n8n, OCR API)에 저장·처리된다. 실데이터 사용 전 **보안성 검토**를 받는다(D5).

| 항목 | 요구사항 |
|---|---|
| 처리하는 개인정보 | 이름·사번·직위·회사 메일, (SMS 사용 시) 휴대폰 번호, 차량번호, 운행 시간·목적지, 주차 위치, 법인카드 끝 4자리, 사진(사람 얼굴·타 차량 번호판이 찍힐 수 있음) — **목록을 보안성 검토 자료로 제출** |
| 데이터 위치 | Supabase **서울 리전**(DB·Auth·Storage가 선택 리전에 저장). Vercel 함수 리전 서울 등 가까운 곳. n8n Cloud는 EU(프랑크푸르트) 저장 안내 — 국외 이전 해당 여부 검토, 필요 시 자체 호스팅(국내 리전) 전환. OCR API는 해외 처리 |
| 계약·약관 | 각 서비스의 DPA(데이터 처리 부속서)·데이터 처리 위치·학습 사용 여부 확인. 입력을 제품 개선·학습에 쓰는 무료 등급(예: Gemini API 무료 등급)은 사용하지 않는다. Vercel Hobby(비상업) 사용 금지 |
| 최소 전송 | n8n에는 ID·서명 URL·발송용 주소와 문구만. OCR API에는 사진(서명 URL)과 프롬프트만 — 이름·차량번호·예약 정보를 넣지 않는다 |
| n8n 실행 기록 | **성공한 실행 데이터는 저장하지 않음**, 실패 실행은 짧은 기간만 보관(오류 분석용, 개인정보 마스킹). 워크플로우별 설정을 계약 테스트로 확인(부록 D) |
| 사진 | 클라이언트 재인코딩으로 EXIF·GPS 제거. 비공개 버킷, 서명 URL(5분). 그룹웨어 첨부 완료 후 `PHOTO_RETENTION_DAYS`(기본 90일, TBD) 경과 시 WF-05로 자동 삭제 |
| 인증·권한 | 사전 등록 사용자만, 메일 OTP. 보직자: 본인 예약(및 대리 접수한 건)만 조회. 담당자: 부서 차량 전체. 관리자 권한 분리. RLS 기본 거부 + 정책 테스트 |
| 서버 키 | Supabase service role 키는 앱 서버 환경변수에만(브라우저·n8n 금지). n8n ↔ 앱은 HMAC 서명 + 타임스탬프 + 멱등키 |
| 차량 QR | URL에는 추측 불가한 차량 코드만. 접근 시 로그인 필수. QR 재발급(분실·유출 시) 기능 |
| 알림 | 최소 정보(차량·시간·링크). 위치 공유는 같은 차량 다음 예약자에게만(BR-22) |
| 계정 소유 | 클라우드 계정·결제는 **조직 계정**으로, 관리자 2인 이상, 2단계 인증 필수. 퇴사·이동 시 권한 회수 절차 |
| 감사로그 | 판독 원값·예상값·확정값·확정자·등록 결과·알림 발송을 모두 기록(BR-17). n8n 호출도 `actor=n8n`으로 기록 |
| 평가용 실사진 | `evals/**/private/`에만 보관, git 제외, 얼굴·타 차량 번호판 노출 사진은 제외하거나 가림 처리 |
| 백업 | 운영은 Supabase Pro 백업 사용. 복구 절차를 1회 이상 리허설(Phase 8) |

---

## 11. 하네스 엔지니어링 (Phase 0 상세)

### 11.1 목적
Claude Code가 **사람의 개입 없이도 스스로 옳고 그름을 판단할 수 있는 작업 환경**을 먼저 만든다. 구체적으로:
- 한 번의 명령으로 "지금 코드가 정상인가?"를 판정할 수 있다(`pnpm check`).
- **실제 클라우드(Vercel·운영 Supabase·운영 n8n)·그룹웨어·OCR API·알림 채널 없이도** 전체 흐름(접수 → 판독 → 리마인드 → 검토 → 등록)을 로컬에서 재현·테스트할 수 있다(로컬 Supabase, 로컬 n8n, Mock OCR, Mailpit, Mock 그룹웨어, 시간 이동).
- n8n 워크플로우도 코드처럼 테스트한다(JSON 커밋 → 로컬 n8n에 가져와 계약 테스트).
- OCR 품질을 숫자로 측정할 수 있다(평가 하네스).
- 세션이 바뀌어도 맥락이 끊기지 않는다(`CLAUDE.md`, `docs/progress.md`, ADR).

### 11.2 구성요소 체크리스트
| # | 구성요소 | 완료 기준 |
|---|---|---|
| H1 | 모노레포 스캐폴딩 (pnpm, TS strict, ESLint, Prettier) | `pnpm install` 후 `pnpm check` 통과 |
| H2 | `CLAUDE.md` (§11.3 템플릿) | 명령어·규칙·금지사항 포함 |
| H3 | `docs/` 구조 (spec, decisions, progress, screenshots) | ADR-0001(기술 스택·클라우드 구성) 작성 |
| H4 | 명령어 규약 (§11.4) | 모든 스크립트 동작 |
| H5 | 인터페이스 + **Fake 구현 전부** (ReservationSource, Place, Route, Storage, Clock, Gateway, OcrRequestBuilder/Normalizer의 mock 공급자) | 단위 테스트에서 Fake로 전체 흐름 구성 가능 |
| H6 | Mock 그룹웨어 + 시드(보직자·담당자·예약·직전 일지) + 장애 주입 | E2E에서 기동·초기화·상태 조회 가능 |
| H7 | E2E 스모크 2종: 모바일(QR 진입 → 차량·예약 표시), 콘솔(목록 표시) | 모바일 뷰포트 2종 + 데스크톱 1종 통과 |
| H8 | OCR 평가 하네스 (§11.6) | 합성 이미지 + mock 공급자로 리포트 생성 |
| H9 | Claude Code 설정 (§11.8) | 권한·훅·명령 동작 |
| H10 | CI (§11.9) | PR마다 check + e2e(로컬 스택) + eval(mock) |
| H11 | **외부 네트워크 없이 테스트** | Docker 이미지 받은 뒤에는 인터넷 차단 상태에서 전체 테스트 통과 |
| H12 | **시간 이동 테스트** | `Clock` 주입으로 "예약 종료 → +30분 → 익일 09:00" 리마인드 시나리오를 즉시 재현 |
| H13 | **로컬 스택** | `pnpm stack:up` 한 번으로 로컬 Supabase(마이그레이션·시드 포함) + n8n + Mailpit + Mock OCR + Mock 그룹웨어 기동, `pnpm stack:down`으로 정리 |
| H14 | **n8n 워크플로우 계약 테스트** | `n8n/workflows/*.json`을 로컬 n8n에 가져와 활성화 → 웹훅 호출 → 앱 상태·Mailpit 수신함·Mock OCR 호출 기록을 검증. 워크플로우 설정(실행 데이터 미저장 등) 검사 포함 |
| H15 | **RLS·Storage 정책 테스트** | 보직자 A가 보직자 B의 운행·사진을 볼 수 없음, 비로그인 접근 거부, 서명 URL 만료 확인 |
| H16 | **계약 스키마 공유** | 앱 내부 API·이벤트 본문이 `packages/contracts` Zod로 검증되고, n8n 테스트가 같은 스키마로 요청·응답을 검사 |

### 11.3 `CLAUDE.md` 초안 (Phase 0에서 이 내용을 기반으로 작성)
```markdown
# 업무차량 운행일지 자동화 — Claude 작업 지침

## 프로젝트 한 줄 요약
보직자는 반납 때 차량 QR로 사진·층만 접수하고, 시스템(앱 + n8n)이 판독·누락 추적·위치 공유를 하며,
GA센터 1팀 정산 담당자가 검토 콘솔에서 확정해 그룹웨어 차량 일지(주유대장 포함)에 등록한다.
구성: Next.js(Vercel) + Supabase(DB·Auth·Storage) + n8n(워크플로우) + OCR API.

## 먼저 읽을 것
1. docs/progress.md (현재 Phase, 다음 할 일)  2. docs/WORK_ORDER.md 의 현재 Phase 절

## 명령어
- pnpm check        # 타입체크 + 린트 + 단위테스트 (작업 후 항상 실행, 실패 상태로 끝내지 않기)
- pnpm stack:up / pnpm stack:down   # 로컬 Supabase + n8n + Mailpit + Mock OCR + Mock 그룹웨어
- pnpm test:e2e     # Playwright (로컬 스택 필요)
- pnpm test:wf      # n8n 워크플로우 계약 테스트 (로컬 스택 필요)
- pnpm test:db      # RLS·Storage 정책 테스트
- pnpm eval:ocr -- --type odometer --provider mock
- pnpm n8n:import / pnpm n8n:export # 워크플로우 JSON ↔ 로컬 n8n
- pnpm dev / pnpm db:reset

## 절대 규칙
- 업무 규칙(BR-xx)·상태 전이·알림 대상/문구는 packages/domain(순수 함수) + 앱 API에서만. n8n에 업무 로직 금지.
- 앱 ↔ n8n은 packages/contracts 스키마 + HMAC 서명으로만. 워크플로우 JSON에 키·자격증명 금지.
- 외부 서비스는 인터페이스로만 호출. 테스트에서 실제 외부 네트워크 호출 금지(로컬 스택·Mock만).
- 담당자 확정 전 그룹웨어 등록 금지 (BR-17). 보직자 화면에 입력 단계 추가는 사람 승인 후.
- GW_MODE 기본 mock, 알림 채널 기본 mock(Mailpit). 실제 그룹웨어 쓰기, 실제 알림 발송,
  실사진 외부 OCR 전송, 운영 Supabase·n8n 변경, 운영 키 사용은 사람 승인 없이 금지.
- service role 키는 앱 서버 전용. 브라우저·n8n·로그에 노출 금지.
- .env*, evals/**/private/** 는 읽거나 커밋하지 않는다.
- TBD 값을 임의 확정하지 말고 설정/어댑터로 분리 후 docs/decisions에 ADR 기록.
- UI 문구는 한국어. 보직자 화면은 모바일(360px) 우선, 콘솔은 데스크톱.

## 작업 마무리 루틴
1. pnpm check 통과  2. 관련 e2e·wf·db 테스트 통과  3. 워크플로우를 바꿨으면 n8n:export 후 커밋
4. docs/progress.md 갱신(한 일/결정/막힌 점/다음 할 일)
```

### 11.4 명령어 규약 (package.json scripts)
| 명령 | 내용 |
|---|---|
| `pnpm check` | `typecheck` + `lint` + `test`(Vitest, 외부 호출 없음) — **모든 작업의 기본 판정 기준** |
| `pnpm stack:up` / `stack:down` | `supabase start`(마이그레이션·시드 적용) + `docker compose up`(n8n, Mailpit, Mock OCR, Mock 그룹웨어) + 워크플로우 가져오기·로컬 자격증명 주입 / 정리 |
| `pnpm test:e2e` | 로컬 스택 + 웹앱 기동 후 Playwright(모바일: iPhone 계열 1종·Android 계열 1종, 데스크톱 1종) |
| `pnpm test:wf` | n8n 워크플로우 계약 테스트(H14) |
| `pnpm test:db` | RLS·Storage 정책 테스트(H15) |
| `pnpm eval:ocr -- --type <odometer\|parking\|receipt> --provider <mock\|claude-vision\|google-vision\|clova> [--set synthetic\|private]` | OCR 평가 리포트 생성 (mock 외 공급자는 승인된 환경·키에서만) |
| `pnpm n8n:import` / `n8n:export` | 워크플로우 JSON을 로컬 n8n에 가져오기 / 로컬 n8n에서 내보내 정렬·자격증명 제거 후 저장 |
| `pnpm dev` | 웹앱 개발 서버 (로컬 Supabase, `GW_MODE=mock`) |
| `pnpm db:reset` | 로컬 DB 초기화 + 시드 (`supabase db reset`) |
| `pnpm gate -- --phase <n>` | 해당 Phase Gate 항목 자동 점검 + 결과 출력 (`/phase-gate` 명령에서 사용) |

### 11.5 테스트 전략
| 층위 | 대상 | 도구 | 원칙 |
|---|---|---|---|
| 단위 | BR 규칙, 상태머신, 리마인드·공유 일정 계산, 알림 문구, 포매터(주유일시 분해·주차 텍스트·입력 도우미 순서), OCR 요청 생성·정규화·규칙 후처리 | Vitest | 경계값 포함, `packages/domain` 커버리지 ≥ 90% |
| 계약 | 앱 내부 API·이벤트 ↔ `packages/contracts`, 지도·경로 어댑터 ↔ 녹화 응답, OCR 정규화 ↔ 공급자별 녹화 응답 | Vitest + MSW | 외부 응답 형식 변경 감지 |
| DB | RLS·Storage 정책, 마이그레이션 | 로컬 Supabase + SQL 테스트 | 역할별 허용·거부 표 |
| 통합 | 앱 API + 로컬 Supabase + Fake 어댑터 | Vitest | 시간은 `Clock` 주입으로 고정·이동 |
| 워크플로우 | n8n WF-01~05·90·99 ↔ 앱 ↔ Mock OCR·Mailpit | 로컬 n8n + Vitest/Playwright | 장애 주입(OCR 타임아웃·5xx, 앱 5xx), 재시도·멱등 확인 |
| E2E | 보직자 모바일 · 담당자 콘솔 ↔ Mock 그룹웨어 | Playwright | 시간 이동 시나리오 포함 |
| 평가 | OCR 정확도 | `evals/run-eval.ts` | 수치 기준(§11.6)으로 Gate 판정 |

### 11.6 OCR 평가 하네스
- **데이터 형식**: `evals/ocr/<type>/<set>/labels.jsonl` 한 줄에 한 건.
  ```json
  {"id":"odo-0001","file":"odo-0001.jpg","expected":{"odometer_km":12391},"ctx":{"startOdometerKm":12340},"tags":["digital","night","glare"]}
  {"id":"park-0001","file":"park-0001.jpg","expected":{"pillar":"A-04","floor":null},"tags":["low-light","no-floor-mark"]}
  {"id":"rcpt-0001","file":"rcpt-0001.jpg","expected":{"transaction_datetime":"2026-12-15 11:42","total_amount_won":72000,"fuel_type":"DIESEL"},"tags":["thermal-paper"]}
  ```
- **실행 경로**: 운영과 같은 `OcrRequestBuilder` → 공급자 호출 → `OcrNormalizer`를 사용한다(프롬프트·규칙 버전이 운영과 동일해야 함). mock 공급자는 Mock OCR 서버가 fixture 응답을 돌려준다.
- **정답 데이터 확보**: 1차 파일럿에서 담당자가 사진을 보고 확정한 값이 곧 라벨이 된다(사진은 `private/`로 반출, 접근 통제). 별도 라벨링 부담을 줄인다.
- **지표**: 정답률(필드별/건별), **확신 오답률**(confidence high/medium인데 틀린 비율 — 가장 위험), 판독 포기율(null), 지연 p50/p95, 추정 비용. 공급자별·태그별(야간·반사·차종) 분해.
- **리포트**: `evals/reports/<date>-<type>-<provider>.md|json`.
- **목표 기준(초안, 파일럿 전 확정)** — 담당자 검토 전제이므로 "자동 채움" 기준:

| 종류 | 자동 채움 정답률 | 확신 오답률 |
|---|---|---|
| 계기판 ODO | ≥ 90% | ≤ 1% |
| 주차 기둥 (대조용 · 선택 기능) | 대조 표시 정확도 ≥ 90% | 잘못된 '다름' 표시 ≤ 5% |
| 영수증 (금액·일시) | ≥ 95% | ≤ 1% |

- 기준 미달이어도 담당자가 사진을 보고 입력하면 업무는 성립한다. 미달 항목은 §8.3 결정 절차로 다른 공급자와 비교한다.

### 11.7 Mock 그룹웨어 — §9.4 참조 · Mock OCR
- `apps/mock-ocr`: 공급자별 요청 경로·응답 형식을 흉내 내고, 요청에 담긴 이미지 URL의 파일명으로 fixture 응답을 고른다. 장애 주입(지연·타임아웃·429·5xx·스키마 불일치 응답). 호출 기록 조회 `/__test/calls`.

### 11.8 Claude Code 설정 (`.claude/`)
- **권한(`settings.json`)**: `pnpm` 스크립트·`docker compose`·`supabase`(로컬 명령) 실행 허용, `.env*`·`evals/**/private/**` 읽기 거부, `supabase link`·`supabase db push`·운영 n8n URL 호출은 확인 필요.
- **훅(hooks)**:
  - 파일 편집 후(PostToolUse, Edit|Write): 변경 파일 Prettier 포맷.
  - 편집 전(PreToolUse, Edit|Write): `.env*`, `evals/**/private/**` 경로 수정 차단. `n8n/workflows/*.json`에 키 형태 문자열이 들어가면 차단.
  - 작업 종료 시(Stop): `pnpm check` 빠른 모드 실행 결과 요약(실패 시 알림).
  - 훅 JSON 형식은 Claude Code 최신 문서(또는 `update-config` 스킬)로 확인 후 작성한다.
- **커스텀 명령(`commands/`)**:
  - `/phase-gate` — 현재 Phase의 Gate 항목을 점검하고 `docs/progress.md`에 결과 기록.
  - `/eval-ocr` — 지정 종류·공급자로 평가 실행 후 요약.
  - `/wf-sync` — 로컬 n8n에서 워크플로우를 내보내 정리(자격증명 제거·정렬)하고 계약 테스트 실행.
- **서브에이전트(선택, `agents/`)**: `rule-reviewer` — 변경 사항이 BR-xx와 §0 규칙(특히 n8n 업무 로직 금지·보직자 입력 최소화·담당자 확정)을 위반하는지 검토.

### 11.9 CI
- 트리거: PR, main 푸시. 단계: install → `pnpm check` → 로컬 스택 기동(Docker) → `pnpm test:db` → `pnpm test:wf` → `pnpm test:e2e` → `pnpm eval:ocr --provider mock`(파이프라인 확인).
- 실 API·실사진·실알림·운영 클라우드는 CI에서 사용하지 않는다(수동 실행, 승인된 환경에서만).
- 배포: main 병합 시 Vercel 미리보기/운영 배포. 운영 DB 마이그레이션(`supabase db push`)과 운영 n8n 워크플로우 반영은 🛑 사람 승인 후 수동 실행(절차는 `docs/runbook.md`).

### 11.10 `docs/progress.md` 규약
```markdown
# 진행 현황
- 현재 Phase: 2 (보직자 반납 접수)
- 마지막 갱신: 2027-01-xx

## 완료된 Gate
- [x] Phase 0 — 2027-01-xx (check/db/wf/e2e/eval 통과, 리포트 링크)

## 이번 세션에 한 일
## 내린 결정 (ADR 링크)
## 막힌 점 / 사람 확인 필요 (🛑)
## 다음 할 일 (우선순위 순)
```

---

## 12. 단계별 작업 계획

> 기간은 1인 개발 + Claude Code 기준 **추정치**이며, 기업부설연구소 내부 일정과 보안성 검토·클라우드 계정 준비에 따라 달라진다. **Phase 4까지 마치면 판독 없이도 "확인·연락 → 시스템 추적" 전환 효과를 검증할 수 있다(1차 파일럿).** 클라우드 계정·보안성 검토는 W1부터 병행한다.

| 주차 | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | W10 | W11 | W12~14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Phase | 0 | 1 | 2 | 2·3 | 3 | 4 | 1차 파일럿 · 5 | 1차 파일럿 · 5 | 6 · 7 | 7 | 8 준비 | 2차 파일럿 |
| 병행 | 클라우드 계정(조직 명의)·보안성 검토 요청 ─────────────── | | | | | 운영 환경 구성 | | OCR API 승인 | | | | |

### Phase 0 — 하네스 구축 (W1)
- **작업**: §11.2 H1~H16 전부. 도메인 규칙은 BR-01 하나만 샘플로 구현(테스트 패턴 확립). n8n은 WF-01 골격(웹훅 → 서명 검증 → 앱 호출 → mock OCR → 결과 제출)만 만들어 H14 계약 테스트 패턴 확립.
- **Gate**
  - [ ] 새로 클론한 저장소에서 README의 3단계 이내 명령으로 설치·로컬 스택 기동·실행
  - [ ] `pnpm check`, `pnpm test:db`, `pnpm test:wf`(WF-01 골격), `pnpm test:e2e` 스모크 통과, `pnpm eval:ocr --provider mock` 리포트 생성
  - [ ] 외부 네트워크 차단 상태에서 위 항목 통과(Docker 이미지 사전 다운로드 후)
  - [ ] `CLAUDE.md`, `docs/progress.md`, ADR-0001 존재

### Phase 1 — 도메인 코어 · DB (W2)
- **작업**: 엔티티·Zod 스키마(`packages/domain`, `packages/contracts`), Supabase 마이그레이션(테이블·RLS·Storage 정책)·시드·타입 생성, 상태머신(§7.6), BR-01~23(BR-23 예약 없는 접수 포함), 리마인드·공유 일정 계산(BR-21·22, 휴일·야간 처리), 알림 문구, 포매터(주유일시 분해, 주차 텍스트, 경유지 문자열, **입력 도우미 시트 — 그룹웨어 입력 순서**), `config/rules.ts`, outbox.
- **Gate**
  - [ ] BR 전 규칙 테스트(경계값 포함) 통과, domain 커버리지 ≥ 90%
  - [ ] 금지 전이 테스트 통과, RLS 정책 테스트(역할별 허용·거부 표) 통과
  - [ ] 포매터 출력이 §3 형식과 일치(예: 9시 5분 → `09`, `05`)
  - [ ] 리마인드 일정 테스트: 금요일 19:30 종료 → 1차 20:00 이후 첫 점검, 2차 월요일 09:00 이후 첫 점검 (휴일 달력은 설정)

### Phase 2 — 보직자 반납 접수 (모바일, W3~W4)
- **작업**: Supabase Auth(메일 OTP, 사전 등록 사용자, 로컬은 Mailpit), QR 진입(`/v/:qrCode`)·예약 매칭·대리 접수, '이용 중인 차량' 홈 카드, 반납 흐름(반납 전 확인 → 가이드 촬영 → 반납 위치 → 운행 정보 확인 → 확인 시트, 진행 바, 이어하기), 전체 화면 카메라(촬영 틀·안내, 밝기·흔들림 검사, 미리보기·다시 찍기, 클라이언트 축소·재인코딩·촬영시각 추출, 서명 URL 업로드, 오프라인 큐), 반납 위치 선택(층·구역 버튼, 번호 키패드, 직전 값 강조만), 도착누계 수정(BR-24), 사용목적·목적지 칩·검색, 반납 완료 화면(이벤트 outbox 기록·전송), 보완하기(요청 항목만 다시), 미운행 처리, 영수증만 등록, 관리 화면의 차량 QR 발급(인쇄용 PDF).
- **Gate**
  - [ ] E2E "로그인 → QR 진입 → 반납 전 확인 → 사진 3장 → 층·구역·번호 → 반납" 모바일 2종 통과, **조작 시간 측정 1분 이내**(자동화 스크립트 기준 탭 수 ≤ 18, 선택 항목인 기둥 번호 입력 제외)
  - [ ] 반납 도중 새로고침·이탈 후 [반납 이어서 하기]로 사진·선택값 유지, 주차 위치 값이 사진 판독값으로 채워지지 않음(테스트)
  - [ ] 층 미선택·필수 사진 누락 시 접수 불가(BR-18)
  - [ ] 저장된 사진에 EXIF·GPS가 없음(테스트로 확인), 업로드 중 네트워크 끊김 → 복구 후 자동 업로드
  - [ ] 접수 시 `trip.received` 이벤트가 로컬 n8n에 도달(또는 outbox에 PENDING으로 남음)
  - [ ] 접근성 자동 점검(axe) 치명 위반 0건

### Phase 3 — 담당자 검토 콘솔 + 입력 도우미 C1 (W4~W5)
- **작업**: 목록·필터·상태 배지, 상세(사진 뷰어 확대·회전, 값·출처·경고, 직전 운행·출발누계), 수정·확정·확정 취소, 보완 요청(이벤트 `trip.needs_info`), 차량별 순서 확정 경고(BR-15), 입력 도우미 시트(필드별 복사, 사진 ZIP), [등록 완료], 예약 CSV 업로드(`csv` 소스), 감사로그, `AssistGateway`.
- **Gate**
  - [ ] E2E "접수 → 콘솔 확정 → 입력 도우미 → Mock 그룹웨어에 붙여넣기 저장 → 등록 완료" 통과, Mock 그룹웨어 저장값과 확정값 100% 일치
  - [ ] 보완 요청 → (WF-02 → Mailpit) → 보직자 재촬영 → 검토 대기 복귀
  - [ ] 예약 CSV(Mock 그룹웨어 내보내기 형식) 업로드 → 예약 반영·취소 반영
  - [ ] 담당자 1건 처리 조작 시간 측정(목표 1분 이내)

### Phase 4 — n8n 워크플로우 · 알림 · 누락 추적 · 위치 공유 · 운영 환경 (W6)
- **작업**: WF-01(위치 공유 포함, 판독 단계는 기능 플래그로 끔)·WF-02·WF-03·WF-04·WF-05·WF-90·WF-99 완성, `/api/internal/*` 전부, 미접수 현황판, 담당자 일일 요약, 관리 화면의 연동 상태(FR-14). **운영 환경 구성**: Vercel 프로젝트, Supabase 서울 리전 프로젝트, n8n(D8), SMTP, 도메인·HTTPS, 운영 자격증명 등록(`docs/runbook.md`).
- 🛑 **STOP**: 운영 클라우드 계정 생성(조직 명의)·결제 수단, 실제 직원 대상 알림 발송, 실예약 데이터 업로드 전 승인 확인.
- **Gate**
  - [ ] 시간 이동 E2E: 미접수 → 1차·2차 알림(Mailpit) → 현황판 표시 / 접수 시 남은 알림 취소 / 야간 연기 / 같은 알림 중복 발송 없음
  - [ ] 위치 공유가 다음 예약자에게만, 정해진 정보만 전달(BR-22)
  - [ ] n8n 장애 주입: n8n 중지 상태에서 접수·검토·확정·C1 등록 가능, 재기동 후 미전송 이벤트 재처리
  - [ ] 운영 n8n 워크플로우 설정 점검(성공 실행 데이터 미저장, 오류 워크플로우 연결) 완료
  - [ ] 1차 파일럿 준비 체크리스트(사용자 1페이지 가이드, 차량 QR 부착, 담당자 교육, 사용자 사전 등록) 완료

### 🚩 1차 파일럿 (W7~W8, 2주) — 판독 없이 "수집·추적·검토"만
- **범위**: 당 부서 업무차량 3대(스타리아 2·셀토스 1), 운행자 전원, 정산 담당자. 판독 기능은 끄고(담당자가 사진 보고 입력) 등록은 C1. 비용: 약 $46/월(§8.6). **셀토스(보직자·예약 없는 이용)의 연락 감소를 핵심 지표로** 본다. 차량 키 태그에도 QR을 붙인다.
- **측정**: 담당자 확인·연락 건수, 반납 후 24시간 내 접수율, 반납→등록 리드타임, 담당자 1건 처리 시간, 주차 위치(층 포함) 기재율 — 현행 기준값(사전 2주 측정)과 비교. n8n 월 실행 수 실측(D8 판단 자료).
- **부수 효과**: 담당자 확정값 = OCR 평가 라벨(실사진 평가 세트 확보).

### Phase 5 — OCR API 연동 · 비교 평가 (W7~W8 병행)
- 🛑 **STOP**: 실사진을 **외부 OCR API**로 보내기 전 보안성 검토 승인 확인. 승인 전에는 합성 이미지·Mock OCR만.
- **작업**: `packages/ocr` — 공급자별 `OcrRequestBuilder`(Claude Vision 구조화 추출 / Google Vision / CLOVA) · `OcrNormalizer` · 규칙 후처리(부록 A.1), WF-01 판독 단계 활성화, 층 표기 판독값과 보직자 선택 비교(BR-08), 실사진 평가 → 공급자 선택(종류별 가능) → ADR.
- **Gate**
  - [ ] §11.6 목표 기준 달성, 또는 미달 시 원인·대안 보고서 작성 후 사람 승인
  - [ ] 공급자·모델·프롬프트 버전이 `ocr_runs`에 기록됨, 판독 실패·OCR 장애가 접수·확정을 막지 않음(장애 주입 테스트)
  - [ ] 월 추정 비용이 §8.6 범위 이내

### Phase 6 — 장소·경로 예상거리 (W9)
- 🛑 **STOP**: 키 발급·외부 API 사용 승인 확인 전 실호출 금지.
- **작업**: `KakaoLocalPlaceSearch`, `KakaoMobilityRoute`, `NaverDirectionsRoute`, `FallbackRoute`, 쿼터 카운터·경고, 녹화 fixture 계약 테스트, 콘솔 참고값·편차 경고(BR-04).
- **Gate**
  - [ ] 계약 테스트 통과(CI는 녹화본만 사용)
  - [ ] 실제 키로 수동 검증 5건(기지 → 주요 목적지 왕복) 결과를 progress.md에 기록(지도 앱 거리와 비교)

### Phase 7 — 그룹웨어 등록 고도화 (W9~W10 · 협의에 따라 변동)
- 🛑 **STOP**: 연동 방식(§9.2) 결정과 보안 승인(확장 설치 정책 등) 확인 전 착수 금지. 실서버 쓰기 전 매번 승인.
- **작업**: 결정된 방식 구현 — **C2 브라우저 확장**(확정값 채우기, 사진 첨부 가능 여부 검증, 예약 목록 읽기 → `extension` 예약 소스) 또는 A(공식 API, 사외 접근 가능 시). 등록 후 그룹웨어 화면에서 사람이 대조.
- **Gate**
  - [ ] 테스트 등록 10건이 그룹웨어 화면 값과 100% 일치(대조 체크리스트)
  - [ ] (C2) 예약 목록 자동 전송으로 CSV 업로드가 필요 없어짐을 확인
  - [ ] 잘못 등록된 경우의 삭제/정정 절차 문서화

### Phase 8 — 2차 파일럿 · 운영 준비 (준비 W11 + 파일럿 W12~W14)
- **작업**: Supabase Pro 전환·백업 복구 리허설, n8n 요금제 확정(D8), 모니터링(Vercel·Supabase·n8n 오류 알림), 비용 모니터링, 사진 보존기간 삭제(WF-05) 운영 확인, 사용자 가이드(보직자 1페이지·담당자 가이드), 운영 매뉴얼(`docs/runbook.md`: 배포·마이그레이션·워크플로우 반영·키 교체·장애 대응), KPI 리포트 자동화(FR-15).
- **Gate**
  - [ ] 보안 점검 체크리스트(§10) 통과
  - [ ] 2차 파일럿 KPI 리포트(아래) — 1차 대비 판독·연동 효과 포함

**파일럿 KPI (목표는 현행 측정 후 확정)**
| 지표 | 측정 | 목표(안) |
|---|---|---|
| 담당자 확인·연락 건수 | 월간 건수 vs 현행(셀토스 월 약 9~13건) | 90% 이상 감소 |
| 반납 후 24시간 내 접수율 | 접수 시각 − 예약 종료 | 95% 이상 |
| 반납 → 일지 등록 기간 | 등록일 − 운행일 | 1영업일 이내 |
| 담당자 1건 처리 시간 | 콘솔 열람 ~ 등록 완료 | 1분 이내(C1) |
| 도착누계 오류 | 출발누계 역전·정정·누계 공백(미기록 운행) 건수 | 0건 |
| 주차 위치(층 포함) 기재율 | 층·구역 모두 기재 비율(운행자 입력 필수 항목) | 100% |
| 반납 소요 시간 | [반납하기] ~ 반납 완료(앱 측정, 중앙값) | 1분 이내 |
| 판독값 수정률 (2차) | 담당자가 판독값을 고친 비율 | 10% 이하 |

### Backlog (확장)
- **사내 OCR 모델 연계 (장기 과제)**: 사내 OCR 모델을 공급자 하나(`internal-ocr`)로 추가 → 같은 평가 세트로 비교 → 기준 충족 시 종류별로 전환. 앱·n8n 구조 변경 없이 `OcrRequestBuilder`/`OcrNormalizer`와 WF-01 공급자 스위치만 추가한다. 사외 전송이 줄어드는 효과
- n8n 자체 호스팅(국내 리전) 전환 — 실행량·데이터 위치 요건 발생 시
- 사내 SSO 연동(회사 IdP가 지원하는 방식으로)
- 법인카드 사용내역 업로드 → 주유 기록 자동 대사(정산 업무 연계)
- 모바일 **예약 생성**(날짜 `YYYY-MM-DD`, 시간 08:00~20:00 30분 단위 검증 포함)
- 층별 QR/NFC 스티커(층 선택 자동 입력 — 운행자 확인 후 반영), 주차장 층 색상 규칙 대조
- 차량별 보정계수 자동 학습(실제/예상 거리 비율)
- 관리 통계(차량별 운행·주유 추이)

---

## 13. 미결정 사항과 기본 가정

| # | 항목 | 기본 가정(구현 기본값) | 결정 주체 |
|---|---|---|---|
| D1 | 그룹웨어 등록 방식 | C1로 시작 → C2(확장) → A는 사외 API 제공 시 | 기업부설연구소 (보안성 검토 포함) |
| D2 | 예약 정보 가져오기 | 1차 파일럿 csv 업로드 → C2 확장 자동 전송 | 기업부설연구소 · GA센터 1팀 |
| D3 | 알림 채널 | 회사 메일(SMTP), 필요 시 SMS — 사내 메신저는 폐쇄망이라 제외 | 기업부설연구소 |
| D4 | OCR API | Vision LLM(Claude) 기본 후보, Phase 5에서 범용 OCR·CLOVA와 비교해 종류별 결정 | 기업부설연구소 |
| D5 | 외부 클라우드·API 사용 승인 | 보안성 검토 후 실데이터 사용(호스팅·DB·n8n·OCR·지도) | 보안성 검토 부서 |
| D6 | 웹 호스팅 | Vercel Pro, 함수 리전 서울 | 기업부설연구소 |
| D7 | DB·인증·저장소 | Supabase 서울 리전, 1차 파일럿 Free → 운영 Pro | 기업부설연구소 |
| D8 | n8n 운영 방식 | 1차 파일럿 n8n Cloud Starter → 실행량·데이터 위치 요건에 따라 Pro 또는 자체 호스팅(국내 리전) | 기업부설연구소 · 보안성 검토 부서 |
| D9 | 로그인 방식 | 회사 메일 OTP + 사전 등록 사용자, SSO는 추후 | 기업부설연구소 |
| D10 | 사진 보관 기간 | 90일 | GA센터 · 보안성 검토 부서 |
| D11 | 목적지·사용목적 입력 주체 | 예약에 있으면 자동, 없으면 보직자 칩 선택 | 현업 · GA센터 1팀 |
| D12 | 리마인드 정책 | 종료+30분, 익영업일 09:00, 야간 금지, 30분 주기 점검 | 현업 · GA센터 1팀 |
| D13 | 경유지·주유금액 입력 형식 / 파일럿 대상 | `, ` 구분 / 숫자만 · 업무차량 3대, 1차 2주 · 2차 2~4주 | 화면 확보 후 · 현업 |
| D14 | 클라우드 비용 결제·계정 소유 | 조직 명의 계정, 법인카드 결제, 관리자 2인 | 기업부설연구소 · 비용 부서 |

**조직 맥락 — 확인 완료 (2026-12-15 현업 답변)**

| 질문 | 답변 | 설계 반영 |
|---|---|---|
| 차량 예약은 누가 하는가 | 보통 실제 이용할 담당자. **보직자는 예약 없이 이용하기도 함** | 리마인드는 예약자에게(FR-09), 예약 없는 이용은 QR 접수 + BR-23 |
| 차량 대수·이용 빈도 | 스타리아 2대(매일), 셀토스 1대(주 2~3회) | 월 50~100건, 사진 110~300장 → 비용·실행량 재산정(§7.8, §8.6) |
| 현행 확인·연락 기준 | 스타리아는 담당자가 직접 입력, 셀토스는 이용할 때마다 연락 | KPI 기준값 = 셀토스 월 약 9~13건(파일럿 전 실측으로 확인) |
| 주유 영수증 실물 제출 | 없음 | 영수증 사진이 유일한 증빙 → 중앙 보관·그룹웨어 첨부(§4.2) |
| 모바일에서 사내 시스템 접속 | 가능(별도 앱) | 담당자·운행자의 그룹웨어 확인 경로로 활용 |
| 사내 메신저 연동 | **폐쇄망이라 외부에서 접근 불가** | 알림은 회사 메일(SMTP), 필요 시 SMS(D3) |
| 그룹웨어 화면 캡처 | 추후 제공 | §3 명세는 캡처 확보 후 갱신(Phase 7 착수 조건) |

**남은 확인 질문 (답에 따라 설계가 달라지는 항목)**
1. **예약 없이 이용한 운행의 그룹웨어 일지는 어떻게 처리하는가?**(사후 예약 생성, 예약정보 없이 작성 가능 여부) → BR-23, §9 등록 흐름
2. 정산 담당자가 그룹웨어에서 **타인 예약의 일지**를 어떻게 작성하는가?(화면 캡처로 확인) → §9 등록 방식, Mock 그룹웨어
3. **그룹웨어에 사외에서 접근 가능한가, 예약 목록 내보내기·API가 있는가?** → 예약 가져오기(D2)·등록 방식(D1)
4. **외부 클라우드(SaaS) 사용 시 보안성 검토 절차·기준(국외 이전 포함)은?** → D5·D8
5. 회사 메일이 외부 발송 메일(OTP·알림)을 정상 수신하는가, 휴대폰 사내 앱에서 메일 확인이 가능한가? → 로그인·알림 채널
6. 차량별 주차장의 **층 구성·구역 구분·기둥 표기 체계**(구역 수, 번호 범위, 기둥에 층 표기가 있는지) → 반납 위치 선택 화면의 층·구역 버튼, 배치도 형태, 대조 패턴
7. 클라우드 계정용 **조직 메일·결제 수단** → D14

---

## 14. 인계 체크리스트 (현업·GA센터 1팀 → 기업부설연구소 제공 자료)
- [ ] 그룹웨어 화면 캡처(**추후 제공 예정** — 확보 전에는 §3 기준으로 Mock 구현): 차량 예약, 차량 일지 등록(**담당자 계정 기준** 빈 화면/입력 완료 화면), 주유대장 섹션, 사진 첨부, 저장 후 화면, 오류 메시지, 예약 목록(내보내기 기능 포함)
- [ ] 사용목적 드롭다운 옵션 목록, 지불방법 옵션 목록
- [ ] 차량 목록(스타리아 2대·셀토스 1대): 차량번호, 유종, 고정 주차장명, 주차장 주소
- [ ] 예약 없는 이용 운행의 그룹웨어 일지 처리 방법(사후 예약 여부)
- [ ] 주차장별 **층 구성·구역 구분**과 기둥 표기 체계(사진 + 간단한 배치 스케치, 예: 층 `B1~B3`, 구역 `A~F`, 번호 `01~20`, 출입 램프·엘리베이터 위치, 기둥에 층 표기가 있는지)
- [ ] 차종별 계기판 사진 샘플(ODO 표시 방법 확인용), 주유 영수증 샘플(주유소 2~3곳)
- [ ] 보직자 명단·직위·회사 메일, 정산 담당자 지정
- [ ] 현행 기준값: 셀토스 최근 1~2개월 이용·연락 건수(추정치 월 약 9~13건 확인), 일지 등록 소요일
- [ ] 법인카드 끝 4자리 목록(선택, BR-13)
- [ ] 기업부설연구소 담당자, 보안성 검토 요청 경로, **클라우드 계정용 조직 메일·결제 수단**

---

## 부록 A. 사진 판독 후처리 규칙·스키마

> 프롬프트·규칙은 `packages/ocr/`에 버전과 함께 저장하고, 변경 시 평가 하네스로 회귀 확인한다. 결과는 아래 Zod 스키마로 통일해 공급자와 무관하게 같은 형식으로 저장한다.

### A.1 범용 OCR(Google Vision·Azure Read·CLOVA General) 후처리 규칙
**계기판 ODO**
1. 텍스트 블록에서 숫자 토큰 추출(콤마·공백 제거). 소수점이 있는 토큰은 제외(TRIP은 소수점 표시가 흔함).
2. `ODO`·`누적`·`TOTAL` 라벨과 같은 줄이거나 가장 가까운 숫자 토큰을 우선한다.
3. `TRIP`·`A`·`B`·`주행가능`·`DTE`·`km/h`·`L/100km`·`km/L`·시각 패턴 인접 숫자는 제외한다.
4. 남은 후보 중 [출발누계, 출발누계 + `MAX_KM_PER_TRIP`] 범위만 유지한다(예상값으로 고르지 않는다).
5. 후보가 정확히 1개면 값으로, confidence는 엔진 신뢰도·라벨 근접 여부로 산정. 0개 또는 2개 이상이면 null.

**주차 기둥·층 (대조용 · 선택 기능 — 값은 운행자 입력이 기준, BR-08)**
1. 블록 텍스트 정규화: 전각→반각, `–`·`—`·`ㅡ`→`-`, 공백 제거, 대문자화.
2. `pillarPattern` 매칭 토큰을 박스 면적이 큰 순으로 정렬 → 1순위 `pillar`, 나머지 `candidates`.
3. 층 토큰: `floors` 목록 또는 `floorAliases`(예 `지하2층`→`B2`) 매칭 → 있으면 `floor`(운행자 입력과 비교, BR-08), 없으면 null.
4. 결과는 `parking_check`(MATCH / MISMATCH / UNREAD)만 정한다. 판독값으로 주차 텍스트를 채우거나 바꾸지 않는다.

**주유 영수증**
1. 박스 y 좌표로 줄 단위 정렬.
2. 금액: `합계`·`결제금액`·`승인금액`·`받을금액` 라벨 줄의 금액 우선. 없으면 `원`이 붙은 최대 금액(confidence low).
3. 일시: `YYYY[-./]MM[-./]DD` + `HH:mm(:ss)?`. 여러 개면 `승인` 인접 우선.
4. 카드 끝 4자리: 마스킹 패턴(예 `\*{2,}[-\s]?(\d{4})`). 승인번호: `승인번호` 라벨 인접 6~10자리.
5. 유종: `경유|디젤`→DIESEL, `고급휘발유`→PREMIUM_GASOLINE, `휘발유|가솔린`→GASOLINE, `LPG`→LPG.
6. `취소` 문구가 있으면 `is_cancelled = true`(BR-20).

### A.2 출력 스키마 (Zod) — 모든 공급자 공통, Vision LLM 구조화 출력 스키마로도 사용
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
  floor: z.string().nullable(),        // 사진에 층 표기가 있을 때만. 없으면 null (운행자 입력이 기준 — 대조에만 사용)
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

### A.3 Vision LLM 프롬프트 요지
- **계기판**: "총 누적 주행거리(ODO)만 읽는다. TRIP A/B, 주행가능거리, 속도, 연비, 시계, 외기온도는 무시한다. ODO가 보이지 않거나 숫자 일부가 불확실하면 `odometer_km`를 null로 두고 `issue`에 이유를 적는다. 추측하지 않는다 — 틀린 숫자보다 null이 낫다. 단위가 mile이면 note에 적고 confidence를 low로 둔다." (예상값·출발누계는 넣지 않는다 — 앵커링 방지)
- **주차**: 주차장 프로필의 표기 예시(예: "기둥 표기 예: A-04, C-12 / 층 목록: B3, B2, B1, 1F")를 넣는다. 가장 가까이·크게 보이는 기둥 표기를 `pillar`로. **층 표기가 사진에 없으면 floor는 null**(추정 금지). 결과는 `pillarPattern`으로 재검증한 뒤 **운행자 입력과 비교만** 한다(BR-08).
- **영수증**: "결제 총액은 할인·포인트 적용 후 실제 승인 금액. 날짜·시간은 승인 일시 기준. 카드번호는 마스킹되지 않은 끝 4자리만."
- 프롬프트에 이름·차량번호·예약 정보를 넣지 않는다(§10 최소 전송).

---

## 부록 B. 예시 데이터 (fixture 시드 초안)
```json
{
  "users": [
    { "name": "홍길동", "title": "실장", "role": "DRIVER", "notifyChannel": "email" },
    { "name": "이OO", "title": "매니저", "role": "DRIVER", "notifyChannel": "email" },
    { "name": "김정산", "dept": "GA센터 1팀", "role": "STAFF", "notifyChannel": "email" }
  ],
  "vehicles": [
    { "plateNo": "12가3456", "model": "셀토스", "fuelType": "GASOLINE", "homeLot": "OO주차장", "qrCode": "v_7Kq2xR", "distanceFactor": 1.0 },
    { "plateNo": "34나5678", "model": "스타리아", "fuelType": "DIESEL", "homeLot": "OO주차장", "qrCode": "v_Pm4sW9", "distanceFactor": 1.0 },
    { "plateNo": "56다7890", "model": "스타리아", "fuelType": "DIESEL", "homeLot": "OO주차장", "qrCode": "v_Zt8dL3", "distanceFactor": 1.0 }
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
    "startOdometerKm": 12340, "intake": { "floor": "B2", "destination": "OO시청" },
    "ocr": { "provider": "mock", "odometer_km": 12391, "pillar": "A-04", "floor": null }, "estDistanceKm": 48,
    "finalArrivalKm": 12391, "distanceKm": 51, "parking": "OO주차장 B2 A-04",
    "notifications": [], "parkingShareTo": "이OO (15:00 예약)"
  },
  "exampleUnreservedTrip": {
    "plateNo": "12가3456", "reservationKey": null, "startedAt": "2026-12-16 10:00",
    "intake": { "destination": "OO구청", "purpose": "업무협의", "floor": "B1" },
    "flags": ["NO_RESERVATION"], "note": "BR-23: 시작 시각·목적지 필수, 담당자 확인 대상"
  }
}
```

## 부록 C. 참고 (착수 시 최신 내용 재확인)
- Supabase 요금(Free 일시정지·Pro): https://supabase.com/pricing · 일시정지 안내: https://supabase.com/docs/guides/platform/free-project-pausing
- Supabase 리전(서울 ap-northeast-2): https://supabase.com/docs/guides/platform/regions
- n8n 요금(Cloud 실행 횟수): https://n8n.io/pricing
- n8n Sustainable Use License(자체 호스팅 사내 사용): https://docs.n8n.io/sustainable-use-license/
- Vercel Hobby 비상업 제한(공정 사용 지침): https://vercel.com/docs/limits/fair-use-guidelines · 요금: https://vercel.com/pricing
- Anthropic 상용 약관(고객 콘텐츠 학습 금지): https://www.anthropic.com/legal/commercial-terms · Claude API 문서: https://platform.claude.com/docs
- Google Cloud Vision 요금: https://cloud.google.com/vision/pricing
- Azure AI Vision 요금(F0 무료 등급): https://azure.microsoft.com/pricing/details/cognitive-services/computer-vision/
- CLOVA OCR 가이드(요금 구조): https://guide.ncloud-docs.com/docs/clovaocr-spec
- Gemini API 추가 약관(무료 등급 데이터 사용): https://ai.google.dev/gemini-api/terms
- 카카오 개발자 쿼터 안내: https://developers.kakao.com/docs/latest/ko/getting-started/quota
- 카카오모빌리티 개발자(길찾기·요금): https://developers.kakaomobility.com
- 네이버 클라우드 Maps Directions 5: https://guide.ncloud-docs.com/docs/maps-direction5-api

## 부록 D. n8n 워크플로우 규약
1. **이름**: `WF-01 접수 후처리`처럼 ID + 한국어 이름. 파일명 `n8n/workflows/wf-01-trip-received.json`.
2. **업무 로직 금지**: IF·Switch 노드는 공급자·채널 선택, 응답 유무 같은 **흐름 제어만**. 금액·누계·일정 판단은 앱 API 결과를 따른다. Code 노드는 서명 계산·형식 변환에만 쓰고 20줄 이내로 유지.
3. **보안**: 웹훅 첫 단계에서 HMAC 서명·타임스탬프 검증(실패 시 401, 이후 단계 실행 안 함). 내부 API 호출에는 서명 헤더·`Idempotency-Key`(= `eventId` + 단계명). 자격증명은 n8n Credentials로만.
4. **실행 데이터**: 워크플로우 설정에서 성공한 운영 실행 데이터 저장 안 함, 실패 실행은 보관 기간을 짧게(인스턴스 설정 — 착수 시 n8n 문서로 확인). 개인정보가 담긴 필드는 오류 메시지에 넣지 않는다.
5. **신뢰성**: 외부 호출 노드는 타임아웃·재시도(지수 백오프 2회)를 명시. 모든 워크플로우에 오류 워크플로우 WF-99 연결. 같은 이벤트가 두 번 와도 결과가 같도록(앱 멱등키) 설계.
6. **환경 분리**: 로컬·스테이징·운영의 기본 URL은 n8n 변수/환경변수로 주입하고 JSON에 하드코딩하지 않는다. 테스트용 웹훅 트리거는 로컬에서만 활성화.
7. **버전 관리**: 변경은 로컬에서 만들고 `pnpm n8n:export` → 커밋 → 계약 테스트 통과 → 🛑 승인 후 운영 반영. 운영에서 긴급 수정했다면 당일 내보내기·커밋.

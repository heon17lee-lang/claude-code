"""src/*.js 와 prompts/*.txt 를 묶어 n8n 에 가져올 워크플로우 파일을 만든다.

사용법: python3 build_workflow.py  →  ai-news-collector.json
코드는 src/, 카드 기본 프롬프트는 prompts/ 를 고치고 다시 실행한 뒤 n8n 에 다시 가져온다.
"""
import json
import re
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
NS = uuid.UUID("6f0d7c1e-3a52-4f0a-9c55-2b7f1d1a9e10")
# 결과 페이지 주소의 끝부분. 주소를 아는 사람만 열 수 있도록 짐작하기 어려운 값을 붙여 둔다.
PAGE_PATH = "ai-news-7k2qx9mfd4"
# 사이트의 글과 이미지를 넣을 Supabase 프로젝트 주소. 비워 두면 올리지 않는다. 비밀 키는 여기 적지 않고 n8n 자격증명(Supabase API)에 넣는다
SITE_URL = "https://heon17lee-lang.github.io/daily-ai-brief/"  # 메일의 링크가 가리킬 아카이브 사이트
# n8n 에 만들어 둔 자격증명의 이름. 종류와 이름이 같은 것이 하나 있으면 파일을 가져올 때 저절로 연결된다
TEXT_KEY = {"googlePalmApi": "Google Gemini 90일 무료(9/20~)"}
IMAGE_KEY = {"googlePalmApi": "Gemini 이미지용"}
MAIL_KEY = {"gmailOAuth2": "Gmail(7/14)"}
SUPABASE_KEY = {"supabaseApi": "Daily AI Supabase"}
SUPABASE_URL = "https://ndtqpsvxltlhwoliaosw.supabase.co"


def node(name, type_, version, pos, params, **extra):
    return {"parameters": params, "id": str(uuid.uuid5(NS, name)), "name": name, "type": f"n8n-nodes-base.{type_}",
            "typeVersion": version, "position": pos, **extra}


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def code(name, file, pos, **extra):
    js = re.sub(r"^//#include (\S+)\n", lambda m: read(f"src/{m[1]}"), read(f"src/{file}"), flags=re.M)
    # n8n 의 코드 실행기가 제때 응답하지 않으면(Task request timed out) 실행 전체가 멈춘다. 그때 스스로 다시 해 본다
    return node(name, "code", 2, pos, {"jsCode": js}, retryOnFail=True, maxTries=3, waitBetweenTries=2000, **extra)


def named(key):
    return {"credentials": {type_: {"id": None, "name": name} for type_, name in key.items()}}


def supabase(name, pos, url, headers, body, options, method="POST", **extra):
    return node(name, "httpRequest", 4.2, pos, {
        "method": method, "url": "=" + url.removeprefix("="),
        "authentication": "predefinedCredentialType", "nodeCredentialType": "supabaseApi",
        **({"sendHeaders": True, "headerParameters": {"parameters": [{"name": k, "value": v} for k, v in headers.items()]}} if headers else {}),
        **({"sendBody": True, **body} if body else {}), "options": {"timeout": 60000, **options},
    }, retryOnFail=True, maxTries=3, waitBetweenTries=5000, **named(SUPABASE_KEY), **extra)


def gmail(name, pos):
    # 여기에는 "실패하면 다시(retryOnFail)" 를 켜지 않는다. 한 명만 실패해도 모두에게 다시 보내기 때문이다. 실패한 사람은 [못 보낸 메일] 이 골라낸다
    return node(name, "gmail", 2.1, pos, {
        "sendTo": "={{ $json.to }}", "subject": "={{ $json.subject }}", "emailType": "html", "message": "={{ $('메일 쓰기').first().json.html }}",
        "options": {"appendAttribution": False, "senderName": "DAILY AI BRIEF"},
    }, onError="continueRegularOutput", webhookId=str(uuid.uuid5(NS, name)), **named(MAIL_KEY))


def condition(left, type_, operation, right=None):
    op = {"type": type_, "operation": operation}
    if right is None:
        op["singleValue"] = True
    return {"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "strict", "version": 2},
                           "combinator": "and",
                           "conditions": [{"id": str(uuid.uuid5(NS, left)), "leftValue": left, "rightValue": "" if right is None else right, "operator": op}]},
            "options": {}}


nodes = [
    # 결과 페이지: 웹훅 주소를 브라우저로 열면 HTML 페이지로 답한다
    node("결과 페이지 열기", "webhook", 2, [-480, 420],
         {"path": PAGE_PATH, "responseMode": "responseNode", "options": {}}, webhookId=str(uuid.uuid5(NS, PAGE_PATH))),
    code("저장본 확인", "00_open.js", [-240, 420]),
    node("저장본이 있으면", "if", 2.2, [0, 420], condition("={{ $json.use_saved }}", "boolean", "true")),
    # 수집
    node("평일 09:00", "scheduleTrigger", 1.2, [-60, 0],
         {"rule": {"interval": [{"field": "cronExpression", "expression": "0 9 * * 1-5"}]}}),
    node("직접 실행", "manualTrigger", 1, [-60, 200], {}),
    code("쉬는 날 확인", "00_holiday.js", [120, 100]),
    code("수집 대상", "01_targets.js", [300, 100]),
    node("페이지 받기", "httpRequest", 4.2, [480, 100], {
        "url": "={{ $json.url }}",
        "sendHeaders": True,
        "headerParameters": {"parameters": [{"name": "User-Agent", "value": "DailyAIBrief/1.0 (n8n)"}]},
        "options": {
            "batching": {"batch": {"batchSize": 1, "batchInterval": 1000}},
            "redirect": {"redirect": {"followRedirects": False}},
            "response": {"response": {"fullResponse": True, "neverError": True, "responseFormat": "text", "outputPropertyName": "data"}},
            "timeout": 20000,
        },
    }, onError="continueRegularOutput"),
    code("받은 결과 확인", "02_received.js", [720, 100]),
    node("다시 받을 곳이 있으면", "if", 2.2, [960, 100], condition("={{ $json.retry }}", "boolean", "true")),
    node("사이트 잠시 기다리기", "wait", 1.1, [720, 300], {"amount": "={{ $json.wait }}", "unit": "seconds"},
         webhookId=str(uuid.uuid5(NS, "사이트 잠시 기다리기"))),
    code("기사 추출", "02_extract.js", [1200, 100]),
    # 결과가 0건이어도 페이지는 만들어지도록 항상 다음 노드로 넘긴다
    code("중복 통합·점수", "03_merge.js", [1440, 0], alwaysOutputData=True),
    # 분기 1: 웹페이지
    code("결과 페이지 만들기", "04_page.js", [1680, -100]),
    node("페이지 보내기", "respondToWebhook", 1.1, [1920, -100], {
        "respondWith": "text",
        "responseBody": "={{ $json.html }}",
        "options": {"responseHeaders": {"entries": [
            {"name": "Content-Type", "value": "text/html; charset=utf-8"},
            {"name": "Cache-Control", "value": "no-cache"},
        ]}},
    }),
    # 분기 2: 이미지 (지금은 프롬프트까지)
    node("핵심 5건", "filter", 2.2, [1680, 120], condition("={{ $json.selected === true }}", "boolean", "true")),
    code("카드 문구 요청", "05_request.js", [1920, 120]),
    node("AI 카드 문구 작성", "httpRequest", 4.2, [2160, 120], {
        "method": "POST",
        "url": "=https://generativelanguage.googleapis.com/v1beta/models/{{ $json.model }}:generateContent",
        "authentication": "predefinedCredentialType",
        "nodeCredentialType": "googlePalmApi",
        "sendBody": True,
        "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify($json.body) }}",
        # timeout: 답 한 번을 기다리는 최대 시간(밀리초), 90초. 넘으면 [AI 답 확인]이 다시 묻게 한다
        "options": {"timeout": 90000, "response": {"response": {"fullResponse": True, "neverError": True}}},
    }, onError="continueRegularOutput", **named(TEXT_KEY)),
    code("AI 답 확인", "06_answer.js", [2400, 120]),
    node("다시 물어야 하면", "if", 2.2, [2640, 120], condition("={{ $json.retry }}", "boolean", "true")),
    node("잠시 기다리기", "wait", 1.1, [2400, 300], {"amount": "={{ $json.wait }}", "unit": "seconds"},
         webhookId=str(uuid.uuid5(NS, "잠시 기다리기"))),
    node("기본 프롬프트", "set", 3.4, [2880, 40], {
        "assignments": {"assignments": [
            {"id": str(uuid.uuid5(NS, k)), "name": k, "type": "string", "value": read(f"prompts/{f}.txt")} for k, f in (("그림", "picture"), ("표지", "cover"))
        ]},
        "includeOtherFields": True,
        "options": {},
    }),
    code("카드 내용 6장", "07_cards.js", [3120, 40]),
    # 완성되면(true) 이미지 생성으로, 실패하면(false) 알림으로
    node("문구가 완성되면", "if", 2.2, [3360, 40], condition("={{ !$json.error }}", "boolean", "true")),
    node("카드 문구 실패 알림", "stopAndError", 1, [3600, 260], {"errorMessage": "=카드 문구 실패: {{ $json.error }}"}),
    # 이미지 생성: 만들 때마다 요금이 든다. 2K 1장에 그림값 약 $0.05 + 모델이 생각한 만큼(생각수준: MINIMAL, MEDIUM, HIGH)
    node("이미지 설정", "set", 3.4, [3600, 40], {
        "assignments": {"assignments": [{"id": str(uuid.uuid5(NS, k)), "name": k, "type": "string", "value": v} for k, v in (
            ("이미지모델", "gemini-nano-banana-2.1"), ("해상도", "2K"), ("생각수준", "MINIMAL"), ("그림그릴카드", "1,2,3,4,5,6"))]},
        "includeOtherFields": True,
        "options": {},
    }),
    code("글꼴 받기", "08_fonts.js", [3840, 40]),
    code("이미지 요청", "08_image_request.js", [4080, 40]),
    node("이미지 만들기", "httpRequest", 4.2, [4320, 40], {
        "method": "POST",
        "url": "=https://generativelanguage.googleapis.com/v1beta/models/{{ $json.next.model }}:generateContent",
        "authentication": "predefinedCredentialType",
        "nodeCredentialType": "googlePalmApi",
        "sendBody": True,
        "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify($json.next.body) }}",
        # 답(그림 1장에 몇 MB)은 파일로 받는다. n8n 2.x 는 파일을 디스크에 두므로 메모리가 쌓이지 않는다
        "options": {"timeout": 120000,
                    "response": {"response": {"fullResponse": True, "neverError": True, "responseFormat": "file", "outputPropertyName": "answer"}}},
    }, onError="continueRegularOutput", **named(IMAGE_KEY)),
    code("카드 그리기", "09_draw.js", [4560, 40]),
    # 완성된 카드는 용량이 커서 "카드 그리기" 에만 두고, 다음 노드로는 진행 상황만 넘긴다 (메모리 절약)
    node("진행 상황만 넘기기", "set", 3.4, [4800, 40], {
        "assignments": {"assignments": [{"id": str(uuid.uuid5(NS, "진행 " + k)), "name": k, "type": t, "value": f"={{{{ $json.{k} }}}}"}
                                        for k, t in (("run", "number"), ("page", "number"), ("result", "string"), ("more", "boolean"), ("wait", "number"), ("next", "object"))]},
        "options": {},
    }),
    node("더 그릴 그림이 있으면", "if", 2.2, [5040, 40], condition("={{ $json.more }}", "boolean", "true")),
    node("다음 그림까지 기다리기", "wait", 1.1, [4560, 240], {"amount": "={{ $json.wait }}", "unit": "seconds"},
         webhookId=str(uuid.uuid5(NS, "이미지 잠시 기다리기"))),
    code("카드 모으기", "10_collect.js", [5280, 40]),
    code("카드뉴스 완성", "11_finish.js", [5520, 40]),
    # 사이트에 올리기: 이미지는 Supabase 보관함에, 글은 cards 표에 넣는다. 올리지 못하면 3번까지 다시 해 보고, 그래도 안 되면 그 노드에서 멈춰 이유를 보여준다
    # 아래쪽 분기(그림 실패 알림)가 실행을 멈출 수 있으므로, 먼저 실행되도록 더 위에 둔다
    node("사이트 설정", "set", 3.4, [5760, -160], {
        "assignments": {"assignments": [{"id": str(uuid.uuid5(NS, k)), "name": k, "type": "string", "value": v} for k, v in (("Supabase주소", SUPABASE_URL), ("사이트주소", SITE_URL))]},
        "options": {},
    }, executeOnce=True),
    code("올릴 이미지", "12_upload.js", [6000, -160]),
    supabase("이미지 올리기", [6240, -160], "={{ $json.base }}/storage/v1/object/cards/{{ $json.path }}",
             {"x-upsert": "true", "cache-control": "max-age=31536000"},
             {"contentType": "binaryData", "inputDataFieldName": "file"}, {"batching": {"batch": {"batchSize": 4, "batchInterval": 300}}}),
    code("올릴 글", "13_rows.js", [6480, -160]),
    supabase("글 올리기", [6720, -160], "={{ $json.base }}/rest/v1/cards?on_conflict=date,page&select=date,page,title,published",
             {"Prefer": "resolution=merge-duplicates,return=representation"},
             {"specifyBody": "json", "jsonBody": "={{ JSON.stringify($json.rows) }}"}, {}),
    # 메일: 글이 사이트에 올라간 뒤에 보낸다. 자동 실행이면 active, 직접 실행이면 tester 인 사람만 받는다
    supabase("받는 사람", [6960, -160], "={{ $('올릴 이미지').first().json.base }}/rest/v1/subscribers?select=email&{{ $('쉬는 날 확인').first().json.auto ? 'active' : 'tester' }}=is.true&order=email&limit=1000",
             {}, {}, {"response": {"response": {"fullResponse": True}}}, method="GET", executeOnce=True),
    code("메일 쓰기", "14_mail.js", [7200, -160]),
    # Gmail 은 1분에 보낼 수 있는 양이 정해져 있어 40명씩 1분 간격으로 보낸다. 다 보내면 위쪽 출구로 나가고, 못 보낸 사람에게만 한 번 더 보낸다
    node("40명씩", "splitInBatches", 3, [7440, -160], {"batchSize": 40, "options": {}}),
    gmail("메일 보내기", [7680, -60]),
    node("메일 1분 쉬기", "wait", 1.1, [7920, -60], {"amount": "={{ $('40명씩').context.noItemsLeft ? 0 : 60 }}", "unit": "seconds"},
         webhookId=str(uuid.uuid5(NS, "메일 1분 쉬기"))),
    code("못 보낸 메일", "15_unsent.js", [7680, -260]),
    node("메일 잠시 기다리기", "wait", 1.1, [7920, -260], {"amount": 60, "unit": "seconds"}, webhookId=str(uuid.uuid5(NS, "메일 잠시 기다리기"))),
    gmail("못 보낸 메일 다시 보내기", [8160, -260]),
    code("메일 결과", "16_mail_result.js", [8400, -260]),
    # 모두 나오면(true) 끝, 실패한 그림이 있으면(false) 알림으로
    node("그림이 모두 나왔으면", "if", 2.2, [5760, 40], condition("={{ $json.ok }}", "boolean", "true")),
    node("그림 실패 알림", "stopAndError", 1, [6000, 160],
         {"errorMessage": "=AI 그림 실패: {{ $input.all().map(i => i.json.page + '번 카드 - ' + i.json.why).join(' / ') }}. 카드 6장은 기본 그림을 넣어 완성됨"},
         executeOnce=True),
    # 수집 이상 알림
    node("수집 이상 확인", "filter", 2.2, [1440, 360], condition("={{ $json.alert }}", "boolean", "true")),
    node("이상 알림", "stopAndError", 1, [1680, 360],
         {"errorMessage": "=수집 이상: {{ $input.all().map(i => i.json.name + ' - ' + i.json.status + ' (' + i.json.message + ')').join(' / ') }}. 나머지 사이트 결과는 정상 반영됨"},
         executeOnce=True),
]


def link(*targets):
    return {"main": [[{"node": t, "type": "main", "index": 0} for t in targets]]}


workflow = {
    "name": "데일리 AI 뉴스 큐레이션 - 뉴스 수집·선정 PoC",
    "nodes": nodes,
    "connections": {
        "평일 09:00": link("쉬는 날 확인"),
        "직접 실행": link("쉬는 날 확인"),
        "쉬는 날 확인": link("수집 대상"),
        "수집 대상": link("페이지 받기"),
        "페이지 받기": link("받은 결과 확인"),
        "받은 결과 확인": link("다시 받을 곳이 있으면"),
        "다시 받을 곳이 있으면": {"main": [[{"node": "사이트 잠시 기다리기", "type": "main", "index": 0}], [{"node": "기사 추출", "type": "main", "index": 0}]]},
        "사이트 잠시 기다리기": link("페이지 받기"),
        "기사 추출": link("중복 통합·점수", "수집 이상 확인"),
        "중복 통합·점수": link("결과 페이지 만들기", "핵심 5건"),
        "결과 페이지 만들기": link("페이지 보내기"),
        "핵심 5건": link("카드 문구 요청"),
        "카드 문구 요청": link("AI 카드 문구 작성"),
        "AI 카드 문구 작성": link("AI 답 확인"),
        "AI 답 확인": link("다시 물어야 하면"),
        "다시 물어야 하면": {"main": [[{"node": "잠시 기다리기", "type": "main", "index": 0}], [{"node": "기본 프롬프트", "type": "main", "index": 0}]]},
        "잠시 기다리기": link("AI 카드 문구 작성"),
        "기본 프롬프트": link("카드 내용 6장"),
        "카드 내용 6장": link("문구가 완성되면"),
        "문구가 완성되면": {"main": [[{"node": "이미지 설정", "type": "main", "index": 0}], [{"node": "카드 문구 실패 알림", "type": "main", "index": 0}]]},
        "결과 페이지 열기": link("저장본 확인"),
        "저장본 확인": link("저장본이 있으면"),
        "저장본이 있으면": {"main": [[{"node": "페이지 보내기", "type": "main", "index": 0}], [{"node": "쉬는 날 확인", "type": "main", "index": 0}]]},
        "이미지 설정": link("글꼴 받기"),
        "글꼴 받기": link("이미지 요청"),
        "이미지 요청": link("이미지 만들기"),
        "이미지 만들기": link("카드 그리기"),
        "카드 그리기": link("진행 상황만 넘기기"),
        "진행 상황만 넘기기": link("더 그릴 그림이 있으면"),
        "더 그릴 그림이 있으면": {"main": [[{"node": "다음 그림까지 기다리기", "type": "main", "index": 0}], [{"node": "카드 모으기", "type": "main", "index": 0}]]},
        "카드 모으기": link("카드뉴스 완성"),
        "다음 그림까지 기다리기": link("이미지 만들기"),
        "카드뉴스 완성": link("사이트 설정", "그림이 모두 나왔으면"),
        "사이트 설정": link("올릴 이미지"),
        "올릴 이미지": link("이미지 올리기"),
        "이미지 올리기": link("올릴 글"),
        "올릴 글": link("글 올리기"),
        "글 올리기": link("받는 사람"),
        "받는 사람": link("메일 쓰기"),
        "메일 쓰기": link("40명씩"),
        "40명씩": {"main": [[{"node": "못 보낸 메일", "type": "main", "index": 0}], [{"node": "메일 보내기", "type": "main", "index": 0}]]},
        "메일 보내기": link("메일 1분 쉬기"),
        "메일 1분 쉬기": link("40명씩"),
        "못 보낸 메일": link("메일 잠시 기다리기"),
        "메일 잠시 기다리기": link("못 보낸 메일 다시 보내기"),
        "못 보낸 메일 다시 보내기": link("메일 결과"),
        "그림이 모두 나왔으면": {"main": [[], [{"node": "그림 실패 알림", "type": "main", "index": 0}]]},
        "수집 이상 확인": link("이상 알림"),
    },
    # 주의: n8n 화면의 Import from File 은 이 설정을 가져오지 않는다. 화면에서 직접 넣어야 한다.
    # executionTimeout(초): 답이 아주 천천히 흘러오면 노드의 timeout 이 듣지 않으므로, 20분이 넘으면 통째로 끊는다
    "settings": {"executionOrder": "v1", "timezone": "Asia/Seoul", "executionTimeout": 1200},
    "active": False,
    "pinData": {},
}
out = ROOT / "ai-news-collector.json"
out.write_text(json.dumps(workflow, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("wrote", out)

# ───────── 메일 시험용 워크플로우 ─────────
# 저장된 글로 메일만 보낸다. 직접 실행만 있고 tester 에게만 가므로, 켜 둔 본 워크플로우와 따로 써도 서로 영향이 없다
base = "={{ $('시험 설정').first().json['Supabase주소'] }}/rest/v1"
answer = {"response": {"response": {"fullResponse": True}}}
send = gmail("메일 보내기", [960, 0])
del send["onError"]  # 시험이므로 실패하면 그 자리에서 멈춰 이유를 보여준다
test = {
    "name": "데일리 AI 뉴스 큐레이션 - 메일 시험 PoC",
    "nodes": [
        node("직접 실행", "manualTrigger", 1, [0, 0], {}),
        # 날짜: 2026-12-23 처럼 적으면 그날 글로, 비워 두면 가장 최근 글로 보낸다
        node("시험 설정", "set", 3.4, [192, 0], {
            "assignments": {"assignments": [{"id": str(uuid.uuid5(NS, "시험" + k)), "name": k, "type": "string", "value": v}
                                            for k, v in (("날짜", ""), ("Supabase주소", SUPABASE_URL), ("사이트주소", SITE_URL))]},
            "options": {},
        }),
        supabase("저장된 글 읽기", [384, 0], base + "/cards?select=*&published=is.true&order=date.desc,page.asc&limit=20{{ $json['날짜'] ? '&date=eq.' + $json['날짜'].trim() : '' }}",
                 {}, {}, answer, method="GET"),
        supabase("받는 사람", [576, 0], base + "/subscribers?select=email&tester=is.true&order=email&limit=20", {}, {}, answer, method="GET"),
        code("메일 쓰기", "20_mail_test.js", [768, 0]),
        send,
    ],
    "connections": {"직접 실행": link("시험 설정"), "시험 설정": link("저장된 글 읽기"), "저장된 글 읽기": link("받는 사람"),
                    "받는 사람": link("메일 쓰기"), "메일 쓰기": link("메일 보내기")},
    "settings": {"executionOrder": "v1", "timezone": "Asia/Seoul"},
    "active": False,
    "pinData": {},
}
out = ROOT / "mail-test.json"
out.write_text(json.dumps(test, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("wrote", out)

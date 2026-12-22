"""src/*.js 를 묶어 n8n 에 가져올 워크플로우 파일을 만든다.

사용법: python3 build_workflow.py  →  ai-news-collector.json
코드를 고칠 때는 src/ 를 고치고 다시 실행한 뒤 n8n 에 다시 가져온다.
"""
import json
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
NS = uuid.UUID("6f0d7c1e-3a52-4f0a-9c55-2b7f1d1a9e10")
# 결과 페이지 주소의 끝부분. 주소를 아는 사람만 열 수 있도록 짐작하기 어려운 값을 붙여 둔다.
PAGE_PATH = "ai-news-7k2qx9mfd4"


def node(name, type_, version, pos, params, **extra):
    return {"parameters": params, "id": str(uuid.uuid5(NS, name)), "name": name, "type": f"n8n-nodes-base.{type_}",
            "typeVersion": version, "position": pos, **extra}


def code(name, file, pos, **extra):
    return node(name, "code", 2, pos, {"jsCode": (ROOT / "src" / file).read_text(encoding="utf-8")}, **extra)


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
    node("평일 08:10", "scheduleTrigger", 1.2, [0, 0],
         {"rule": {"interval": [{"field": "cronExpression", "expression": "10 8 * * 1-5"}]}}),
    node("직접 실행", "manualTrigger", 1, [0, 200], {}),
    code("수집 대상", "01_targets.js", [240, 100]),
    node("페이지 받기", "httpRequest", 4.2, [480, 100], {
        "url": "={{ $json.url }}",
        "sendHeaders": True,
        "headerParameters": {"parameters": [{"name": "User-Agent", "value": "DailyAIBrief/1.0 (n8n)"}]},
        "options": {
            "batching": {"batch": {"batchSize": 1, "batchInterval": 1000}},
            "redirect": {"redirect": {"followRedirects": False}},
            "response": {"response": {"fullResponse": True, "neverError": True, "responseFormat": "text", "outputPropertyName": "data"}},
            "timeout": 30000,
        },
    }, retryOnFail=True, maxTries=3, waitBetweenTries=5000, onError="continueRegularOutput"),
    code("기사 추출", "02_extract.js", [720, 100]),
    # 결과가 0건이어도 페이지는 만들어지도록 항상 다음 노드로 넘긴다
    code("중복 통합·점수", "03_merge.js", [960, 0], alwaysOutputData=True),
    code("결과 페이지 만들기", "04_page.js", [1200, 0]),
    node("페이지 보내기", "respondToWebhook", 1.1, [1440, 0], {
        "respondWith": "text",
        "responseBody": "={{ $json.html }}",
        "options": {"responseHeaders": {"entries": [
            {"name": "Content-Type", "value": "text/html; charset=utf-8"},
            {"name": "Cache-Control", "value": "no-cache"},
        ]}},
    }),
    node("핵심 5건", "filter", 2.2, [1200, 180], condition("={{ $json.selected === true }}", "boolean", "true")),
    node("수집 이상 확인", "filter", 2.2, [960, 360], condition("={{ $json.alert }}", "boolean", "true")),
    node("이상 알림", "stopAndError", 1, [1200, 360],
         {"errorMessage": "=수집 이상: {{ $input.all().map(i => i.json.name + ' - ' + i.json.status + ' (' + i.json.message + ')').join(' / ') }}"},
         executeOnce=True),
]


def link(*targets):
    return {"main": [[{"node": t, "type": "main", "index": 0} for t in targets]]}


workflow = {
    "name": "AI 뉴스 수집·선정",
    "nodes": nodes,
    "connections": {
        "평일 08:10": link("수집 대상"),
        "직접 실행": link("수집 대상"),
        "수집 대상": link("페이지 받기"),
        "페이지 받기": link("기사 추출"),
        "기사 추출": link("중복 통합·점수", "수집 이상 확인"),
        "중복 통합·점수": link("결과 페이지 만들기", "핵심 5건"),
        "결과 페이지 만들기": link("페이지 보내기"),
        "결과 페이지 열기": link("저장본 확인"),
        "저장본 확인": link("저장본이 있으면"),
        "저장본이 있으면": {"main": [[{"node": "페이지 보내기", "type": "main", "index": 0}], [{"node": "수집 대상", "type": "main", "index": 0}]]},
        "수집 이상 확인": link("이상 알림"),
    },
    "settings": {"executionOrder": "v1", "timezone": "Asia/Seoul"},
    "active": False,
    "pinData": {},
}
out = ROOT / "ai-news-collector.json"
out.write_text(json.dumps(workflow, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("wrote", out)

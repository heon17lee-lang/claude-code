"""src/*.js 를 묶어 n8n 에 가져올 워크플로우 파일을 만든다.

사용법: python3 build_workflow.py  →  ai-news-collector.json
코드를 고칠 때는 src/ 를 고치고 다시 실행한 뒤 n8n 에 다시 가져온다.
"""
import json
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
NS = uuid.UUID("6f0d7c1e-3a52-4f0a-9c55-2b7f1d1a9e10")


def node(name, type_, version, pos, params, **extra):
    return {"parameters": params, "id": str(uuid.uuid5(NS, name)), "name": name, "type": f"n8n-nodes-base.{type_}",
            "typeVersion": version, "position": pos, **extra}


def code(name, file, pos):
    return node(name, "code", 2, pos, {"jsCode": (ROOT / "src" / file).read_text(encoding="utf-8")})


def condition(left, type_, operation, right=None):
    op = {"type": type_, "operation": operation}
    if right is None:
        op["singleValue"] = True
    return {"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "strict", "version": 2},
                           "combinator": "and",
                           "conditions": [{"id": str(uuid.uuid5(NS, left)), "leftValue": left, "rightValue": "" if right is None else right, "operator": op}]},
            "options": {}}


nodes = [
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
    code("중복 통합·점수", "03_merge.js", [960, 0]),
    node("핵심 5건", "filter", 2.2, [1200, 0], condition("={{ $json.selected }}", "boolean", "true")),
    node("수집 이상 확인", "filter", 2.2, [960, 240], condition("={{ $json.alert }}", "boolean", "true")),
    node("이상 알림", "stopAndError", 1, [1200, 240],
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
        "중복 통합·점수": link("핵심 5건"),
        "수집 이상 확인": link("이상 알림"),
    },
    "settings": {"executionOrder": "v1", "timezone": "Asia/Seoul"},
    "active": False,
    "pinData": {},
}
out = ROOT / "ai-news-collector.json"
out.write_text(json.dumps(workflow, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("wrote", out)

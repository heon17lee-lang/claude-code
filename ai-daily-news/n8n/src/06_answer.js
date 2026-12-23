// [AI 답 확인] 답이 쓸 만하면 다음으로 넘기고, 실패했으면 잠시 기다렸다가 다시 묻게 한다.
// n8n 기본 재시도는 5초 간격 5번이 한계라, Google 서버가 몇 분씩 혼잡할 때를 위해 따로 만들었다.
const WAITS = [10, 20, 40, 60, 60, 60, 60]; // 다시 묻기 전에 기다릴 시간(초). 칸 수만큼 다시 시도한다 → 모두 8번. 한 칸은 60을 넘기지 않는다
const LIMIT_MINUTES = 10; // 답을 기다린 시간까지 합쳐 이 시간이 지나면 그만둔다
const BAD_ANSWERS = 3; // 답은 왔지만 못 쓰는 경우는 요금이 들므로 3번까지만 묻는다

const request = $('카드 문구 요청').first().json;
const reply = $input.first().json;
const tried = $runIndex + 1;

const stop = (why) => [{ json: { retry: false, tried, error: `${why} (${tried}번 시도)` } }];
const again = (why, limit = WAITS.length + 1) => (tried >= limit || Date.now() - request.started > LIMIT_MINUTES * 60000 ? stop(why) : [{ json: {
  retry: true, tried, why, wait: WAITS[tried - 1],
  model: request.models[tried % request.models.length], // 모델을 번갈아 쓴다
  body: request.body,
} }]);

// ───────── 답을 받지 못함 ─────────
if (reply.error) {
  const why = String(reply.error.message || reply.error);
  if (/credential/i.test(why)) return stop('"AI 카드 문구 작성" 노드에 Gemini API 키가 연결되지 않음');
  return again(`Gemini에 연결하지 못함 - ${why.replace(/key=[^&\s"]+/g, 'key=***').slice(0, 150)}`);
}
const body = typeof reply.body === 'string' ? (() => { try { return JSON.parse(reply.body); } catch (e) { return {}; } })() : reply.body || {};
if (reply.statusCode !== 200) {
  const said = String((body.error || {}).message || '').slice(0, 200);
  if (reply.statusCode === 503) return again('Google Gemini 서버가 혼잡함');
  if (reply.statusCode === 429) return again(`Gemini 사용 한도를 넘음 - ${said}`);
  // 키나 요청이 잘못된 것은 다시 물어도 같으므로 바로 멈춘다
  if ([400, 401, 402, 403].includes(reply.statusCode)) return stop(`Gemini가 요청을 거절함 - ${said}`);
  return again(`Gemini 오류 ${reply.statusCode} - ${said}`);
}

// ───────── 답은 왔는데 쓸 수 있는지 ─────────
const answer = (body.candidates || [])[0] || {};
const raw = ((answer.content || {}).parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
let cards;
try { cards = JSON.parse(raw).cards; } catch (e) { return again(`AI 답을 읽지 못함 - ${answer.finishReason || (body.promptFeedback || {}).blockReason || '빈 답'}`, BAD_ANSWERS); }
const need = $('핵심 5건').all().map((s, i) => i + 1);
const good = (c) => c && Array.isArray(c.info) && c.info.length === 3 && ['title', 'body', 'footnote', 'source', 'subject'].every((k) => c[k]);
if (!Array.isArray(cards) || !need.every((id) => good(cards.find((c) => c.id === id)))) return again('AI 답에 빠진 카드가 있음', BAD_ANSWERS);

return [{ json: { retry: false, tried, cards } }];

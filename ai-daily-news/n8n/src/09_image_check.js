// [이미지 확인] 그림이 나왔는지 보고, 실패한 것만 잠시 뒤 다시 그리게 한다.
const WAITS = [20, 60]; // 다시 그리기 전에 기다릴 시간(초). 그림마다 처음 1번 + 다시 2번까지
const LIMIT_MINUTES = 5; // 이 시간이 지나면 더 그리지 않는다
const PRICE = { input: 1.5, image: 30, thinking: 7.5 }; // gemini-nano-banana-2.1, 100만 토큰당 달러 (2026-12 기준)

const jobs = $('이미지 요청').all().map((i) => i.json);

function read(p) {
  if (p.error) {
    const said = String(p.error.message || p.error).replace(/key=[^&\s"]+/g, 'key=***').slice(0, 120);
    if (/credential/i.test(said)) return { why: '"이미지 만들기" 노드에 Gemini API 키가 연결되지 않음' };
    return { again: true, why: /timeout|aborted/i.test(said) ? '시간 안에 이미지가 오지 않음' : `연결하지 못함: ${said}` };
  }
  const body = typeof p.body === 'string' ? (() => { try { return JSON.parse(p.body); } catch (e) { return {}; } })() : p.body || {};
  const code = p.statusCode;
  if (code !== 200) {
    const said = String((body.error || {}).message || '').split('\n')[0].slice(0, 160);
    if (code === 429 && /limit: 0\b/.test(JSON.stringify(body))) return { why: '이 키로는 이미지를 만들 수 없음. 이미지 모델은 무료 등급에서 쓸 수 없어 결제가 연결된 키가 필요함(429)' };
    if (code === 429) return { again: true, why: `사용 한도를 넘음(429): ${said}` };
    if (code >= 500) return { again: true, why: code === 503 ? '서버가 혼잡함(503)' : `서버 오류(${code})` };
    return { again: code === 400 && /think/i.test(said), why: `거절됨(${code}): ${said}` };
  }
  const u = body.usageMetadata || {};
  const cost = ((u.promptTokenCount || 0) * PRICE.input + (u.candidatesTokenCount || 0) * PRICE.image + (u.thoughtsTokenCount || 0) * PRICE.thinking) / 1e6;
  const answer = (body.candidates || [])[0] || {};
  const image = ((answer.content || {}).parts || []).filter((x) => !x.thought && x.inlineData && x.inlineData.data).pop();
  if (image) return { image: image.inlineData.data, cost, thinking: u.thoughtsTokenCount || 0 };
  return { again: true, why: `이미지 없이 답이 옴: ${answer.finishReason || (body.promptFeedback || {}).blockReason || '빈 답'}`, cost };
}

// 지금까지 받은 것을 카드별로 합친다
const done = jobs.map(() => ({ tries: 0, cost: 0 }));
for (let run = 0; run <= $runIndex; run++) {
  const asked = run === 0 ? jobs.map((j) => j.n) : $('이미지 잠시 기다리기').all(0, run - 1).map((i) => i.json.n);
  const replies = run === $runIndex ? $input.all() : $('이미지 만들기').all(0, run);
  if (replies.length !== asked.length) throw new Error(`받은 이미지 수(${replies.length})가 요청한 수(${asked.length})와 다름`);
  asked.forEach((n, k) => { const r = read(replies[k].json); done[n] = { ...r, tries: done[n].tries + 1, cost: done[n].cost + (r.cost || 0) }; });
}

const left = jobs.filter((j) => !done[j.n].image && done[j.n].again);
if (left.length && $runIndex < WAITS.length && Date.now() - jobs[0].started < LIMIT_MINUTES * 60000) {
  // 다시 그릴 때는 생각 수준을 모델 기본값에 맡긴다 (낮춘 것이 실패 원인일 수 있다)
  return left.map((j) => {
    const { thinkingConfig, ...generationConfig } = j.body.generationConfig;
    return { json: { retry: true, why: done[j.n].why, wait: WAITS[$runIndex], ...j, body: { ...j.body, generationConfig } } };
  });
}
return jobs.map((j) => ({ json: { retry: false, page: j.page, ...done[j.n] } }));

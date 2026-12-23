// [AI 답 확인] 답이 쓸 만하면 다음으로 넘기고, 실패했으면 다음 모델에 묻게 한다.
// 혼잡(503)은 대개 모델 하나에서 생기므로 오래 기다리지 않고 바로 다른 모델로 넘어간다.
// 쓸 수 없는 모델(없음, 권한 없음, 무료 한도 0)은 목록에서 빼고 다시 묻지 않는다.
const MAX_TRIES = 8;
const LIMIT_MINUTES = 6; // 답을 기다린 시간까지 합쳐 이 시간이 지나면 그만둔다
const NEXT_MODEL = 2; // 다음 모델로 넘어가기 전에 기다릴 시간(초)
const NEXT_ROUND = 30; // 모든 모델이 실패해 처음부터 다시 돌 때 기다릴 시간(초). 60을 넘기지 않는다
const BAD_ANSWERS = 3; // 답은 왔지만 못 쓰는 경우는 요금이 들므로 3번까지만 묻는다
const SAME_RUN = 20; // 자료와 이만큼(띄어쓰기를 뺀 글자 수) 똑같이 이어지면 베껴 쓴 것으로 본다

const request = $('카드 문구 요청').first().json;
const reply = $input.first().json;
const tried = $runIndex + 1;
const sent = tried === 1 ? { model: request.model, models: request.models, bad: 0, log: [], body: request.body } : $('잠시 기다리기').first(0, tried - 2).json;
const logged = (why) => [...sent.log, `${sent.model} - ${why}`];

const done = (cards, log, model) => [{ json: { retry: false, tried, log, model, cards } }];
// 고쳐 써 달라고 다시 물었는데 답을 받지 못했으면, 받아 둔 첫 답을 쓴다
const stop = (why) => (sent.kept ? done(sent.kept.cards, logged(`${why} (첫 답을 씀)`), sent.kept.model) : [{ json: { retry: false, tried, log: logged(why), error: `${[...new Set(logged(why))].join(' / ')} (${tried}번 시도)` } }]);
function next(why, { drop = false, bad = 0, redo } = {}) {
  const at = sent.models.indexOf(sent.model);
  const models = drop ? sent.models.filter((m) => m !== sent.model) : sent.models;
  const to = drop || redo ? at : at + 1; // 고쳐 쓰기는 같은 모델에 부탁한다
  if (sent.kept && tried >= sent.kept.at + 2) return stop(why); // 쓸 만한 첫 답이 있으니 고쳐 쓰기에 오래 매달리지 않는다
  if (!models.length || tried >= MAX_TRIES || sent.bad + bad >= BAD_ANSWERS || Date.now() - request.started > LIMIT_MINUTES * 60000) return stop(why);
  return [{ json: {
    retry: true, tried, why, log: logged(why),
    wait: to < models.length ? NEXT_MODEL : NEXT_ROUND,
    model: models[to % models.length], models, bad: sent.bad + bad, body: sent.body, kept: sent.kept, ...redo,
  } }];
}

// ───────── 답을 받지 못함 ─────────
if (reply.error) {
  const why = String(reply.error.message || reply.error);
  if (/credential/i.test(why)) return stop('"AI 카드 문구 작성" 노드에 Gemini API 키가 연결되지 않음');
  if (/timeout|aborted/i.test(why)) return next('시간 안에 답이 오지 않음');
  return next(`연결하지 못함: ${why.replace(/key=[^&\s"]+/g, 'key=***').slice(0, 120)}`);
}
const body = typeof reply.body === 'string' ? (() => { try { return JSON.parse(reply.body); } catch (e) { return {}; } })() : reply.body || {};
const code = reply.statusCode;
if (code !== 200) {
  const said = String((body.error || {}).message || '').split('\n')[0].slice(0, 160);
  if (code === 401 || code === 402 || (code === 400 && /api key/i.test(said))) return stop(`키 문제로 거절됨(${code}): ${said}`);
  if (code === 404) return next('이 키로 쓸 수 없는 모델(404)', { drop: true });
  if (code === 400 || code === 403) return next(`거절됨(${code}): ${said}`, { drop: true });
  if (code === 429) return /limit: 0\b/.test(JSON.stringify(body)) ? next('이 키에는 사용 한도가 없는 모델(429)', { drop: true }) : next('사용 한도를 넘음(429)');
  if (code === 503) return next('서버가 혼잡함(503)');
  if (code === 504) return next('시간 안에 답이 오지 않음(504)');
  return next(`오류(${code}): ${said}`);
}

// ───────── 답은 왔는데 쓸 수 있는지 ─────────
const answer = (body.candidates || [])[0] || {};
const raw = ((answer.content || {}).parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
let cards;
try { cards = JSON.parse(raw).cards; } catch (e) { return next(`답을 읽지 못함: ${answer.finishReason || (body.promptFeedback || {}).blockReason || '빈 답'}`, { bad: 1 }); }
const need = $('핵심 5건').all().map((s, i) => i + 1);
const good = (c) => c && Array.isArray(c.info) && c.info.length <= 3 && ['title', 'object', 'body', 'footnote', 'source', 'subject'].every((k) => c[k]);
if (!Array.isArray(cards) || !need.every((id) => good(cards.find((c) => c.id === id)))) return next('답에 빠진 카드가 있음', { bad: 1 });

// ───────── 자료를 베껴 쓴 문장이 있는지 ─────────
// 출처의 글을 옮기지 않고 우리 말로 새로 쓰는 것이 원칙이다. 걸리면 그 문장을 짚어 한 번 고쳐 쓰게 하고, 그래도 남으면 담당자 페이지에 표시한다
const plain = (s) => String(s || '').toLowerCase().replace(/[^0-9a-z가-힣]/g, '');
function copied(card, source) {
  const text = plain(source), seen = new Set();
  for (let i = 0; i + SAME_RUN <= text.length; i++) seen.add(text.slice(i, i + SAME_RUN));
  const same = (line) => { const t = plain(line); for (let i = 0; i + SAME_RUN <= t.length; i++) { const run = t.slice(i, i + SAME_RUN); if (seen.has(run) && run.replace(/[^가-힣]/g, '').length >= 14) return true; } return false; };
  return ['title', 'body', 'what', 'why', 'tip'].flatMap((k) => String(card[k] || '').split(/(?<=[.?!])\s+/).filter(same));
}
cards = need.map((id) => { const c = cards.find((x) => x.id === id); return { ...c, copied: copied(c, request.sources[id - 1]) }; });
const model = body.modelVersion || sent.model;
const same = cards.filter((c) => c.copied.length), empty = cards.filter((c) => !c.what || !c.why || !c.tip);
if ((same.length || empty.length) && !sent.kept) {
  const ask = [
    ...same.map((c) => `- ${c.id}번: 자료와 똑같이 이어지는 문장이 있다. 낱말과 문장 짜임을 바꿔 새로 쓴다. ${c.copied.map((x) => `"${x}"`).join(' ')}`),
    ...empty.map((c) => `- ${c.id}번: what, why, tip 가운데 빈 것이 있다. 모두 채운다.`),
  ].join('\n');
  const [first] = request.body.contents;
  return next(same.length ? `자료와 같은 문장 ${same.reduce((n, c) => n + c.copied.length, 0)}개` : '빠진 해설이 있음', { bad: 1, redo: {
    kept: { cards, model, at: tried },
    body: { ...request.body, contents: [{ ...first, parts: [...first.parts, { text: `[앞선 답에서 고칠 곳]\n${ask}\n나머지 기준은 그대로 지켜 ${need.length}건 전체를 다시 쓴다.` }] }] },
  } });
}
// 고쳐 쓴 답이 첫 답보다 못하면 첫 답을 쓴다
const flaws = (list) => list.reduce((n, c) => n + c.copied.length + (!c.what || !c.why || !c.tip), 0);
if (sent.kept && flaws(sent.kept.cards) < flaws(cards)) return done(sent.kept.cards, logged('고친 답이 더 나빠 첫 답을 씀'), sent.kept.model);
return done(cards, logged('성공'), model);

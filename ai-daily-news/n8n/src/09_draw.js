// [카드 그리기] 방금 받은 그림 1장을 정해진 양식에 넣어 카드(2048 × 2048 JPEG)를 완성하고, 다음에 그릴 그림을 정한다.
// 글자는 AI가 아니라 이 코드가 쓰므로 글꼴, 크기, 자리가 날마다 똑같다. 양식은 아래 "카드 양식" 부분에서 고친다.
const WAITS = [20, 60]; // 실패한 그림을 다시 그리기 전에 기다릴 시간(초). 그림마다 처음 1번 + 다시 2번까지
const REST = 3; // 다음 그림으로 넘어가기 전에 쉬는 시간(초)
const LIMIT_MINUTES = 6; // 이 시간이 지나면 실패한 그림을 다시 그리지 않는다
const PRICE = { input: 1.5, image: 30, thinking: 7.5 }; // gemini-nano-banana-2.1, 100만 토큰당 달러 (2026-12 기준)
// n8n 안에서는 Math 같은 기본 도구를 찾는 데 시간이 걸려, 한 번 꺼내 두고 쓴다 (그리는 시간이 크게 줄어든다)
const { Math, Array, Buffer, Float32Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int32Array } = globalThis;
//#include _image_job.js
//#include _jpeg.js
//#include _draw.js
//#include _card.js

// 받은 답을 읽는다. again: 다시 해 볼 만한 실패, stop: 다른 그림도 똑같이 실패할 문제
function read(p) {
  if (p.error) {
    const said = String(p.error.message || p.error).replace(/key=[^&\s"]+/g, 'key=***').slice(0, 120);
    if (/credential/i.test(said)) return { stop: true, why: '"이미지 만들기" 노드에 Gemini API 키가 연결되지 않음' };
    return { again: true, why: /timeout|aborted/i.test(said) ? '시간 안에 이미지가 오지 않음' : `연결하지 못함: ${said}` };
  }
  const body = typeof p.body === 'string' ? (() => { try { return JSON.parse(p.body); } catch (e) { return {}; } })() : p.body || {};
  const code = p.statusCode;
  if (code !== 200) {
    const said = String((body.error || {}).message || '').split('\n')[0].slice(0, 160);
    if (code === 429 && /limit: 0\b/.test(JSON.stringify(body))) return { stop: true, why: '이 키로는 이미지를 만들 수 없음. 이미지 모델은 무료 등급에서 쓸 수 없어 결제가 연결된 키가 필요함(429)' };
    if (code === 429) return { again: true, why: `사용 한도를 넘음(429): ${said}` };
    if (code >= 500) return { again: true, why: code === 503 ? '서버가 혼잡함(503)' : `서버 오류(${code})` };
    if (code === 400 && /think/i.test(said)) return { again: true, plain: true, why: `생각수준을 받아 주지 않음(400): ${said}` };
    return { stop: [401, 403, 404].includes(code) || /api key/i.test(said), why: `거절됨(${code}): ${said}` };
  }
  const u = body.usageMetadata || {}, thinking = u.thoughtsTokenCount || 0;
  const cost = ((u.promptTokenCount || 0) * PRICE.input + (u.candidatesTokenCount || 0) * PRICE.image + thinking * PRICE.thinking) / 1e6;
  const answer = (body.candidates || [])[0] || {};
  const image = ((answer.content || {}).parts || []).filter((x) => !x.thought && x.inlineData && x.inlineData.data).pop();
  if (image) return { image: image.inlineData.data, cost, thinking };
  return { again: true, why: `이미지 없이 답이 옴: ${answer.finishReason || (body.promptFeedback || {}).blockReason || '빈 답'}`, cost };
}

const job = ($runIndex ? $('다음 그림까지 기다리기').all(0, $runIndex - 1)[0] : $('이미지 요청').first()).json.next;
const answer = $input.first();
if (answer.binary && answer.binary.answer) answer.json.body = (await this.helpers.getBinaryDataBuffer(0, 'answer')).toString('utf8');
const got = read(answer.json), cost = job.cost + (got.cost || 0), plain = job.plain || Boolean(got.plain);

// 실패했으면 같은 그림을 잠시 뒤 다시 부탁한다
if (got.again && job.tries <= WAITS.length && Date.now() - job.started < LIMIT_MINUTES * 60000) {
  return [{ json: { run: $runIndex, more: true, wait: got.plain ? REST : WAITS[job.tries - 1], page: job.page, result: `실패, 다시 시도: ${got.why}`, next: ask(job.page, { tries: job.tries + 1, cost, started: job.started, plain }), made: [] } }];
}

const fonts = Object.fromEntries(Object.entries($('글꼴 받기').first().json.fonts).map(([w, list]) => [w, list.map(openFont)]));
const binary = {}; // 완성된 카드(2048). n8n 이 파일로 보관하게 넘겨, 뒤따르는 노드들이 들고 다니지 않게 한다
const finish = async (page, { image, why = '', ...rest }) => {
  let picture = null;
  if (image) {
    const file = Buffer.from(image, 'base64');
    try { picture = file[0] === 0x89 ? readPng(file) : JPEG.decode(file); } catch (e) { why = `받은 그림을 읽지 못함(${e.message})`; }
  }
  const c = cards.find((x) => x.page === page), { cv, cut } = drawCard(c.draw, picture, fonts);
  picture = null;
  binary[`card${page}`] = await this.helpers.prepareBinaryData(Buffer.from(JPEG.encode(cv, 95).data), c.file_name, 'image/jpeg');
  // 사이트에 넣을 이미지: 카드(1440), 목록용 작은 카드(400), 메일에 넣을 TOP STORY 그림(카드에서 그림 자리만 잘라 낸 것)
  const shot = (x, y, w, h, toW, quality) => Buffer.from(JPEG.encode(resize(cv, x, y, w, h, toW, Math.round((toW * h) / w)), quality).data);
  const at = c.draw.info && c.draw.info.length ? PANEL : TALL;
  const small = shot(0, 0, SIZE, SIZE, 1440, 85), thumb = shot(0, 0, SIZE, SIZE, 400, 80);
  binary[`web${page}`] = await this.helpers.prepareBinaryData(small, `${String(page).padStart(2, '0')}.jpg`, 'image/jpeg');
  binary[`thumb${page}`] = await this.helpers.prepareBinaryData(thumb, `${String(page).padStart(2, '0')}-s.jpg`, 'image/jpeg');
  const hero = page === 2 && shot(at.x + 4, at.y + 4, at.w - 8, at.h - 8, 1376, 86);
  if (hero) binary[`hero${page}`] = await this.helpers.prepareBinaryData(hero, 'hero.jpg', 'image/jpeg');
  return { page, why, cut, ...rest, small: small.toString('base64'), thumb: thumb.toString('base64'), ...(hero ? { hero: hero.toString('base64') } : {}) };
};

const rest = got.stop ? [] : wanted.slice(wanted.indexOf(job.page) + 1);
const made = [await finish(job.page, { image: got.image, why: got.why, tries: job.tries, cost, thinking: got.thinking || 0 })];
if (!rest.length) {
  // 마지막 그림이면, AI 그림을 넣지 않는 나머지 카드도 기본 그림으로 완성한다
  const left = wanted.slice(wanted.indexOf(job.page) + 1);
  for (const { page } of cards) {
    if (page === job.page || (wanted.includes(page) && !left.includes(page))) continue;
    await new Promise((next) => setTimeout(next, 0)); // 카드 사이에 숨을 돌려, n8n 이 멈춘 것으로 보지 않게 한다
    made.push(await finish(page, { why: left.includes(page) ? got.why : '', skipped: !wanted.includes(page), tries: 0, cost: 0, thinking: 0 }));
  }
}
return [{ json: { run: $runIndex, more: rest.length > 0, wait: REST, page: job.page, result: made[0].why || '완성', next: rest.length ? ask(rest[0], { started: job.started, plain }) : {}, made }, binary }];

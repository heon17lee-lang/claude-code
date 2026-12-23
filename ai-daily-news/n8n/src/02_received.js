// [받은 결과 확인] 응답하지 못한 사이트만 골라 잠시 뒤 다시 받게 한다. 모두 받았거나 할 만큼 했으면 다음으로 넘긴다.
// n8n 기본 재시도는 첫 번째 사이트가 접속조차 안 될 때만 동작해서, 나머지 사이트의 503 같은 일시 오류를 놓친다.
const targets = $('수집 대상').all().map((i) => i.json);
const WAITS = targets[0].by_page ? [5, 10] : [15, 30, 60]; // 다시 받기 전에 기다릴 시간(초). 페이지를 열어 기다리는 중이면 짧게 한다

// 지금까지 받은 것을 사이트별로 합친다 (나중에 받은 것이 이긴다)
const got = [];
for (let run = 0; run <= $runIndex; run++) {
  const asked = run === 0 ? targets.map((t, n) => n) : $('사이트 잠시 기다리기').all(0, run - 1).map((i) => i.json.n);
  const pages = run === $runIndex ? $input.all() : $('페이지 받기').all(0, run);
  if (pages.length !== asked.length) throw new Error(`받은 페이지 수(${pages.length})가 요청한 수(${asked.length})와 다름`);
  asked.forEach((n, k) => { got[n] = pages[k].json; });
}

// 잠깐 문제인 것만 다시 받는다. 자동 접속 차단(429 확인 화면)이나 없는 주소(404)는 다시 해도 같으므로 두지 않는다.
const temporary = (p) => Boolean(p.error) || Number(p.statusCode) >= 500 || Number(p.statusCode) === 408
  || (Number(p.statusCode) === 429 && !(p.headers || {})['x-vercel-mitigated']);
const again = targets.map((t, n) => ({ ...t, n })).filter((t) => temporary(got[t.n]));
if (again.length && $runIndex < WAITS.length) return again.map((t) => ({ json: { retry: true, wait: WAITS[$runIndex], ...t } }));
return got.map((p) => ({ json: { ...p, retry: false } }));

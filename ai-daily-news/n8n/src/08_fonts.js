// [글꼴 받기] 카드에 쓸 글자만 담긴 작은 글꼴 파일을 Google Fonts 에서 받는다 (영문 Inter, 한글 Noto Sans KR).
// 결과 페이지를 열어서 시작된 실행이면 여기서 멈춘다. 주소를 아는 사람이 누를 때마다 이미지 요금이 나가면 안 되기 때문이다.
if ($('수집 대상').first().json.by_page) return [];

const FIXED = 'DAILY AI BRIEF SOURCE. TREND CURATION TOP 0123456789 | ※ 비즈니스·테크 AI 트렌드 큐레이션 오늘의 주요 AI 뉴스 글로벌 AI 비즈니스와 기술 핵심 동향 5선';
const letters = [...new Set(FIXED + JSON.stringify($input.all().map((i) => i.json.draw)))].sort().join('');
const url = `https://fonts.googleapis.com/css2?family=Inter:wght@500;800&family=Noto+Sans+KR:wght@500;800&text=${encodeURIComponent(letters)}`;
const get = async (options) => {
  for (let k = 1; ; k++) {
    try { return await this.helpers.httpRequest({ timeout: 20000, headers: { 'User-Agent': 'DailyAIBrief/1.0 (n8n)' }, ...options }); } catch (e) {
      if (k === 3) throw new Error(`글꼴을 받지 못함 (fonts.googleapis.com, fonts.gstatic.com 접속 확인 필요) ${e.message}`);
      await new Promise((done) => setTimeout(done, k * 5000));
    }
  }
};
const css = String(await get({ url }));
const fonts = {}; // { 500: [영문, 한글], 800: [영문, 한글] }
for (const [, family, weight, file] of css.matchAll(/font-family: '([^']+)'[^}]*?font-weight: (\d+)[^}]*?url\((\S+?)\) format\('truetype'\)/g)) {
  const data = Buffer.from(await get({ url: file, encoding: 'arraybuffer' })).toString('base64');
  (fonts[weight] = fonts[weight] || [])[family === 'Inter' ? 0 : 1] = data;
}
for (const w of [500, 800]) if (!fonts[w] || !fonts[w][0] || !fonts[w][1]) throw new Error('글꼴 응답의 형식이 바뀜 (Google Fonts)');
return [{ json: { fonts, letters: letters.length } }];

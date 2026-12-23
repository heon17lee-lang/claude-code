// [카드 모으기] 한 장씩 완성해 둔 카드 6장을 순서대로 모은다. Binary 탭의 image 가 카드 이미지(2048), web 과 thumb 가 사이트에 올릴 이미지(1440, 400), hero 가 메일에 넣을 그림이다.
const results = {};
for (let run = 0; run <= $input.first().json.run; run++) {
  const { json, binary } = $('카드 그리기').all(0, run)[0];
  for (const m of json.made) results[m.page] = { ...m, files: { image: binary[`card${m.page}`], web: binary[`web${m.page}`], thumb: binary[`thumb${m.page}`], ...(binary[`hero${m.page}`] ? { hero: binary[`hero${m.page}`] } : {}) } };
}
return $('카드 내용 6장').all().map(({ json: c }) => {
  const r = results[c.page];
  return {
    json: { date: c.date, page: c.page, title: c.title, ok: !r.why, why: r.why, skipped: Boolean(r.skipped), check: [c.check, ...r.cut].filter(Boolean).join(', '), look: c.look, tries: r.tries, cost: Number(r.cost.toFixed(4)), thinking: r.thinking, file_name: c.file_name, link: c.link || '' },
    binary: r.files,
  };
});

// [올릴 글] 이미지가 모두 올라간 뒤, 카드 6장의 글을 Supabase 의 cards 표에 넣을 모양으로 만든다 (카드 1장이 1줄).
// 같은 날짜를 다시 올리면 새 내용으로 바뀐다. published(공개 여부)는 보내지 않으므로, 숨겨 둔 글은 숨긴 채로 남는다
const { base } = $('올릴 이미지').first().json, version = Date.now(); // 이미지를 다시 올려도 옛 이미지가 보이지 않게 주소 끝에 붙인다
const rows = $('카드 내용 6장').all().map(({ json: c }) => {
  const at = `${base}/storage/v1/object/public/cards/${c.date}/${String(c.page).padStart(2, '0')}`, card = c.card || {}, detail = c.detail || {};
  return {
    date: c.date, page: c.page, title: c.title, highlight: c.draw.highlight || '', accent: c.draw.accent || '', category: c.category || '',
    body: card.body || '', note: card.footnote || '', source: c.source || '', link: c.link || '',
    detail_what: detail.what || '', detail_why: detail.why || '', detail_tip: detail.tip || '', detail_terms: detail.terms || [],
    image: `${at}.jpg?v=${version}`, thumb: `${at}-s.jpg?v=${version}`,
  };
});
return [{ json: { base, rows } }];

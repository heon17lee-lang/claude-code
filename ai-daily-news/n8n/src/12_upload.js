// [올릴 이미지] 완성된 카드 6장의 이미지(1440, 400)와 메일에 넣을 그림 1장을 Supabase 보관함에 올릴 13줄로 만든다.
// "사이트 설정" 의 Supabase주소가 비어 있으면 여기서 끝난다(메일도 보내지 않는다). 그때도 카드뉴스 파일은 그대로 만들어진다
const typed = String($input.first().json['Supabase주소'] || '').trim();
if (!typed) return [];
const base = (typed.match(/^https:\/\/[a-z0-9-]+\.supabase\.co/i) || [])[0];
if (!base) throw new Error('"사이트 설정" 의 Supabase주소가 https://영문숫자.supabase.co 모양이 아님');

return $('카드뉴스 완성').all().flatMap(({ json, binary }) => {
  const name = `${json.date}/${String(json.page).padStart(2, '0')}`;
  return [['web', `${name}.jpg`], ['thumb', `${name}-s.jpg`], ['hero', `${json.date}/hero.jpg`]].filter(([kind]) => binary[kind]).map(([kind, path]) => ({ json: { base, path }, binary: { file: binary[kind] } }));
});

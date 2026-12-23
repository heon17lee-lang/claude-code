// [못 보낸 메일] 보낸 결과는 [메일 쓰기] 와 순서가 같다. 실패한 사람만 골라 한 번 더 보낸다. 모두 갔으면 여기서 끝난다
const mails = $('메일 쓰기').all();
return $input.all().flatMap(({ json }, k) => (json.error ? [{ json: { to: mails[k].json.to, subject: mails[k].json.subject, error: json.error } }] : []));

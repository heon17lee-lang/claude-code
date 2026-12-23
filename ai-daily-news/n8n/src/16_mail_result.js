// [메일 결과] 두 번 다 실패한 사람이 있으면 누구에게 왜 못 보냈는지 알리고 멈춘다
const tried = $('못 보낸 메일').all().map((i) => i.json);
const failed = $input.all().flatMap(({ json }, k) => (json.error ? [{ to: tried[k].to, error: json.error }] : []));
if (!failed.length) return tried.map(({ to }) => ({ json: { to, sent: true } }));
const all = $('메일 쓰기').all().length, some = failed.slice(0, 10).map((f) => f.to).join(', ');
// n8n 은 오류 문장을 콜론(:)에서 잘라 보여주므로 콜론을 쓰지 않는다
throw new Error(`메일 ${all}통 중 ${failed.length}통을 보내지 못함 - ${some}${failed.length > 10 ? ' 등' : ''} (이유 - ${String(failed[0].error).replace(/:\s*/g, ' - ')})`);

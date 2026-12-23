// [이미지 요청] 첫 번째 그림을 부탁한다. 만들 때마다 요금이 든다.
// 그림은 한 장씩 받아 바로 카드로 완성한다. 6장을 한꺼번에 들고 있으면 n8n 의 메모리가 모자라 꺼질 수 있다.
//#include _image_job.js
if (!wanted.length) throw new Error('"이미지 설정" 노드의 그림그릴카드에 1~6 가운데 하나 이상을 적어 주세요');
return [{ json: { next: ask(wanted[0], { started: Date.now() }) } }];

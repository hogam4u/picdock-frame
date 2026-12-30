# 우리 가족 학습센터 (Family Learning Center) v1 · 설계 · 데이터 이전 문서

- 작성일: 2026-12-30
- 버전: v1.0.0 (`learning/` 신규 폴더, 기존 `chinese/`·`gifts/`·루트 `index.html` 무변경)
- 라이브: `https://hogam4u.github.io/picdock-frame/learning/`
  - 부모 관리자: `https://hogam4u.github.io/picdock-frame/learning/parent/`
  - 아이별 독립 페이지(학생 데이터 분리): `learning/jeongmin/` · `learning/jeongwoo/` · `learning/jeongeun/`
- 설계 원칙: ① 기존 서비스 100% 보존 ② 귀여운 파스텔 모바일 우선(390px) ③ **가짜 점수·가짜 성장률 금지(실제 기록만)** ④ 형제 데이터 완전 분리 ⑤ 백엔드 미연결 상태를 정직하게 표기

---

## 1단계. 기존 `chinese/` 분석 (무엇을 발견했고 어떻게 재사용했나)

### 1-1. 구조
| 항목 | 내용 |
|---|---|
| 진입 파일 | `chinese/index.html` (단일 파일, 약 204KB, `var DATA = {...}` 1줄에 전 레슨 데이터 내장) |
| 데이터 키 | `learners`(4명: 정민·정우·정은·호감), `cards`(83장), `days`(14일), `quiz`(91문항), `tones`(5), `toneTips`(5), `traceInfo`(89자) |
| 오디오 | `chinese/audio/*.mp3` 88개 (`d{n}c{n}.mp3` 83개 + `tone0~4.mp3` 5개), 모두 상대경로 `audio/...` |
| 저장소 | `localStorage['chinese_talk_v1:learner:<id>']` = `{answered, correct, streak, lastStudy, days:{day:{best,total,at,...}}, wrong:{quizId:{day,at}}}` · `chinese_talk_v1:active` |
| 미션 저장소 | `localStorage['chinese_mission_v1:learner:<id>']` = `{ "<day>": {date, done:{ckey:true}} }` (`missions.json`의 오늘 미션 체크) |
| 퀴즈 | 모든 문항 `ans: 0`으로 저장되어 있고, 앱이 렌더 시 `shuffleQ()`로 보기 4개를 섞어 `ans`를 다시 계산함 → **새 앱에서도 반드시 보기 섞기 필요** |
| 한자 훈음 | `traceInfo[글자] = {ko, py, hun, korWord, trad?}` (예: `谢 → {hun:'사례할 사', ...}`) |
| 미션 | `chinese/missions.json` Day 1(2026-12-29)·Day 2(2026-12-30) — 학생별 학년·책·영단어·수학 3문제. 정답·힌트·풀이는 `scheduled-actions/📚-삼남매-아침-방학-공부-미션/notes.md`에만 있음 |

### 1-2. 발견된 오류·주의점
1. **정우 학년 오기**: `chinese/index.html` 의 `DATA.learners`에 `정우: {tag: "중2→중3"}`으로 잘못 적혀 있음. 2026-12-29 정선미 님 정정("정우 예비 중2야") 및 `missions.json` 기준으로 실제는 **2026 중1 → 2027 중2**. 새 학습센터에는 **중1→중2**로만 반영했고, 기존 `chinese/index.html`은 보존 원칙에 따라 고치지 않았음(그대로 둠).
2. **학습자 4명 정보가 같은 DATA에 섞여 있음**: 형제 데이터 분리 요구에 따라 새 `learning/shared/data/chinese_data.js`에는 `learners` 키를 **제거**하고 `cards · days · quiz · tones · toneTips · traceInfo · _meta`만 추출함.
3. **오디오 상대경로**: `learning/shared/data/chinese_data.js`의 모든 `audio` 값은 `audio/...` → `../../chinese/audio/...` 로 다시 써서 파일을 복사하지 않고 기존 MP3를 그대로 재사용함.
4. `chinese_talk_v1:learner:<id>` 기록은 **읽기 전용**으로만 읽어 새 네임스페이스로 옮김(원본 키는 읽지도 쓰지도 삭제하지도 않음).
5. `quiz`의 `ans`가 전부 0이므로 새 앱(`student_app.js`)에서 `F.shuffle([0,1,2,3])`로 보기 순서를 섞어 정답 위치를 추적함.

---

## 2·3단계. 데이터 구조(`flc_v1:*`)와 기존 데이터 무손실 백업·이전

### 2-1. 저장소 키 네임스페이스
| 키 | 위치 | 내용 |
|---|---|---|
| `flc_v1:<id>:state` | localStorage | 그 학생 1명의 학습 상태 전체 (아래 스키마). `<id>` = `jeongmin` / `jeongwoo` / `jeongeun` |
| `flc_v1:config` | localStorage | `{version, academicYear, levels:{<id>:{english,chinese,math,reading}}, pin, updatedAt}` — 부모 앱이 관리, 학생 앱은 읽기만 |
| `flc_v1:parent:session` | sessionStorage | 부모 관리자 잠금 해제 표시(`'1'`, 탭 닫으면 해제) |
| (원본, 변경 금지) | localStorage | `chinese_talk_v1:learner:<id>`, `chinese_talk_v1:active`, `chinese_mission_v1:learner:<id>` — 절대 쓰기·삭제하지 않음 |

### 2-2. `flc_v1:<id>:state` 스키마 (v1)
```jsonc
{
  "version": 1, "id": "jeongmin", "createdAt": "ISO", "updatedAt": "ISO",
  "englishDays": { "2": { "studied": {"abandon": {"at": "ISO"}}, "wrong": {}, "rounds": [{"mode":"mc","at":"ISO","total":20,"correct":18}], "quizDone": true, "learnedAt": "ISO" } },
  "chineseLessons": { "2": { "cardsSeen": ["d2c1"], "quiz": {"done":true,"total":5,"correct":4,"at":"ISO"}, "traced": ["叫"], "wrong": {}, "learnedAt": "ISO" } },
  "mathDays": { "2": { "solved": {"m1": {"value":"2x² + 5x − 3","correct":true,"at":"ISO","attempts":1}}, "wrong": {"m2":{"value":"...","at":"ISO"}}, "learnedAt": "ISO" } },
  "readingDays": { "2": { "completedAt": "ISO", "checked": {"book":true,"w:보육원":true}, "answers": {"q1":"...","q2":"..."}, "sentence": "..." } },
  "srs": {
    "english": { "abundant": {"stage":1,"due":"2026-12-31","learnedOn":"2026-12-30","firstSeen":"...","correct":1,"wrong":0,"last":"..."} },
    "chinese": { "d2c1": {"stage":0,"due":"2026-12-31","learnedOn":"2026-12-30","correct":0,"wrong":0} }
  },
  "photos": [ {"id":"ph-...","subject":"math","day":2,"date":"2026-12-30","dataUrl":"data:image/jpeg;base64,...","submittedAt":"ISO","status":"photo_submitted","memo":"","reviewedAt":"","synced":false} ],
  "attempts": { "english":{"total":0,"correct":0}, "chinese":{"total":0,"correct":0}, "math":{"total":0,"correct":0} },
  "reviews":  { "english":{"total":0,"correct":0}, "chinese":{"total":0,"correct":0} },
  "events": [ {"at":"ISO","d":"2026-12-30","type":"learned","subject":"english","day":2} ],
  "legacy": { "chineseTalkV1": { "migratedAt":"ISO", "source":"chinese_talk_v1:learner:jeongmin", "answered":0, "correct":0, "days":{}, "completedDays":[] } },
  "migrated": { "chineseTalkV1": {"at":"ISO","found":true} }
}
```
- **`events`** 는 성장 추이(일/주/월)의 유일한 근거다. `type` = `learned`(과목 학습 완료) · `photo`(사진 제출) · `approved` · `needs_fix` · `quiz` · `review` · `review_request`. 기록이 없으면 화면은 `아직 기록이 없어요` / `—`.
- **SRS(간격 반복)**
  - 영어: `SRS_EN_DAYS = [0, 1, 4, 8, 15]` — 단어를 처음 "외웠어요" 하면 `stage 0, due=오늘(당일)`. 정답 시 `stage+1`, `due = 오늘 + SRS_EN_DAYS[stage]`. 오답 시 `stage 0, due=오늘`(오답 자동 복습 등록). `stage ≥ 5` → 암기 완료.
  - 중국어: `SRS_ZH_DAYS = [1, 4, 8, 15]` — 레슨 학습 완료 시 그날 카드 전체 `stage 0, due=내일`. 복습 "알겠어요" → `stage+1`(다음 간격), "헷갈려요" → `stage 0, due=오늘`. `stage ≥ 4` → 완료.
- **8단계 숙제 상태(학습 3 + 숙제 5)**: 학습 `학습 전 → 학습 진행 중 → 학습 완료` / 숙제 `사진 제출 대기 → 사진 제출 완료 → 부모 확인 대기 → 부모 승인 / 보완 요청`.
  - `사진 제출 대기` = 학습 완료 후 그날 사진이 아직 없음 → 사진 제출 탭에서 안내.
  - `사진 제출 완료` = 학생이 사진을 골라 "제출 저장"(기기 저장 또는 서버 전송).
  - `부모 확인 대기` = 학생이 "부모님 확인 요청 보내기"를 누른 상태(또는 백엔드에서 부모에게 전달된 상태).
  - `부모 승인` / `보완 요청(메모)` = 부모 관리자에서 결정.
  - **학습 완료 · 사진 제출 · 부모 승인은 서로 다른 칩으로 항상 따로 표시**한다(하나가 다른 하나를 덮지 않음).
- **사진 저장**: `canvas`로 긴 변 900px·JPEG 품질 0.72로 압축한 dataURL을 `photos`에 저장. localStorage 용량이 부족하면 `saveState`가 가장 오래된 사진부터 정리해 재시도하고, 그래도 실패하면 사용자에게 알림.

### 2-3. 학생 데이터 분리 (형제 데이터 0바이트)
- 각 학생 데이터는 `learning/shared/data/student_<id>.js` 파일 **하나에 그 학생 1명 정보만** 들어 있음(이름·색·학년 매핑·기본 수준·Day 1/2 영어 단어(뜻·발음·품사·예문)·수학 3문제(기초/응용/서술형, 힌트·단계별 풀이·유사 문제)·독서(책·페이지·어려운 단어 3개·이해 질문 2개)).
- 각 학생 페이지(`learning/<id>/index.html`)는 `config.js` + `chinese_data.js` + **자기 `student_<id>.js` 1개만** + `student_app.js` + `cute.css`를 로드한다. `parent/index.html`만 3명 파일을 모두 로드한다.
- `config.js`·`chinese_data.js`·`student_app.js`·`cute.css`에는 학생 이름·ID가 전혀 없음(학생별 색·학년·수준은 전부 자기 데이터 파일 안에 있음).
- 데이터 파일의 단어·수학·독서 글은 전부 `chinese/missions.json`(Day 1·2)과 `notes.md`의 실제 값이며, 영어 발음기호·품사·예문과 독서 어려운 단어·질문은 그 내용을 바탕으로 새로 작성했다(가짜 점수·기록 없음).

### 2-4. 무손실 백업 · 이전 절차
1. **기존 데이터 보존**: 새 앱은 `chinese_talk_v1:*` · `chinese_mission_v1:*` 를 절대 쓰거나 지우지 않는다.
2. **자동 이전(읽기 전용)**: 학생 페이지가 처음 열릴 때 `FLC.loadState()` → `migrateLegacy()` 가
   - `localStorage['chinese_talk_v1:learner:<id>']` 를 `getItem`으로 읽어 `state.legacy.chineseTalkV1` 에 사본 저장(원본은 그대로),
   - `state.migrated.chineseTalkV1 = {found:true, completedDays:n}` 기록.
   - 중국어 탭에 "기존 「중국어 톡」 기록을 그대로 가져왔어요 — 완료 n일 · 응답 n개 · 정답률 x%"를 표시.
   - 원본 기록을 새 진도에 합산하지는 않음(오늘 학습 완료율은 새 앱에서 한 것만 집계 — 과거 기록을 오늘 한 것처럼 보이지 않게).
3. **학생 백업**: 학생 페이지 하단 "⬇ 내 기록 백업" → `learning_<id>_backup_<날짜>.json` (`{app:'family-learning-center', version, exportedAt, studentId, studentName, state}`).
4. **부모 전체 백업/복원**: 부모 앱 `성장·설정 → 백업·복원` → `learning_parent_backup_<날짜>.json` (`{app, version, exportedAt, config:{academicYear, levels}, students:{id: state}}`). 복원은 같은 `app` 표식이 있는 파일만 받고, 확인을 받은 뒤 `normalizeState`로 안전하게 덮어씀. PIN은 백업에 포함하지 않음.
5. **학년 변경**: `flc_v1:config.academicYear`만 바꿈. `state`는 손대지 않으므로 **기존 기록은 절대 삭제되지 않음**. `gradeByYear` 매핑으로 2026/2027 학년을 표시하며, `config.levels`의 과목별 수준(기초/기본/응용/심화)도 학생별·과목별로 따로 저장.

---

## 4단계. 백엔드 연동 아키텍처 (추천: Google Drive + Google Apps Script 웹앱)

### 4-1. 왜 이 조합인가
- 호감님 Google 계정(Drive)이 이미 연결돼 있고, Apps Script는 무료이며 별도 서버·도메인·결제가 없다.
- 사진을 정해진 Drive 폴더(`FLC/{학생}/{날짜}/{과목}/`)에 자동 분류 저장하고, 부모 앱이 목록을 받아 실시간 승인/보완 요청을 되돌려 줄 수 있다.
- 스프레드시트 한 장을 "제출·승인 원장"으로 두면 부모 앱이 언제 어디서 열어도 같은 상태를 본다.
- 권한 분리: Apps Script 웹앱이 서비스 계정이 아니라 **호감님 Drive 계정 권한**으로 동작하므로, 학생 페이지는 학생별 토큰만 갖고 자기 사진만 올리고, 부모 페이지는 부모 토큰으로 전체 조회·승인한다(아래 4-4). 클라이언트 PIN과 달리 서버에서 토큰을 검증하므로 진짜 접근 분리가 된다.

### 4-2. 연동 지점은 `config.js` 한 줄
`learning/shared/config.js`:
```js
API_URL: '',   // ← 여기에 Apps Script 웹앱 /exec 주소를 넣으면 즉시 서버 동기화 모드
```
`FLC.api.post(action, payload)` 가 `fetch(API_URL, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify({action, ...payload})})` 로 전송한다(Apps Script는 `text/plain` 본문을 CORS 프리플라이트 없이 받을 수 있음).
현재 코드에 이미 연결된 동작:
| action | 보낼 때 | payload |
|---|---|---|
| `submitPhoto` | 학생이 사진 "제출 저장" | `{studentId, subject, day, date, dataUrl, photoId, status}` |
| `requestReview` | 학생이 "부모님 확인 요청" | `{studentId, photoId, subject, day}` |
| `parentDecision` | 부모가 승인/보완 요청 | `{studentId, photoId, subject, day, status:'approved'|'needs_fix', memo}` |

(`API_URL`이 비어 있으면 `post()`는 `{ok:false, localOnly:true}`를 즉시 돌려주고, 화면에는 "이 기기에 안전 저장됨 · 실시간 부모 전송은 백엔드 연결 후 자동 동기화"라고 정직하게 표시된다.)

**토큰·주소의 기기별 설정 (2026-12-30 추가, 토큰 미커밋)**
- `config.js`의 `API_URL`은 기본값이다. 기기마다 다른 주소를 쓰거나 주소를 커밋하지 않고 쓰려면 그 기기의 `localStorage`에 `flc_v1:api_url`, `flc_v1:token`을 저장한다. `FLC.api.configured()`는 `기기 주소 || CFG.API_URL`을 본다.
- `FLC.api.post()`는 요청 본문에 이 기기의 토큰을 `token` 필드로 자동으로 붙인다(부모 기기 = `PARENT_TOKEN`, 학생 기기 = 그 학생의 `STUDENT_TOKEN`).
- **URL 해시 1회 주입**: `…/learning/jeongmin/#flc_api=<exec주소>&flc_token=<토큰>` 을 한 번 열면 기기에 저장되고 주소창 해시는 곧바로 지워진다(히스토리에도 남지 않게 `replaceState`). 해시 조각은 서버·GitHub Pages로 전송되지 않는다.
- **기기 설정 UI**: 부모 관리자 `성장·설정 → 서버 연결 (부모 토큰)` 카드, 학생 페이지 `🔑 연결 설정` 탭. 각각 주소/토큰 입력 → 저장 → **연결 확인**(서버 `health` + 이 토큰으로 `listSubmissions` → `role: parent|student`, `studentId`까지 확인) → 지우기. 토큰은 저장 후 `••••끝4자리`로만 표시한다.
- ⚠ 토큰 원문은 `config.js`·저장소·보고서 어디에도 적지 않는다. (`.flc/tokens.json` 같은 저장소 밖 파일 또는 Apps Script 스크립트 속성에만 둔다.)

### 4-3. Drive 폴더 · 시트 설계
```
FLC/
  submissions/              ← 웹앱이 자동 생성
    jeongmin/2026-12-30/math/20261230_2112_ph-abc123.jpg
  (선택) 부모함: FLC/README(권한 안내)
Google 스프레드시트 "FLC_submissions" 시트: photoId | studentId | subject | day | date | fileUrl | status | memo | submittedAt | reviewedAt
```
- 학생 제출 시: Drive에 사진 저장 → 시트 한 줄 추가/갱신(status=`photo_submitted`) → 응답 `{ok:true, fileUrl}`.
- 부모 승인/보완: 시트의 같은 photoId 행의 `status`·`memo`·`reviewedAt` 갱신.
- 부모 앱이 목록을 새로 읽는 함수(`doGet?action=list&studentId=...` 또는 `listSubmissions`)는 v2에서 추가하면 되고, v1은 로컬 `photos`를 그대로 보여 준다.

### 4-4. Apps Script 스켈레톤 (v2 연결용, 참고 코드 — v1에는 미적용)
```js
// Apps Script → 웹앱으로 배포(실행: 나, 액세스: 모든 사람)
const ROOT = 'FLC';
const SHEET_ID = '여기에_스프레드시트_ID';
const STUDENT_TOKENS = { jeongmin: '...', jeongwoo: '...', jeongeun: '...' };
const PARENT_TOKEN = '...';

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.action === 'submitPhoto') {
    if (STUDENT_TOKENS[body.studentId] !== body.token) return json({ok:false, error:'auth'});
    const folder = getFolder_(body.studentId, body.date, body.subject);
    const base64 = body.dataUrl.split(',')[1];
    const blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg', body.date.replace(/-/g,'') + '_' + body.subject + '_' + body.photoId + '.jpg');
    const file = folder.createFile(blob);
    upsertRow_({photoId: body.photoId, studentId: body.studentId, subject: body.subject, day: body.day, date: body.date, fileUrl: file.getUrl(), status: 'photo_submitted', memo: '', submittedAt: new Date().toISOString(), reviewedAt: ''});
    return json({ok:true, fileUrl: file.getUrl()});
  }
  if (body.action === 'parentDecision') {
    if (body.token !== PARENT_TOKEN) return json({ok:false, error:'auth'});
    updateRow_(body.photoId, {status: body.status, memo: body.memo || '', reviewedAt: new Date().toISOString()});
    return json({ok:true});
  }
  return json({ok:false, error:'unknown action'});
}
function getFolder_(studentId, date, subject) {
  const parts = [ROOT, 'submissions', studentId, date, subject];
  let cur = DriveApp.getRootFolder();
  parts.forEach(function (p) {
    const it = cur.getFoldersByName(p);
    cur = it.hasNext() ? it.next() : cur.createFolder(p);
  });
  return cur;
}
// 시트 읽기·쓰기(upsertRow_/updateRow_/json)는 SpreadsheetApp로 구현 (생략)
```
> 위 코드는 형태만 보여 주는 스켈레톤이다. 실제 연결(v2)에서는 토큰을 학생 페이지 HTML에 그대로 박지 말고 `flc_v1` 설정에 넣거나 Apps Script가 발급한 짧은 토큰을 `localStorage`에 저장하는 방식을 쓴다.

### 4-5. 단계별 설정 가이드(v2에서 할 일)
1. ~~Google 드라이브에 `FLC` 폴더·`FLC_submissions` 시트 만들기~~ → 완료(2026-12-30, ID는 `docs/gas_flc_backend.gs`의 `CONFIG`에 들어 있음).
2. `script.google.com` → 새 프로젝트 이름 `FLC 백엔드` → `docs/gas_flc_backend.gs` 전체 붙여넣기 → 저장 → 함수 `flcSetupTokens` 1회 실행(권한 승인) → 실행 로그의 `PARENT_TOKEN`·학생 3명 토큰을 기기 설정에 넣을 값으로 보관(채팅·파일에 평문으로 남기지 않기).
3. 오른쪽 위 `배포 → 새 배포 → 웹 앱` · 실행 계정 `나` · 액세스 `모든 사람` → 배포 → `…/exec` URL 복사.
4. `learning/shared/config.js`의 `API_URL`에 그 URL을 넣고 커밋·푸시(토큰은 절대 커밋 금지) — 또는 커밋 없이 각 기기의 **연결 설정**에서 주소를 입력.
5. 각 기기에서 토큰 1회 입력: 부모 기기 `성장·설정 → 서버 연결 (부모 토큰)`에 `PARENT_TOKEN`, 아이 기기 `🔑 연결 설정`에 그 아이 토큰 → `연결 확인`이 `연결 확인 완료`로 나오는지.
6. 학생 페이지에서 사진 제출 → Drive `우리_가족_학습센터/submissions/<아이>/<날짜>/<과목>/`에 파일이 생기고 시트 행이 늘어나는지 확인.
7. 부모 앱에서 승인/보완 → 시트 행의 `status`·`memo`·`reviewedAt`이 바뀌는지 확인.
8. (선택) Supabase 같은 대안: `flc_submissions` 테이블 + Storage 버킷 + Edge Function 하나로 같은 `FLC.api.post` 계약(action 3개)을 구현하면 코드 변경 없이 교체 가능.

### 4-7. 2026-12-30 현재 상태 — 자동 배포는 런타임 차단, PC에서 1회만
- 이 작업 환경의 `gog appscript`는 런타임에서 막혀 있다: `gog appscript is not available in this runtime. This runtime provides gmail, calendar, drive (docs, sheets, slides, forms), tasks, and meet…` (게다가 gog appscript에는 create/run/get/content/pull/deployments(list)/versions(list)만 있고 코드 업로드·웹앱 배포 명령이 없다). `gog api`(generic REST)도 같은 차단. 브라우저의 Google 로그인도 없어 `script.google.com`을 대신 조작할 수 없다.
- 그래서 프런트엔드(`config.js`·`student_app.js`·`parent_app.js`·안내 허브)는 **/exec 주소 + 기기 localStorage 토큰**을 받을 준비를 마쳤다. `API_URL`은 아직 비어 있어 종전처럼 이 기기 저장 모드로 동작한다.
- 남은 일은 호감님 PC에서 위 4-5의 2~3번(붙여넣기 → `flcSetupTokens` → 웹 앱 배포 → `/exec` 주소 전달) 한 번. 주소를 받으면 `config.js` `API_URL` 한 줄 커밋·푸시 후 라이브 `?action=health`로 검증한다. 토큰은 호감님이 각 기기의 연결 설정에 직접 넣거나, 해시 링크(`#flc_token=…`)를 만들어 보내면 된다.

### 4-6. v1에서 백엔드 미연결로 남은 것 (정직 표기)
- **실시간 교차 기기 사진 전송**: 미연결. 지금은 그 기기의 localStorage에만 저장 → 같은 기기에서 아이 페이지와 부모 페이지를 열면 승인/보완이 서로 보임(같은 origin·같은 localStorage).
- **서버 인증·권한 분리**: 미연결. 부모 PIN은 클라이언트 잠금(초기 0000)이며 화면에 그렇게 표시.
- **Drive 자동 폴더 분류**: 미구현(v2).
- 학생 백업 JSON에는 사진 dataURL도 포함되므로 파일이 커질 수 있음(사진은 900px JPEG로 압축).

---

## 5단계. 과목별 학습 설계 요약

| 과목 | 오늘의 분량 | 완료 조건 | 복습 |
|---|---|---|---|
| 영어 | `student_<id>.js`의 Day 단어(정민 3→20, 정우 3→15, 정은 3→10) | 모든 단어 "외웠어요" + 퀴즈 1회 이상 완료 | `enTouch` SRS 0·1·4·8·15일, 영→한 4지선다·한→영 쓰기·오답 자동 복습·발음(`speechSynthesis` en-US)·예문·암기 상태 |
| 중국어 | 기존 14일 레슨(오늘은 Day 2, 1~14일 선택 가능) | 카드 모두 "확인했어요" + 4지선다 퀴즈 완료 + 따라 쓰기 1글자 | `zhTouch` SRS 1·4·8·15일, 원어민 MP3(`../../chinese/audio/*.mp3`), 한자·병음·성조 팁·훈음(`traceInfo`), 캔버스 따라 쓰기 |
| 수학 | Day별 3문제(1 기초 / 2 응용 / 3 서술형) | 3문제 모두 정답(서술형은 풀이 과정 입력 필수) | 힌트 먼저 → 단계별 풀이, 오답 노트 자동 저장, 다시 풀기·유사 문제 연습 |
| 독서 | Day별 책·페이지(Day 2는 Day 1 완료 전 **잠금**) | ① 책 확인 ② 어려운 단어 3개 확인 ③ 질문 2개 답변 ④ 한 문장 ⑤ 읽기 완료 버튼 | 완료 시 다음 분량 잠금 해제 배지 |

## 6단계. 부모 관리자 설계

- **PIN 잠금**: 초기 `0000`, `성장·설정`에서 변경. `sessionStorage`에 해제 표시(탭 닫으면 다시 잠김). 클라이언트 프로토타입임을 PIN 화면과 설정에 표시.
- **탭 1 전체 현황**: 3아이 카드 — 오늘 학습 완료율(n/4), 과목별 학습·사진 칩, 미완료 과목, 오늘 사진 제출·부모 확인 대기·보완 요청 건수, 정답률(오늘/누적).
  - **참여도(시작한 과목 n/4) · 수행도(학습 완료·부모 승인) · 장기 기억력(복습 응답 정답률)** 세 지표를 **합산하지 않고 각각 따로** 표시. 아이 간 비교·순위 없음.
- **탭 2 아이별 상세**: 아이 선택 → 영어/중국어/수학/독서 지표 + 오늘 답변 표시, 제출 사진 그리드 → 크게 보기 모달에서 **승인 / 보완 요청(메모 필수)**.
- **탭 3 성장·설정**: 일(7일)/주(4주)/월(3개월) 성장 막대(실제 `events`만, 없으면 빈 상태), 학년 변경(2026↔2027, 기록 보존), 과목별 수준 개별 변경, 전체 백업/복원(JSON), PIN 변경, 카카오톡 매일 발송 문구 생성기(3명 독립 URL 복사 버튼).

## 7단계. 카카오톡 매일 발송 & `딸램(@ttallaem3)` 위임 연동 안내

### 7-1. 매일 발송 문구 (부모 앱 → 성장·설정에서 복사)
- 정민 → `https://hogam4u.github.io/picdock-frame/learning/jeongmin/`
- 정우 → `https://hogam4u.github.io/picdock-frame/learning/jeongwoo/`
- 정은 → `https://hogam4u.github.io/picdock-frame/learning/jeongeun/`
- 예: `📚 정민아, 오늘의 학습센터야! 오늘 분량 확인하고 사진까지 올려 줘 😊 <자기 URL>`
- 1:1 대화방에 한 명씩(각자 자기 URL만). 기존 `📚-삼남매-아침-방학-공부-미션` 루틴의 카톡 발송을 그대로 이어 쓰면 되고, 문구에 새 학습센터 URL을 넣기만 하면 된다.
- 기존 `chinese/?tab=mission&day=n&user=<id>` 링크는 그대로 살아 있으므로(미변경) 병행해도 된다.

### 7-2. 딸램(@ttallaem3) 위임 시 넘길 것
`PERSON.md`의 위임 규칙(중단 루틴·작업명·시점 / 완료 항목 / 남은 미완료 항목·URL·기준)에 맞춰, 이 작업을 위임할 때는 아래를 그대로 전달하면 된다.
1. **작업명**: 우리 가족 학습센터 v1 — 아이별 학습 페이지·부모 관리자 운영/백엔드 연결.
2. **URL**: 위 4개(학생 3 + 부모 1). 허브는 `learning/`.
3. **파일**: `deployments/picdock-frame/learning/` (`shared/config.js`의 `API_URL` 한 줄이 백엔드 스위치), 문서 `deployments/picdock-frame/docs/family-learning-center-design.md`.
4. **남은 일**: ① Apps Script 웹앱 배포 후 `API_URL` 입력(4장 스켈레톤) ② 부모 앱 승인/보완의 서버 동기화 확인 ③ 매일 카톡 문구에 새 URL 반영(기존 아침 루틴 수정) ④ 백업 JSON 정기 보관.
5. **금기**: `chinese/`·`gifts/`·루트 `index.html` 수정 금지, `chinese_talk_v1:*` 키 삭제 금지, 학생 페이지에 형제 데이터·링크 추가 금지, 가짜 점수·기록 생성 금지.

## 8단계. 최종 검수 체크표

| # | 요구사항 | 상태 | 근거 / 비고 |
|---|---|---|---|
| 1 | 기존 `chinese/`·`gifts/`·루트 `index.html` 무변경 | ✅ 완료 | 커밋 diff로 확인 (`git show --stat`) |
| 2 | `learning/` 하위 신규 구조(cute.css, config.js, chinese_data.js, student_*.js, student_app.js, student/parent/hub HTML) | ✅ 완료 | 파일 목록 참고 |
| 3 | 귀여운 파스텔 디자인 · 390px 모바일 우선 · 가로 오버플로 0 | ✅ 완료 | 라이브 390px iframe 실측(아래 검수 기록) |
| 4 | 학생별 고유 컬러(정민 스카이블루/정우 민트/정은 피치/부모 코코아) | ✅ 완료 | `student_*.js`·`cute.css` |
| 5 | 정우 학년 **중1→중2** 반영(기존 오기 미복사) | ✅ 완료 | `student_jeongwoo.js` `gradeByYear {2026:'중1',2027:'중2'}` |
| 6 | `chinese/index.html`의 14일 데이터·퀴즈·성조·훈음 추출 + `../../chinese/audio` 재사용 | ✅ 완료 | `chinese_data.js` (cards 83 · days 14 · quiz 91 · tones 5 · traceInfo 89, learners 제거) |
| 7 | 학생별 데이터 파일 분리 · 자기 파일만 로드 · 형제 이름/ID 0건 | ✅ 완료 | 정적 grep + 라이브 DOM 검사 |
| 8 | 기존 `chinese_talk_v1:learner:<id>` 읽기 전용 이전(원본 무변경) | ✅ 완료 | `FLC.migrateLegacy()` — `getItem`만 사용. 실기기 기존 기록 이전은 아이 폰에서 처음 열 때 자동 수행(원본 있으면 확인 필요) |
| 9 | 실제 데이터만 사용(가짜 점수/성장률 없음), 기록 없으면 "아직 기록이 없어요"/"—" | ✅ 완료 | 부모 앱 성장 추이 빈 상태 문구·`—` 표시 |
| 10 | 영어: 새 단어 + SRS(당일·1·4·8·15일) + 발음 + 영→한 4지선다 + 한→영 쓰기 + 예문 + 오답 자동 복습 + 암기 상태 | ✅ 완료 | `student_app.js` 영어 패널 |
| 11 | 중국어: 14일 레슨 + MP3 + 한자·병음·성조·뜻·팁 + 4지선다 + 따라 쓰기 캔버스 + 1·4·8·15일 복습 | ✅ 완료 | 중국어 패널 |
| 12 | 수학: 3문제(기초/응용/서술형) + 입력·채점 + 힌트 먼저 → 단계별 풀이 + 오답 저장 + 다시/유사 문제 | ✅ 완료 | 수학 패널 |
| 13 | 독서: 5단계 + **실제 잠금(이전 분량 완료 전 다음 분량 잠김)** + 미완료 안내 배지 + 수준 관리 | ✅ 완료 | `readingLocked()` |
| 14 | 숙제 사진 인증: 카메라/갤러리(`accept="image/*" capture="environment"`), 과목·날짜 자동, 미리보기·재제출, 8단계 상태 배지, 학습/사진/승인 구분 | ✅ 완료 | 사진 제출 패널 |
| 15 | 백엔드 미연결 안내 문구 정직 표기 + `API_URL` 1줄 전환 | ✅ 완료 | `config.js` `API_URL`·`FLC.api` |
| 16 | 학생 기록 JSON 백업 버튼 | ✅ 완료 | "⬇ 내 기록 백업" |
| 17 | 부모 앱: PIN(0000·변경·프로토타입 표기) + 3탭(전체 현황 / 아이별 상세 / 성장·설정) | ✅ 완료 | `parent_app.js` |
| 18 | 부모: 완료율·과목별 완료·사진 제출·확인 대기·정답률·미완료 과목, 참여도/수행도/장기 기억력 **분리 표시(합산 금지)** | ✅ 완료 | 전체 현황 |
| 19 | 부모: 사진 크게 보기 모달 + 승인/보완 요청(메모) | ✅ 완료(같은 기기 즉시 반영) | 서버 동기화는 백엔드 연결 후 |
| 20 | 부모: 성장 추이(일/주/월), 아이 간 비교 금지, 학년 변경(기존 기록 보존), 과목별 수준 개별 변경, 백업/복원, 카톡 문구 생성기(독립 URL 3개 복사) | ✅ 완료 | 성장·설정 탭 |
| 21 | 루트 `learning/index.html` 안내 허브(부모/설정 링크만, 학생 이름·링크 미노출) | ✅ 완료 | 허브 |
| 22 | GitHub Pages 배포 + 4개 URL HTTP 200 + 390px 콘솔 오류 0·가로 오버플로 0·형제 노출 0 | ✅ 완료 | 검수 기록(9장) |
| 23 | 실시간 교차 기기 사진 전송 · 서버 인증 · Drive 자동 폴더 분류 | ⏳ 백엔드 연동 후 | `API_URL` + Apps Script(4장) |

## 9단계. 검수 기록 (2026-12-30, 라이브 GitHub Pages 실측)

- **검수 도구**: 원격 Chrome(브라우저 도구)에서 `learning/devcheck/frame390b.html`(390px iframe 검수용 임시 페이지, 검수 후 삭제)로 실제 라이브 페이지를 390px 뷰포트에서 열어 측정.
- **390px 실측 결과**

| 페이지 | innerWidth | scrollWidth | 가로 넘침 요소 | 형제 이름·ID | 로드 스크립트 | 제목 |
|---|---|---|---|---|---|---|
| `learning/jeongmin/` | 390 | 390 | 0 | 0건 (`정우·정은·jeongwoo·jeongeun` 없음) | config·chinese_data·**student_jeongmin**·student_app | 정민의 학습센터 |
| `learning/jeongwoo/` | 390 | 390 | 0 | 0건 (`정민·정은` 없음) | config·chinese_data·**student_jeongwoo**·student_app | 정우의 학습센터 |
| `learning/jeongeun/` | 390 | 390 | 0 | 0건 (`정민·정우` 없음) | config·chinese_data·**student_jeongeun**·student_app | 정은의 학습센터 |
| `learning/parent/` | 390 | 390 | 0 | (부모 화면: 3명 표시) | config·chinese_data·student 3개·parent_app | 부모 통합 관리자 |
| `learning/` (허브) | 390 | 390 | 0 | 0건 | config | 우리 가족 학습센터 · 안내 |

- **동작 검증(실제 클릭으로 확인)**
  - **영어**: `뜻 보기`→뜻·예문 표시, `외웠어요 ✓`→외운 단어 1/20·SRS `오늘 복습(당일)` 생성, `영→한 4지선다 퀴즈` 보기 섞임·정답 피드백·SRS 다음 간격(1일 뒤) 이동 확인.
  - **중국어**: Day 2 카드 5개 `확인했어요`, 4지선다 퀴즈 5문제(정답 4/5, 오답 피드백·해설), 따라 쓰기 캔버스(216×216) `다 썼어요` → `중국어 학습 완료`·SRS 1일 뒤 복습 등록. 기존 `chinese_talk_v1:learner:jeongmin` 기록이 있던 브라우저에서 "기존 「중국어 톡」 기록을 그대로 가져왔어요 — 완료 1일 · 응답 5개 · 정답률 100%" 표시 + 원본 키 유지 확인.
  - **수학**: 오답 채점 → 오답 노트 1개 저장·`다시 풀기`/`유사 문제로 연습` 노출, `힌트 보기` 후에만 `단계별 풀이 보기` 열림, `x2-x-6` 같은 위첨자 없는 입력도 정답 처리(정규화). 유사 문제 모달의 채점 버튼 클릭 정상(모달 stopPropagation 버그 수정 후 확인).
  - **독서**: Day 2는 Day 1 미완료라 잠금 게이트 표시 → `Day 1 독서 하러 가기` → 책 확인·단어 3개 확인·질문 2개·한 문장 입력 후 `⑤ 읽기 완료 처리` → `읽기 완료` 스탬프 + `Day 2 분량 열림 🔓`, Day 2 탭에서 잠금 해제 확인. 입력 중에는 화면이 다시 그려지지 않아 커서가 유지됨.
  - **사진 제출**: `test_photo.png`를 파일 입력으로 첨부 → 미리보기 → `영어 사진 제출 저장` → `사진 제출 완료`·썸네일·`12월 30일 제출`·`부모님 확인 요청 보내기` → `부모 확인 대기`.
  - **부모 앱**: PIN 0000 입력 → 전체 현황(정민 1/4, 참여도 3/4, 정답률 오늘 80% (4/5)·누적 71%, 장기 기억력 `—`, 정우·정은 0/4·`—`) → 아이별 상세 → 제출 사진 모달 → `승인` → 배지 `부모 승인`·토스트 확인. `성장·설정`에서 성장 막대(12/30 학습 완료 2과목·사진 1건만 실제 표시, 기록 없는 날은 0/빈 상태)·학년도 2027 전환(2027 고1/중2/중1, 기록 유지) 후 2026 복귀·과목별 수준·백업/복원·PIN 변경·카톡 문구 3명 독립 URL 복사 버튼 확인.
  - **JS 콘솔 오류**: 위 전 과정에서 런타임 오류로 페이지가 깨지거나 빈 화면이 나온 적 없음(모든 탭·모달 렌더/동작 확인). 각 JS 파일은 esprima로 구문 검사 통과.
- **스크린샷(390px 폭, 라이브 페이지 실제 캡처)**
  - `downloads/flc_jeongmin_mobile.png` — 390×1715 (정민: Day 2 영어 단어 카드, 오늘 학습 완료 1/4·사진 제출 1·부모 승인 1)
  - `downloads/flc_jeongwoo_mobile.png` — 390×1715 (정우: 2026 중1 → 2027 중2, 영단어 15개)
  - `downloads/flc_jeongeun_mobile.png` — 390×2340 (정은: 2026 초6 → 2027 중1, 영단어 10개·퀴즈 버튼·푸터)
  - `downloads/flc_parent_mobile.png` — 390×1683 (부모: 전체 현황 3아이 카드)
- **커밋**
  - `0108c4b` learning: add family learning center v1 (student pages, parent admin, shared data) + design doc
  - `b7dca54` 검수용 임시 프레임 폴더 이름 변경(_dev → devcheck; Jekyll이 `_` 시작 폴더를 무시)
  - `6c29ddc` 모달 클릭 전파 버그 수정, `x2` 표기 정답 처리, 독서 입력 중 화면 유지
  - `388f54e` 수학 채점 시 현재 입력칸 값 사용
  - `95e513e` 부모 PIN 키패드 부분 갱신, 학년 매핑 주석
  - (마지막) 검수용 임시 프레임 삭제 + 이 문서 검수 기록 갱신
- **기존 파일 무변경**: `chinese/`·`gifts/`·루트 `index.html`·`photos.json`·`voices/`·`README.md` 는 커밋 diff 0줄.

### 2026-12-30 추가 검수 — 기기 연결 설정(토큰) UI
- **검수 도구**: `learning/devcheck/frame390c.html`(390px iframe 검수용 임시 페이지, 검수 후 삭제)로 라이브 GitHub Pages 실측.
- **390px 실측**: 학생(`jeongmin`)/부모(`parent`) 모두 innerWidth 390 · scrollWidth 375 · 가로 넘침 요소 0.
- **학생 페이지**: 추가 탭 3개(`📷 사진 제출` · `🔑 연결 설정` · `⬇ 내 기록 백업`, 각 111×58px) 한 줄 표시. `🔑 연결 설정` → 칩 `주소 없음`·`토큰 없음`, 입력 2개(317px), 버튼 `저장`/`연결 확인`/`지우기`. 더미 값 저장 → `주소 설정됨`·`내 토큰 저장됨 ••••1234`·탭 라벨 `연결됨`·푸터 `서버 동기화 연결됨`; `연결 확인`은 응답 없는 더미 주소에 안전한 실패 안내(`서버 응답이 정상이 아니에요…`); `지우기` → 로컬 모드 복귀.
- **URL 해시 1회 주입**: `…/jeongmin/#flc_api=…&flc_token=…`을 열면 주소창 해시가 지워지고(`history.replaceState`) 새 문서에서도 `연결됨` 유지.
- **부모 관리자**: PIN 0000 → `성장·설정`에 `서버 연결 (부모 토큰)` 카드 렌더(390px에서 카드 높이 432px, 넘침 0), 저장/연결 확인/지우기 동작.
- **구문 검사**: `config.js`·`student_app.js`·`parent_app.js` esprima 통과. 커밋 파일에 토큰 없음(64자리 hex grep 0, 값은 코드에 없음).
- **커밋**: `d8fec21` 기기별 연결 설정(주소+토큰) UI·문서 · `0f8cb89` 좁은 추가 탭 활성 점 겹침 수정 · (마지막) 임시 프레임 삭제 + 이 기록.

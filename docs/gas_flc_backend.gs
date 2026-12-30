/**
 * =====================================================================
 *  우리 가족 학습센터 (Family Learning Center, FLC) · Google Apps Script 백엔드
 *  파일: docs/gas_flc_backend.gs   ·   버전: v2.0.0   ·   작성일: 2026-12-30
 * ---------------------------------------------------------------------
 *  이 파일 하나를 script.google.com 새 프로젝트에 붙여넣고 웹 앱으로 배포하면
 *  「우리_가족_학습센터」 Drive 폴더와 「FLC_submissions」 시트 원장에
 *  사진 제출 · 부모 확인 요청 · 부모 승인/보완 · 목록 조회가 동작합니다.
 *
 *  ▣ 3단계 배포 안내 (복사해서 그대로 따라 하면 됩니다)
 *   1) https://script.google.com → [새 프로젝트] → 이 파일 전체를 편집기에 붙여넣고 저장(💾)
 *      · 프로젝트 이름은 예: "FLC 백엔드"
 *   2) 편집기 상단 함수 선택에서 `flcSetupTokens` 를 골라 [실행] 1회
 *      → Google 권한 요청이 뜨면 "고급 → (프로젝트 이름)으로 이동 → 허용"으로 승인
 *      → 하단 실행 로그에 나온 PARENT_TOKEN · student 토큰을 각 페이지 설정에 넣을 값으로 보관
 *      (또는 ⚙ 프로젝트 설정 → 스크립트 속성에 PARENT_TOKEN, STUDENT_TOKENS 를 직접 입력해도 됩니다)
 *   3) 오른쪽 위 [배포] → [새 배포] → 유형 "웹 앱"
 *      · 실행 계정: "나"   ·   다음 사용자로 실행: (없음)   ·   액세스 권한: "모든 사람"
 *      → [배포] → 나오는 웹 앱 URL(.../exec)을 복사
 *
 *  ▣ 보안 원칙
 *   - 토큰(PARENT_TOKEN, STUDENT_TOKENS)은 이 파일에 적지 않습니다.
 *     반드시 Apps Script의 [스크립트 속성](PropertiesService)에만 저장합니다.
 *     (이 파일은 공개 GitHub 저장소에 올라가므로 비밀 값을 파일에 적으면 안 됩니다.)
 *   - 모든 요청은 서버에서 토큰을 검증합니다.
 *       · 학생 토큰 → submitPhoto / requestReview 는 "자기 studentId"만 가능
 *                      listSubmissions 는 "본인 행만" 반환 (서버 측 데이터 분리)
 *       · 부모 토큰 → parentDecision(승인/보완), listSubmissions(전체)
 *   - 파일 삭제·덮어쓰기 없음: 같은 photoId 재제출은 새 파일을 추가하고 원장 행만 최신 파일로 갱신합니다.
 *
 *  ▣ 지원 액션 (POST: JSON 본문, Content-Type: text/plain 권장 — CORS 프리플라이트 없음)
 *   - health            : { ok:true, service:'FLC' }                     (GET ?action=health 도 가능)
 *   - submitPhoto       : { studentId, subject, date, dataUrl, photoId, day, token }
 *                         → submissions/<studentId>/<date>/<subject>/<파일>.jpg 저장 + 원장 행 추가/갱신
 *   - requestReview     : { studentId, photoId, subject, day, token }    → 원장 상태 "부모 확인 대기"
 *   - parentDecision    : { studentId, photoId, subject, day, status:'approved'|'needs_fix', memo, token }
 *                         → 부모 토큰 검증 후 "부모 승인" / "보완 요청" + 메모·reviewedAt 갱신
 *   - listSubmissions   : { token, studentId?, date?, status? }          (GET ?action=listSubmissions&token=... 도 가능)
 *                         → 부모 토큰이면 전체, 학생 토큰이면 본인 studentId 행만
 *   토큰은 본문 token / 쿼리 ?token= / 헤더 X-Flc-Token 중 아무 곳이나 가능합니다.
 *
 *  ▣ 원장 시트(FLC_submissions) 열 순서 (1행 헤더)
 *   photoId | studentId | date | subject | status | memo | fileId | fileUrl | submittedAt | reviewedAt
 *   · status 열에는 사람이 읽기 쉬운 한글 라벨을 저장합니다:
 *       "사진 제출 완료" (= photo_submitted)  "부모 확인 대기" (= parent_review)
 *       "부모 승인" (= approved)              "보완 요청" (= needs_fix)
 *     API 응답에는 status(영문 키)와 statusLabel(한글 라벨)을 함께 돌려줍니다.
 *   · 시각(submittedAt/reviewedAt)은 ISO 8601(UTC) 문자열입니다.
 * =====================================================================
 */

var APP_VERSION = '2.0.0';

/* ── 이 계정에 실제로 만들어 둔 Drive 폴더 · 시트 (2026-12-30 생성) ───────── */
var CONFIG = {
  ROOT_FOLDER_ID: '1_m0e8iFSCTwgvWKTZGRGRLW9Y7gVUoKT',        // 우리_가족_학습센터
  SUBMISSIONS_FOLDER_ID: '1wkXXo1v0cNWRaARvwkgTD8VrW30IzNoh', // 우리_가족_학습센터/submissions
  SHEET_ID: '193BG2b3WkbiM-nLRbTZXc7GiKSK7pOZwuaIP3YA6odc',  // FLC_submissions (스프레드시트)
  SHEET_TAB: '',                                              // '' = 첫 번째 시트(시트1) 사용
  MAX_PHOTO_BYTES: 8 * 1024 * 1024,                           // 사진 1장 최대 8MB
  TIMEZONE: 'Asia/Seoul'
};

/* 학생별 사전 생성 폴더 (우리_가족_학습센터/submissions/<id>) */
var STUDENT_FOLDER_IDS = {
  jeongmin: '1MnMiSQdkrxtbsH0A0-Y35mIV1_2wUEZx',
  jeongwoo: '13akm1C9t5WQplmgDyHbTT4JrOfgB2syw',
  jeongeun: '1SoDqrlLpcVoUzvFCWmEV6-tcIlC5pdvx'
};

var STUDENTS = ['jeongmin', 'jeongwoo', 'jeongeun'];
var SUBJECTS = ['english', 'chinese', 'math', 'reading'];

var HEADER = ['photoId', 'studentId', 'date', 'subject', 'status', 'memo', 'fileId', 'fileUrl', 'submittedAt', 'reviewedAt'];
var COL = { photoId: 1, studentId: 2, date: 3, subject: 4, status: 5, memo: 6, fileId: 7, fileUrl: 8, submittedAt: 9, reviewedAt: 10 };

/* 상태: 영문 키 ↔ 시트에 저장하는 한글 라벨 */
var STATUS_TO_LABEL = {
  photo_submitted: '사진 제출 완료',
  parent_review: '부모 확인 대기',
  approved: '부모 승인',
  needs_fix: '보완 요청'
};
var LABEL_TO_STATUS = {
  '사진 제출 완료': 'photo_submitted',
  '부모 확인 대기': 'parent_review',
  '부모 승인': 'approved',
  '보완 요청': 'needs_fix'
};

/* =====================================================================
 *  웹 앱 진입점 (doGet / doPost)
 * ===================================================================== */
function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    var action = p.action || 'health';
    if (action === 'health') {
      return json_({ ok: true, service: 'FLC', version: APP_VERSION, time: new Date().toISOString() });
    }
    if (action === 'listSubmissions') {
      return handleList_({
        token: tokenFrom_(p, e),
        studentId: p.studentId || '',
        date: p.date || '',
        status: p.status || ''
      });
    }
    return json_({ ok: false, service: 'FLC', error: 'unknown_action', action: action });
  } catch (err) {
    return json_({ ok: false, error: 'server_error', message: String((err && err.message) || err) });
  }
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  if (!body || typeof body !== 'object') body = {};
  var action = body.action;
  var token = tokenFrom_(body, e);
  try {
    switch (action) {
      case 'health':
        return json_({ ok: true, service: 'FLC', version: APP_VERSION, time: new Date().toISOString() });
      case 'submitPhoto':
        return handleSubmitPhoto_(body, token);
      case 'requestReview':
        return handleRequestReview_(body, token);
      case 'parentDecision':
        return handleParentDecision_(body, token);
      case 'listSubmissions':
        return handleList_({
          token: token,
          studentId: body.studentId || '',
          date: body.date || '',
          status: body.status || ''
        });
      default:
        return json_({ ok: false, error: 'unknown_action', action: action || null });
    }
  } catch (err) {
    return json_({ ok: false, error: 'server_error', message: String((err && err.message) || err) });
  }
}

/* =====================================================================
 *  액션: submitPhoto — 사진 업로드 + 원장 행 추가/갱신
 * ===================================================================== */
function handleSubmitPhoto_(body, token) {
  var studentId = String(body.studentId || '').trim();
  if (STUDENTS.indexOf(studentId) < 0) return json_({ ok: false, error: 'invalid_student' });

  var auth = authRole_(token);
  if (!auth || auth.role !== 'student' || auth.studentId !== studentId) {
    return authError_(auth ? '이 학생의 토큰이 아닙니다.' : null);
  }

  var subject = String(body.subject || '').trim().toLowerCase();
  if (SUBJECTS.indexOf(subject) < 0) return json_({ ok: false, error: 'invalid_subject' });

  var date = String(body.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidDate_(date)) {
    return json_({ ok: false, error: 'invalid_date', message: 'date 는 YYYY-MM-DD 형식이어야 합니다.' });
  }

  var photoId = String(body.photoId || '').trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,79}$/.test(photoId)) {
    return json_({ ok: false, error: 'invalid_photoId' });
  }

  var parsed = parseDataUrl_(body.dataUrl);
  if (!parsed) {
    return json_({ ok: false, error: 'invalid_image', message: 'dataUrl 은 data:image/jpeg;base64,... 형식이어야 합니다.' });
  }
  var bytes;
  try {
    bytes = Utilities.base64Decode(parsed.base64);
  } catch (err) {
    return json_({ ok: false, error: 'invalid_base64' });
  }
  if (!bytes || bytes.length < 100) return json_({ ok: false, error: 'empty_image' });
  if (bytes.length > CONFIG.MAX_PHOTO_BYTES) {
    return json_({ ok: false, error: 'too_large', maxBytes: CONFIG.MAX_PHOTO_BYTES, bytes: bytes.length });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    ensureHeader_();

    // 1) 같은 photoId 가 이미 있는지 먼저 확인한다 (파일을 만들기 전에 — 다른 학생 photoId 면 파일을 남기지 않고 거절)
    var rows = readRows_();
    var found = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].photoId === photoId) { found = rows[i]; break; }
    }
    if (found && found.studentId !== studentId) {
      return json_({ ok: false, error: 'photo_id_conflict', message: '다른 학생이 쓰는 photoId 입니다.' });
    }

    // 2) Drive 에 사진 저장 (기존 파일은 건드리지 않고 새 파일로 추가)
    var now = new Date();
    var nowIso = now.toISOString();
    var stamp = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyyMMdd_HHmm');
    var filename = date.replace(/-/g, '') + '_' + stamp.slice(9) + '_' + photoId + parsed.ext;
    var folder = getSubmissionFolder_(studentId, date, subject);
    var blob = Utilities.newBlob(bytes, parsed.mime, filename);
    var file = folder.createFile(blob);
    try { file.setDescription('FLC 제출 사진 · ' + studentId + ' · ' + date + ' · ' + subject); } catch (ignore) {}
    var fileId = file.getId();
    var fileUrl = file.getUrl();

    // 3) 원장 행 추가/갱신 — 상태 "사진 제출 완료", 메모·reviewedAt 초기화
    var label = STATUS_TO_LABEL.photo_submitted;
    if (found) {
      // date·subject·status·memo·fileId·fileUrl (3~8열) 갱신 후 submittedAt·reviewedAt (9~10열) 갱신
      sheet_().getRange(found.row, COL.date, 1, COL.fileUrl - COL.date + 1).setValues([[
        date, subject, label, '', fileId, fileUrl
      ]]);
      sheet_().getRange(found.row, COL.submittedAt, 1, 2).setValues([[nowIso, '']]);
    } else {
      sheet_().appendRow([
        photoId, studentId, date, subject, label, '', fileId, fileUrl, nowIso, ''
      ]);
    }

    return json_({
      ok: true,
      service: 'FLC',
      action: 'submitPhoto',
      photoId: photoId,
      studentId: studentId,
      date: date,
      subject: subject,
      status: 'photo_submitted',
      statusLabel: label,
      fileId: fileId,
      fileUrl: fileUrl,
      submittedAt: nowIso,
      updated: !!found
    });
  } finally {
    lock.releaseLock();
  }
}

/* =====================================================================
 *  액션: requestReview — 학생이 "부모님 확인 요청" → 상태 "부모 확인 대기"
 * ===================================================================== */
function handleRequestReview_(body, token) {
  var studentId = String(body.studentId || '').trim();
  if (STUDENTS.indexOf(studentId) < 0) return json_({ ok: false, error: 'invalid_student' });

  var auth = authRole_(token);
  if (!auth || auth.role !== 'student' || auth.studentId !== studentId) {
    return authError_(auth ? '이 학생의 토큰이 아닙니다.' : null);
  }

  var photoId = String(body.photoId || '').trim();
  if (!photoId) return json_({ ok: false, error: 'missing_photoId' });

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var rows = readRows_();
    var found = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].photoId === photoId && rows[i].studentId === studentId) { found = rows[i]; break; }
    }
    if (!found) return json_({ ok: false, error: 'not_found', message: '먼저 사진을 제출해 주세요.' });

    var label = STATUS_TO_LABEL.parent_review;
    sheet_().getRange(found.row, COL.status).setValue(label);

    return json_({
      ok: true,
      service: 'FLC',
      action: 'requestReview',
      photoId: photoId,
      studentId: studentId,
      status: 'parent_review',
      statusLabel: label
    });
  } finally {
    lock.releaseLock();
  }
}

/* =====================================================================
 *  액션: parentDecision — 부모 토큰 검증 후 "부모 승인" / "보완 요청" + 메모
 * ===================================================================== */
function handleParentDecision_(body, token) {
  var auth = authRole_(token);
  if (!auth || auth.role !== 'parent') {
    return authError_(auth ? '부모 토큰이 필요합니다.' : null);
  }

  var photoId = String(body.photoId || '').trim();
  if (!photoId) return json_({ ok: false, error: 'missing_photoId' });

  var decisionKey = normalizeStatus_(body.status);
  if (decisionKey !== 'approved' && decisionKey !== 'needs_fix') {
    return json_({ ok: false, error: 'invalid_status', message: "status 는 'approved' 또는 'needs_fix' 여야 합니다." });
  }

  var memo = String(body.memo == null ? '' : body.memo).trim();
  if (memo.length > 500) memo = memo.slice(0, 500);
  var studentId = String(body.studentId || '').trim();

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var rows = readRows_();
    var found = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].photoId === photoId) { found = rows[i]; break; }
    }
    if (!found) return json_({ ok: false, error: 'not_found' });
    if (studentId && found.studentId !== studentId) {
      return json_({ ok: false, error: 'student_mismatch', message: '이 photoId 는 다른 학생의 제출입니다.' });
    }

    var label = STATUS_TO_LABEL[decisionKey];
    var nowIso = new Date().toISOString();
    // status·memo (5~6열) 와 reviewedAt (10열) 은 떨어져 있어 따로 쓴다
    sheet_().getRange(found.row, COL.status, 1, 2).setValues([[label, memo]]);
    sheet_().getRange(found.row, COL.reviewedAt).setValue(nowIso);

    return json_({
      ok: true,
      service: 'FLC',
      action: 'parentDecision',
      photoId: photoId,
      studentId: found.studentId,
      status: decisionKey,
      statusLabel: label,
      memo: memo,
      reviewedAt: nowIso
    });
  } finally {
    lock.releaseLock();
  }
}

/* =====================================================================
 *  액션: listSubmissions — 부모 토큰=전체 / 학생 토큰=본인 행만 (서버 측 분리)
 * ===================================================================== */
function handleList_(params) {
  var auth = authRole_(params.token);
  if (!auth) return authError_(null);

  var all = readRows_().map(function (r) { return publicRow_(r); });

  var out;
  var scope;
  if (auth.role === 'parent') {
    scope = 'all';
    out = all;
    var wantStudent = String(params.studentId || '').trim();
    if (wantStudent) out = out.filter(function (r) { return r.studentId === wantStudent; });
  } else {
    // 학생: 요청 파라미터와 관계없이 무조건 본인 studentId 행만 (다른 형제 데이터 0건)
    scope = 'self';
    out = all.filter(function (r) { return r.studentId === auth.studentId; });
    if (params.studentId && String(params.studentId).trim() !== auth.studentId) out = [];
  }

  var wantDate = String(params.date || '').trim();
  if (wantDate) out = out.filter(function (r) { return r.date === wantDate; });

  var wantStatus = normalizeStatus_(params.status);
  if (wantStatus) out = out.filter(function (r) { return r.status === wantStatus; });

  out.sort(function (a, b) { return String(b.submittedAt).localeCompare(String(a.submittedAt)); });

  return json_({
    ok: true,
    service: 'FLC',
    action: 'listSubmissions',
    role: auth.role,
    scope: scope,
    studentId: auth.role === 'student' ? auth.studentId : null,
    count: out.length,
    submissions: out
  });
}

/* =====================================================================
 *  인증 · 토큰 (스크립트 속성에만 저장 — 이 파일에 비밀 값 없음)
 * ===================================================================== */
function props_() { return PropertiesService.getScriptProperties(); }

function tokenFrom_(src, e) {
  if (src && src.token) return String(src.token).trim();
  if (src && src.t) return String(src.t).trim();
  if (e && e.parameter && e.parameter.token) return String(e.parameter.token).trim();
  if (e && e.headers) {
    var keys = Object.keys(e.headers);
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i]).toLowerCase() === 'x-flc-token') return String(e.headers[keys[i]]).trim();
    }
  }
  return '';
}

function getParentToken_() {
  return String(props_().getProperty('PARENT_TOKEN') || '').trim();
}

function getStudentTokens_() {
  var out = {};
  var raw = props_().getProperty('STUDENT_TOKENS');
  if (raw) {
    try {
      var obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') {
        STUDENTS.forEach(function (id) { if (obj[id]) out[id] = String(obj[id]).trim(); });
      }
    } catch (ignore) {}
  }
  // 개별 속성(STUDENT_TOKEN_JEONGMIN 등)이 있으면 우선
  STUDENTS.forEach(function (id) {
    var v = props_().getProperty('STUDENT_TOKEN_' + id.toUpperCase());
    if (v) out[id] = String(v).trim();
  });
  return out;
}

/** 토큰 → 역할. {role:'parent'} | {role:'student', studentId} | null */
function authRole_(token) {
  token = String(token || '').trim();
  if (!token) return null;
  var pt = getParentToken_();
  if (pt && safeEqual_(token, pt)) return { role: 'parent' };
  var st = getStudentTokens_();
  for (var i = 0; i < STUDENTS.length; i++) {
    var id = STUDENTS[i];
    if (st[id] && safeEqual_(token, st[id])) return { role: 'student', studentId: id };
  }
  return null;
}

function authError_(hint) {
  var configured = !!(getParentToken_() || Object.keys(getStudentTokens_()).length);
  return json_({
    ok: false,
    error: 'auth',
    message: hint || (configured ? '토큰이 올바르지 않습니다.' : '서버에 토큰이 아직 설정되지 않았습니다. Apps Script 편집기에서 flcSetupTokens() 를 1회 실행하세요.')
  });
}

/** 길이·내용을 시간 차이 없이 비교 */
function safeEqual_(a, b) {
  a = String(a); b = String(b);
  if (!a || !b) return false;
  var diff = a.length ^ b.length;
  var n = Math.max(a.length, b.length);
  for (var i = 0; i < n; i++) {
    var ca = i < a.length ? a.charCodeAt(i) : 0;
    var cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= (ca ^ cb);
  }
  return diff === 0;
}

/* =====================================================================
 *  시트 · Drive 도우미
 * ===================================================================== */
function ss_() { return SpreadsheetApp.openById(CONFIG.SHEET_ID); }

function sheet_() {
  var ss = ss_();
  if (CONFIG.SHEET_TAB) {
    var named = ss.getSheetByName(CONFIG.SHEET_TAB);
    if (named) return named;
  }
  return ss.getSheets()[0];
}

function ensureHeader_() {
  var sh = sheet_();
  var first = sh.getRange(1, 1, 1, HEADER.length).getValues()[0];
  var ok = true;
  for (var i = 0; i < HEADER.length; i++) {
    if (String(first[i] || '').trim() !== HEADER[i]) { ok = false; break; }
  }
  if (!ok) sh.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);
}

function readRows_() {
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, HEADER.length).getValues();
  var rows = [];
  for (var i = 0; i < vals.length; i++) {
    var r = vals[i];
    if (!r[0] && !r[1]) continue;
    rows.push({
      row: i + 2,
      photoId: String(r[0] || '').trim(),
      studentId: String(r[1] || '').trim(),
      date: fmtCell_(r[2]),
      subject: String(r[3] || '').trim(),
      statusLabel: String(r[4] || '').trim(),
      memo: String(r[5] || ''),
      fileId: String(r[6] || '').trim(),
      fileUrl: String(r[7] || '').trim(),
      submittedAt: fmtCell_(r[8]),
      reviewedAt: fmtCell_(r[9])
    });
  }
  return rows;
}

function publicRow_(r) {
  var key = LABEL_TO_STATUS[r.statusLabel] || r.statusLabel;
  return {
    photoId: r.photoId,
    studentId: r.studentId,
    date: r.date,
    subject: r.subject,
    status: key,
    statusLabel: STATUS_TO_LABEL[key] || r.statusLabel,
    memo: r.memo,
    fileId: r.fileId,
    fileUrl: r.fileUrl,
    submittedAt: r.submittedAt,
    reviewedAt: r.reviewedAt
  };
}

/** submissions/<studentId>/<date>/<subject>/ 폴더를 (없으면 만들어) 돌려준다 */
function getSubmissionFolder_(studentId, date, subject) {
  var base;
  if (STUDENT_FOLDER_IDS[studentId]) {
    try { base = DriveApp.getFolderById(STUDENT_FOLDER_IDS[studentId]); } catch (ignore) { base = null; }
  }
  if (!base) {
    var sub = DriveApp.getFolderById(CONFIG.SUBMISSIONS_FOLDER_ID);
    base = getOrCreateChildFolder_(sub, studentId);
  }
  var dateFolder = getOrCreateChildFolder_(base, date);
  return getOrCreateChildFolder_(dateFolder, subject);
}

function getOrCreateChildFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent.createFolder(name);
}

function parseDataUrl_(dataUrl) {
  var s = String(dataUrl || '');
  var m = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+\/=\s]+)$/.exec(s);
  if (!m) return null;
  var mime = m[1].toLowerCase();
  if (mime === 'image/jpg') mime = 'image/jpeg';
  var ext = mime === 'image/png' ? '.png' : (mime === 'image/webp' ? '.webp' : '.jpg');
  return { mime: mime, ext: ext, base64: m[2].replace(/\s+/g, '') };
}

function isValidDate_(s) {
  var p = String(s).split('-');
  var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
  var dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function fmtCell_(v) {
  if (v instanceof Date) return v.toISOString();
  return String(v == null ? '' : v).trim();
}

/** 'approved' | 'needs_fix' | '부모 승인' | '보완 요청' 등 → 영문 키 (없으면 '') */
function normalizeStatus_(s) {
  var v = String(s == null ? '' : s).trim();
  if (!v) return '';
  if (STATUS_TO_LABEL[v]) return v;
  if (LABEL_TO_STATUS[v]) return LABEL_TO_STATUS[v];
  var low = v.toLowerCase();
  if (STATUS_TO_LABEL[low]) return low;
  return v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* =====================================================================
 *  편집기에서 1회 실행하는 설정 도우미 (웹 액션으로는 노출되지 않음)
 * ===================================================================== */

/**
 * 토큰을 만들어 스크립트 속성에 저장하고 실행 로그에 출력합니다.
 * 이미 PARENT_TOKEN 이 있으면 덮어쓰지 않습니다. 새로 만들려면 flcSetupTokens(true).
 * @param {boolean} [force] true 면 기존 토큰을 새로 교체
 */
function flcSetupTokens(force) {
  var p = props_();
  var existingParent = p.getProperty('PARENT_TOKEN');
  var existingStudents = getStudentTokens_();
  var anyExisting = !!existingParent || Object.keys(existingStudents).length > 0;
  if (anyExisting && force !== true) {
    Logger.log('이미 토큰이 설정되어 있습니다. 새로 만들려면 flcSetupTokens(true) 를 실행하세요.');
    Logger.log('PARENT_TOKEN 설정됨: ' + (existingParent ? '예' : '아니오'));
    STUDENTS.forEach(function (id) { Logger.log('student ' + id + ' 토큰 설정됨: ' + (existingStudents[id] ? '예' : '아니오')); });
    return;
  }
  var parentToken = newToken_();
  var studentTokens = {};
  STUDENTS.forEach(function (id) { studentTokens[id] = newToken_(); });

  p.setProperty('PARENT_TOKEN', parentToken);
  p.setProperty('STUDENT_TOKENS', JSON.stringify(studentTokens));
  STUDENTS.forEach(function (id) { p.deleteProperty('STUDENT_TOKEN_' + id.toUpperCase()); });

  Logger.log('===== FLC 토큰 생성 완료 (이 값은 다시 보여 주지 않으니 안전하게 보관하세요) =====');
  Logger.log('PARENT_TOKEN = ' + parentToken);
  STUDENTS.forEach(function (id) { Logger.log('STUDENT ' + id + ' = ' + studentTokens[id]); });
  Logger.log('=======================================================================');
  Logger.log('다음: 부모 페이지 설정에 PARENT_TOKEN, 각 학생 페이지 설정에 자기 STUDENT 토큰을 넣으세요.');
  Logger.log('토큰을 바꾸고 싶으면 flcSetupTokens(true) 를 다시 실행하면 됩니다.');
}

/**
 * 폴더·시트·헤더·토큰 설정 상태를 점검해 실행 로그에 출력합니다. (값은 출력하지 않음)
 */
function flcCheckSetup() {
  var lines = [];
  lines.push('FLC 백엔드 v' + APP_VERSION + ' 점검');
  try {
    var root = DriveApp.getFolderById(CONFIG.ROOT_FOLDER_ID);
    lines.push('✓ 루트 폴더: ' + root.getName() + ' (' + root.getId() + ')');
    var subs = DriveApp.getFolderById(CONFIG.SUBMISSIONS_FOLDER_ID);
    lines.push('✓ submissions 폴더: ' + subs.getName());
    STUDENTS.forEach(function (id) {
      var f = DriveApp.getFolderById(STUDENT_FOLDER_IDS[id]);
      lines.push('  · ' + id + ' 폴더: ' + f.getName() + ' (' + f.getId() + ')');
    });
  } catch (err) {
    lines.push('✗ Drive 폴더 접근 실패: ' + err);
  }
  try {
    var sh = sheet_();
    lines.push('✓ 시트: ' + ss_().getName() + ' / 탭 "' + sh.getName() + '" / ' + Math.max(sh.getLastRow() - 1, 0) + '행');
    var header = sh.getRange(1, 1, 1, HEADER.length).getValues()[0].join(' | ');
    lines.push('  헤더: ' + header);
  } catch (err) {
    lines.push('✗ 시트 접근 실패: ' + err);
  }
  var pt = getParentToken_();
  var st = getStudentTokens_();
  lines.push('토큰: PARENT_TOKEN ' + (pt ? '설정됨' : '없음 ✗') +
    ' / 학생 ' + STUDENTS.map(function (id) { return id + ' ' + (st[id] ? '설정됨' : '없음 ✗'); }).join(', '));
  Logger.log(lines.join('\n'));
}

function newToken_() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); // 64자리 16진수 (256비트)
}

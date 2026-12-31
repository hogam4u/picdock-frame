/* =====================================================================
   우리 가족 학습센터 (Family Learning Center) v1 · 공용 설정 + 저장소 + 규칙
   - 모든 페이지가 이 파일 하나를 공통으로 씁니다.
   - 여기에는 어떤 학생의 이름·기록도 넣지 않습니다. (학생별 데이터는 student_<id>.js)
   ===================================================================== */
(function () {
  'use strict';

  var CFG = {
    VERSION: '1.0.0',
    BUILD: '2026-12-30',
    APP_NAME: '우리 가족 학습센터',

    /* ── 백엔드 연동 슬롯 ──────────────────────────────────────────
       비어 있으면 "이 기기 저장 모드"(localStorage)로 동작합니다.
       Google Apps Script 웹앱의 /exec 주소를 여기에 한 줄 넣으면
       사진 제출·부모 승인이 자동으로 서버 동기화됩니다.
       기기에서만 임시로 쓰려면 각 페이지의 「연결 설정」(localStorage)이나
       URL 해시 한 번 주입(#flc_api=<exec주소>&flc_token=<토큰>)을 쓰세요.
       ⚠ 토큰(PARENT_TOKEN / STUDENT_TOKEN)은 절대 이 파일·저장소에 적지 않습니다.
         토큰은 그 기기의 localStorage에만 저장됩니다.
       자세한 설정 방법: docs/family-learning-center-design.md 4장 */
    API_URL: 'https://script.google.com/macros/s/AKfycbzxxQfdIx4c8CuOi3fEe2r89oguDvh12rnRDsC01Boohnvs-MubNI_IlkAu2cNC_3tQ8g/exec',

    STORE_PREFIX: 'flc_v1',
    LEGACY_CHINESE_PREFIX: 'chinese_talk_v1:learner:',   // 기존 「중국어 톡」 기록 (읽기 전용으로만 읽음)

    /* SRS 간격(일) */
    SRS_EN_DAYS: [0, 1, 4, 8, 15],   // 당일 · 1일 · 4일 · 8일 · 15일
    SRS_ZH_DAYS: [1, 4, 8, 15],      // 1일 · 4일 · 8일 · 15일
    MASTER_STAGE_EN: 5,
    MASTER_STAGE_ZH: 4,

    LEVELS: ['기초', '기본', '응용', '심화'],

    SUBJECTS: {
      english: { key: 'english', label: '영어', color: '#5B7FE0', soft: '#EAF0FE', deep: '#3D5CB8' },
      chinese: { key: 'chinese', label: '중국어', color: '#D9942B', soft: '#FDF2DC', deep: '#A56B12' },
      math: { key: 'math', label: '수학', color: '#8A6FE0', soft: '#F0ECFD', deep: '#5E45B5' },
      reading: { key: 'reading', label: '독서', color: '#3F9E80', soft: '#E4F5EE', deep: '#2A7A61' }
    },
    SUBJECT_ORDER: ['english', 'chinese', 'math', 'reading'],

    /* 8단계 숙제 상태
       학습 3단계: 학습 전 → 학습 진행 중 → 학습 완료
       숙제 5단계: 사진 제출 대기 → 사진 제출 완료 → 부모 확인 대기 → 부모 승인 / 보완 요청
       (학습 완료와 사진 제출, 부모 승인을 서로 다른 칩으로 명확히 구분해 표시) */
    LEARN_STATUS: [
      { key: 'not_started', label: '학습 전' },
      { key: 'in_progress', label: '학습 진행 중' },
      { key: 'learned', label: '학습 완료' }
    ],
    PHOTO_STATUS: [
      { key: 'photo_pending', label: '사진 제출 대기' },
      { key: 'photo_submitted', label: '사진 제출 완료' },
      { key: 'parent_review', label: '부모 확인 대기' },
      { key: 'approved', label: '부모 승인' },
      { key: 'needs_fix', label: '보완 요청' }
    ],
    STATUS8: ['학습 전', '학습 진행 중', '학습 완료', '사진 제출 대기', '사진 제출 완료', '부모 확인 대기', '부모 승인', '보완 요청']
  };

  var STATUS_LABEL = {};
  CFG.LEARN_STATUS.concat(CFG.PHOTO_STATUS).forEach(function (s) { STATUS_LABEL[s.key] = s.label; });
  CFG.statusLabel = function (key) { return STATUS_LABEL[key] || ''; };

  /* ── 날짜 유틸 ─────────────────────────────────────────────── */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return dateStr(new Date()); }
  function parseDate(s) { var p = String(s || '').split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function addDays(s, n) { var d = parseDate(s); d.setDate(d.getDate() + n); return dateStr(d); }
  function daysBetween(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
  function fmtDate(s) {
    if (!s) return '';
    var d = parseDate(s);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + ['일', '월', '화', '수', '목', '금', '토'][d.getDay()] + ')';
  }
  function fmtDateShort(s) {
    if (!s) return '';
    var d = parseDate(s);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function nowIso() { return new Date().toISOString(); }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }

  /* ── localStorage 안전 래퍼 ─────────────────────────────────── */
  function getJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      var v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function setJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function readRaw(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  /* ── 기기 연결 설정 (localStorage 전용 — 코드·저장소에 토큰 없음) ──
     · API 주소: CFG.API_URL(기본값) 또는 이 기기에서 따로 넣은 주소
     · 토큰: 부모 페이지는 PARENT_TOKEN, 학생 페이지는 그 학생의 STUDENT 토큰
     · URL 해시 1회 주입: #flc_api=<exec주소>&flc_token=<토큰> → 저장 후 주소창에서 해시 제거 */
  var TOKEN_KEY = CFG.STORE_PREFIX + ':token';
  var API_KEY = CFG.STORE_PREFIX + ':api_url';
  function getToken() { return String(readRaw(TOKEN_KEY) || '').trim(); }
  function setToken(t) {
    t = String(t == null ? '' : t).trim();
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY);
      return true;
    } catch (e) { return false; }
  }
  function getApiUrl() {
    return String(readRaw(API_KEY) || '').trim() || String(CFG.API_URL || '').trim();
  }
  function setApiUrl(u) {
    u = String(u == null ? '' : u).trim();
    try {
      if (u && u !== String(CFG.API_URL || '').trim()) localStorage.setItem(API_KEY, u);
      else localStorage.removeItem(API_KEY);
      return true;
    } catch (e) { return false; }
  }
  function maskToken(t) {
    t = String(t || '');
    if (!t) return '';
    return t.length <= 6 ? '••••' : ('••••' + t.slice(-4));
  }
  function applyHashConfig() {
    var changed = false;
    try {
      var h = String(window.location.hash || '').replace(/^#/, '');
      if (!h) return false;
      var p = {};
      h.split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i < 0) return;
        try { p[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) {}
      });
      if (p.flc_api) { setApiUrl(p.flc_api); changed = true; }
      if (p.flc_token) { setToken(p.flc_token); changed = true; }
      if (changed && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (e) {}
    return changed;
  }

  /* ── 환경 설정 (부모 앱에서 변경) ──────────────────────────── */
  var CONFIG_KEY = CFG.STORE_PREFIX + ':config';
  function defaultConfig() {
    return { version: 1, academicYear: new Date().getFullYear(), levels: {}, pin: '0000', updatedAt: '' };
  }
  function loadConfig() {
    var c = getJSON(CONFIG_KEY, null);
    var base = defaultConfig();
    if (!c || typeof c !== 'object') return base;
    base.academicYear = (typeof c.academicYear === 'number') ? c.academicYear : base.academicYear;
    base.levels = (c.levels && typeof c.levels === 'object') ? c.levels : {};
    base.pin = (typeof c.pin === 'string' && /^\d{4}$/.test(c.pin)) ? c.pin : '0000';
    base.updatedAt = c.updatedAt || '';
    return base;
  }
  function saveConfig(c) { c.updatedAt = nowIso(); return setJSON(CONFIG_KEY, c); }
  function levelFor(student, cfg, subject) {
    var own = cfg && cfg.levels && cfg.levels[student.id] && cfg.levels[student.id][subject];
    if (own) return own;
    return (student.defaultLevels && student.defaultLevels[subject]) || '기본';
  }
  /* 학년 매핑: 학생별 2026/2027 학년표는 student_<id>.js 의 gradeByYear 에 있다
     (config.js 에는 학생 이름·데이터를 넣지 않는 원칙). 아래 함수가 학년도 설정에 맞는 학년을 고른다. */
  function gradeOf(student, cfg) {
    var year = (cfg && cfg.academicYear) || new Date().getFullYear();
    var map = student.gradeByYear || {};
    var years = Object.keys(map).map(Number).sort(function (a, b) { return a - b; });
    var cur = map[String(year)];
    if (!cur) cur = map[String(years[years.length - 1])] || '';
    var nextYear = year + 1;
    var next = map[String(nextYear)] || '';
    return { year: year, current: cur, nextYear: nextYear, next: next };
  }
  function gradeText(student, cfg) {
    var g = gradeOf(student, cfg);
    return g.next ? (g.year + ' ' + g.current + ' → ' + g.nextYear + ' ' + g.next) : (g.year + ' ' + g.current);
  }

  /* ── 학생 학습 상태 (localStorage: flc_v1:<id>:state) ───────── */
  function stateKey(id) { return CFG.STORE_PREFIX + ':' + id + ':state'; }
  function freshState(student) {
    return {
      version: 1,
      id: student.id,
      createdAt: nowIso(),
      updatedAt: '',
      englishDays: {},     // { "2": { studied:{word:{at}}, quizDone:true, rounds:[...], learnedAt } }
      chineseLessons: {},  // { "2": { cardsSeen:[], quiz:{done,total,correct,at}, traced:[], learnedAt } }
      mathDays: {},        // { "2": { solved:{m1:{value,correct,at,attempts}}, wrong:{m1:{value,at}}, learnedAt } }
      mathCanvasDays: {},  // { "2": { idx:0, pages:[{h:300, strokes:[{t:'pen'|'eraser', w:2.6, p:[x,y,...]}]}], updatedAt } }  손글씨 그림판 벡터(가볍게 압축 저장)
      readingDays: {},     // { "2": { completedAt, checked:{word:true}, answers:{q1,q2}, sentence } }
      srs: { english: {}, chinese: {} },   // english: {word:{stage,due,learnedOn,firstSeen,correct,wrong}} / chinese: {cardId:{...}}
      photos: [],          // [{id, subject, day, date, dataUrl, submittedAt, status, memo, reviewedAt, synced}]
      attempts: { english: { total: 0, correct: 0 }, chinese: { total: 0, correct: 0 }, math: { total: 0, correct: 0 } },
      reviews: { english: { total: 0, correct: 0 }, chinese: { total: 0, correct: 0 } },  // 장기 기억력(복습) 정답률
      events: [],          // [{at, d, type, subject, day}]  (성장 추이용 실제 기록)
      legacy: {},          // 기존 중국어 톡 기록 가져온 흔적 (읽기 전용 사본)
      migrated: {}
    };
  }
  function normalizeState(st, student) {
    var base = freshState(student);
    if (!st || typeof st !== 'object') return base;
    ['englishDays', 'chineseLessons', 'mathDays', 'mathCanvasDays', 'readingDays', 'legacy', 'migrated'].forEach(function (k) {
      if (!st[k] || typeof st[k] !== 'object') st[k] = base[k];
    });
    if (!st.srs || typeof st.srs !== 'object') st.srs = base.srs;
    if (!st.srs.english || typeof st.srs.english !== 'object') st.srs.english = {};
    if (!st.srs.chinese || typeof st.srs.chinese !== 'object') st.srs.chinese = {};
    if (!Array.isArray(st.photos)) st.photos = [];
    if (!Array.isArray(st.events)) st.events = [];
    ['attempts', 'reviews'].forEach(function (g) {
      if (!st[g] || typeof st[g] !== 'object') st[g] = base[g];
      Object.keys(base[g]).forEach(function (k) {
        if (!st[g][k] || typeof st[g][k] !== 'object') st[g][k] = base[g][k];
        if (typeof st[g][k].total !== 'number') st[g][k].total = 0;
        if (typeof st[g][k].correct !== 'number') st[g][k].correct = 0;
      });
    });
    if (typeof st.version !== 'number') st.version = 1;
    if (!st.id) st.id = student.id;
    return st;
  }
  function loadState(student) {
    var st = getJSON(stateKey(student.id), null);
    st = normalizeState(st, student);
    migrateLegacy(student, st);
    return st;
  }
  function saveState(student, state) {
    state.updatedAt = nowIso();
    var ok = setJSON(stateKey(student.id), state);
    if (!ok) {
      // 저장 공간이 부족하면 가장 오래된 사진 원본부터 정리해 재시도 (사진은 백업 가능)
      var trimmed = [];
      var photos = (state.photos || []).slice();
      while (!ok && photos.length) {
        photos.shift();
        var copy = Object.assign({}, state, { photos: photos });
        ok = setJSON(stateKey(student.id), copy);
        trimmed.push(true);
      }
      if (ok) state.photos = photos;
    }
    return ok;
  }

  /* 기존 「중국어 톡」(chinese_talk_v1:learner:<id>) 기록 가져오기 — 읽기 전용, 원본은 절대 수정/삭제하지 않음 */
  function migrateLegacy(student, state) {
    if (state.migrated && state.migrated.chineseTalkV1) return state;
    var raw = readRaw(CFG.LEGACY_CHINESE_PREFIX + student.id);
    if (!raw) { state.migrated = state.migrated || {}; state.migrated.chineseTalkV1 = { at: nowIso(), found: false }; return state; }
    var legacy = null;
    try { legacy = JSON.parse(raw); } catch (e) { legacy = null; }
    if (!legacy || typeof legacy !== 'object') {
      state.migrated.chineseTalkV1 = { at: nowIso(), found: false };
      return state;
    }
    var legacyDays = Object.keys(legacy.days || {});
    state.legacy = state.legacy || {};
    state.legacy.chineseTalkV1 = {
      migratedAt: nowIso(),
      source: CFG.LEGACY_CHINESE_PREFIX + student.id,
      answered: legacy.answered || 0,
      correct: legacy.correct || 0,
      streak: legacy.streak || 0,
      lastStudy: legacy.lastStudy || '',
      days: legacy.days || {},
      wrongIds: Object.keys(legacy.wrong || {}),
      completedDays: legacyDays.map(Number).filter(function (n) { return !isNaN(n); }).sort(function (a, b) { return a - b; })
    };
    state.migrated.chineseTalkV1 = { at: nowIso(), found: true, completedDays: legacyDays.length };
    saveState(student, state);
    return state;
  }

  /* ── 학습 계획(오늘의 분량) 도우미 ──────────────────────────── */
  function dayNumbers(student) {
    return Object.keys(student.days || {}).map(Number).sort(function (a, b) { return a - b; });
  }
  function todayDay(student) {
    var nums = dayNumbers(student);
    if (!nums.length) return 1;
    var start = student.startDate || '2026-12-29';
    var n = daysBetween(start, todayStr()) + 1;
    if (n < nums[0]) n = nums[0];
    if (n > nums[nums.length - 1]) n = nums[nums.length - 1];
    return n;
  }
  function dayData(student, dayNum) {
    return (student.days && student.days[String(dayNum)]) || null;
  }

  /* ── 과목별 학습 완료 여부 ──────────────────────────────────── */
  function englishDay(state, dayNum) {
    return state.englishDays[String(dayNum)] || { studied: {}, rounds: [], quizDone: false };
  }
  function chineseLesson(state, lessonDay) {
    return state.chineseLessons[String(lessonDay)] || { cardsSeen: [], quiz: { done: false, total: 0, correct: 0 }, traced: [] };
  }
  function mathDay(state, dayNum) {
    return state.mathDays[String(dayNum)] || { solved: {}, wrong: {} };
  }
  function readingDay(state, dayNum) {
    return state.readingDays[String(dayNum)] || { checked: {}, answers: {}, sentence: '' };
  }
  /* 독서 진도는 날짜가 아니라 실제 '읽기 완료(completedAt)' 기록으로만 진행한다.
     · readingProgressDay: 아직 완료하지 않은 첫 분량 (모두 완료면 마지막 분량)
     · readingUnlocked: 그 날 이전 분량이 모두 완료돼야 열림 (누적 진도)
     · readingAllCompleted: 모든 분량 완료 여부 */
  function readingProgressDay(student, state) {
    var nums = dayNumbers(student);
    if (!nums.length) return 1;
    for (var i = 0; i < nums.length; i++) {
      if (!readingDay(state, nums[i]).completedAt) return nums[i];
    }
    return nums[nums.length - 1];
  }
  function readingAllCompleted(student, state) {
    var nums = dayNumbers(student);
    if (!nums.length) return false;
    for (var i = 0; i < nums.length; i++) {
      if (!readingDay(state, nums[i]).completedAt) return false;
    }
    return true;
  }
  function readingUnlocked(student, state, dayNum) {
    var nums = dayNumbers(student);
    var idx = nums.indexOf(Number(dayNum));
    if (idx < 0) return false;
    for (var i = 0; i < idx; i++) {
      if (!readingDay(state, nums[i]).completedAt) return false;
    }
    return true;
  }
  function subjectActivity(student, state, dayNum, subject) {
    var d = dayData(student, dayNum) || {};
    if (subject === 'english') {
      var e = englishDay(state, dayNum);
      return Object.keys(e.studied || {}).length > 0 || (e.rounds && e.rounds.length > 0) || !!e.learnedAt;
    }
    if (subject === 'chinese') {
      var c = chineseLesson(state, d.chineseDay || dayNum);
      return (c.cardsSeen && c.cardsSeen.length > 0) || (c.traced && c.traced.length > 0) || (c.quiz && (c.quiz.done || c.quiz.total > 0)) || !!c.learnedAt;
    }
    if (subject === 'math') {
      var m = mathDay(state, dayNum);
      return Object.keys(m.solved || {}).length > 0 || Object.keys(m.wrong || {}).length > 0 || !!m.learnedAt;
    }
    if (subject === 'reading') {
      var r = readingDay(state, dayNum);
      return !!r.completedAt || Object.keys(r.checked || {}).length > 0 || (r.answers && (r.answers.q1 || r.answers.q2)) || !!r.sentence;
    }
    return false;
  }
  function subjectLearned(student, state, dayNum, subject) {
    var d = dayData(student, dayNum) || {};
    if (subject === 'english') return !!englishDay(state, dayNum).learnedAt;
    if (subject === 'chinese') return !!chineseLesson(state, d.chineseDay || dayNum).learnedAt;
    if (subject === 'math') return !!mathDay(state, dayNum).learnedAt;
    if (subject === 'reading') return !!readingDay(state, dayNum).completedAt;
    return false;
  }
  function learnStatus(student, state, dayNum, subject) {
    if (subjectLearned(student, state, dayNum, subject)) return 'learned';
    if (subjectActivity(student, state, dayNum, subject)) return 'in_progress';
    return 'not_started';
  }
  function latestPhoto(state, dayNum, subject) {
    var list = (state.photos || []).filter(function (p) { return p.subject === subject && Number(p.day) === Number(dayNum); });
    if (!list.length) return null;
    list.sort(function (a, b) { return String(b.submittedAt).localeCompare(String(a.submittedAt)); });
    return list[0];
  }
  function photoStatus(student, state, dayNum, subject) {
    var p = latestPhoto(state, dayNum, subject);
    if (p) return p.status;
    if (subjectLearned(student, state, dayNum, subject)) return 'photo_pending';
    return null;
  }
  /* 오늘 그 과목의 단계 (8단계 중 표시용) */
  function stage8(student, state, dayNum, subject) {
    return {
      learn: learnStatus(student, state, dayNum, subject),
      photo: photoStatus(student, state, dayNum, subject)
    };
  }
  function dayProgress(student, state, dayNum) {
    var out = { learned: 0, approved: 0, photosSubmitted: 0, parentReview: 0, needsFix: 0, total: 4, percent: 0, missing: [] };
    CFG.SUBJECT_ORDER.forEach(function (sub) {
      if (!dayData(student, dayNum)) return;
      var ls = learnStatus(student, state, dayNum, sub);
      var ps = photoStatus(student, state, dayNum, sub);
      if (ls === 'learned') out.learned++;
      if (ps === 'approved') out.approved++;
      if (ps && ps !== 'photo_pending') out.photosSubmitted++;
      if (ps === 'parent_review') out.parentReview++;
      if (ps === 'needs_fix') out.needsFix++;
      if (ls !== 'learned') out.missing.push(CFG.SUBJECTS[sub].label);
    });
    out.percent = Math.round(out.learned / out.total * 100);
    return out;
  }

  /* ── 이벤트 기록 (실제 기록 기반 성장 추이) ─────────────────── */
  function logEvent(state, type, subject, day, extra) {
    var ev = { at: nowIso(), d: todayStr(), type: type, subject: subject || '', day: day || null };
    if (extra) Object.keys(extra).forEach(function (k) { ev[k] = extra[k]; });
    state.events.push(ev);
    if (state.events.length > 600) state.events = state.events.slice(-600);
  }
  function eventsOn(state, dateStrVal, type) {
    return (state.events || []).filter(function (e) { return e.d === dateStrVal && (!type || e.type === type); });
  }

  /* ── SRS (간격 반복) 도우미 ─────────────────────────────────── */
  function dueEnWords(state, today) {
    var t = today || todayStr();
    return Object.keys(state.srs.english).filter(function (w) {
      var e = state.srs.english[w];
      return e && e.stage < CFG.MASTER_STAGE_EN && e.due && e.due <= t;
    });
  }
  function dueZhCards(state, today) {
    var t = today || todayStr();
    return Object.keys(state.srs.chinese).filter(function (id) {
      var e = state.srs.chinese[id];
      return e && e.stage < CFG.MASTER_STAGE_ZH && e.due && e.due <= t;
    });
  }
  function enMastery(state, word) {
    var e = state.srs.english[word];
    if (!e) return 'new';                       // 새 단어
    if (e.stage >= CFG.MASTER_STAGE_EN) return 'mastered';  // 암기 완료
    return 'learning';                          // 학습 중
  }
  function enMasteryLabel(state, word) {
    return { new: '새 단어', learning: '학습 중', mastered: '암기 완료' }[enMastery(state, word)];
  }
  function enTouch(state, word, correct, isReview) {
    var t = todayStr();
    var e = state.srs.english[word];
    if (!e) { e = state.srs.english[word] = { stage: 0, due: t, learnedOn: t, firstSeen: t, correct: 0, wrong: 0 }; }
    if (correct) {
      e.correct = (e.correct || 0) + 1;
      e.stage = Math.min(CFG.MASTER_STAGE_EN, (e.stage || 0) + 1);
      if (e.stage >= CFG.MASTER_STAGE_EN) { e.due = ''; }
      else { e.due = addDays(t, CFG.SRS_EN_DAYS[e.stage]); }
    } else {
      e.wrong = (e.wrong || 0) + 1;
      e.stage = 0;
      e.due = t;   // 오답은 오늘 바로 다시 복습
    }
    e.last = t;
    e.lastCorrect = !!correct;
    if (isReview) {
      state.reviews.english.total++;
      if (correct) state.reviews.english.correct++;
    }
    return e;
  }
  function zhTouch(state, cardId, known, isReview) {
    var t = todayStr();
    var e = state.srs.chinese[cardId];
    if (!e) { e = state.srs.chinese[cardId] = { stage: 0, due: t, learnedOn: t, correct: 0, wrong: 0 }; }
    if (known) {
      e.correct = (e.correct || 0) + 1;
      e.stage = Math.min(CFG.MASTER_STAGE_ZH, (e.stage || 0) + 1);
      if (e.stage >= CFG.MASTER_STAGE_ZH) e.due = '';
      else e.due = addDays(t, CFG.SRS_ZH_DAYS[e.stage]);
    } else {
      e.wrong = (e.wrong || 0) + 1;
      e.stage = 0;
      e.due = t;
    }
    e.last = t;
    if (isReview) {
      state.reviews.chinese.total++;
      if (known) state.reviews.chinese.correct++;
    }
    return e;
  }

  /* ── 백업 / 복원 ────────────────────────────────────────────── */
  function exportStudent(student, state) {
    return {
      app: 'family-learning-center', version: CFG.VERSION, exportedAt: nowIso(),
      studentId: student.id, studentName: student.name, state: state
    };
  }
  function exportAll(config, students, states) {
    var out = { app: 'family-learning-center', version: CFG.VERSION, exportedAt: nowIso(), config: { academicYear: config.academicYear, levels: config.levels }, students: {} };
    students.forEach(function (s) { out.students[s.id] = states[s.id]; });
    return out;
  }
  function downloadJSON(filename, obj) {
    try {
      var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 200);
      return true;
    } catch (e) { return false; }
  }

  /* ── 백엔드 동기화 슬롯 (웹 앱 주소가 있을 때만 실제 전송) ───────
     요청 본문에 이 기기의 토큰이 자동으로 붙습니다(token 필드). */
  var api = {
    configured: function () { return !!getApiUrl(); },
    url: getApiUrl,
    setUrl: setApiUrl,
    hasToken: function () { return !!getToken(); },
    tokenHint: function () { return maskToken(getToken()); },
    setToken: setToken,
    get: function (action, params) {
      var url = getApiUrl();
      if (!url) return Promise.resolve({ ok: false, localOnly: true });
      var q = Object.assign({ action: action }, params || {});
      var t = getToken();
      if (t && !q.token) q.token = t;
      var qs = Object.keys(q).filter(function (k) { return q[k] !== undefined && q[k] !== null && q[k] !== ''; })
        .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(String(q[k])); }).join('&');
      var full = url + (url.indexOf('?') === -1 ? '?' : '&') + qs;
      try {
        return fetch(full, {
          method: 'GET',
          redirect: 'follow',
          credentials: 'omit',
          cache: 'no-store'
        }).then(function (r) { return r.json(); })
          .catch(function (e) { return { ok: false, error: 'network', message: String(e) }; });
      } catch (e) { return Promise.resolve({ ok: false, error: String(e) }); }
    },
    post: function (action, payload) {
      var url = getApiUrl();
      if (!url) return Promise.resolve({ ok: false, localOnly: true });
      var body = Object.assign({ action: action, token: getToken(), sentAt: nowIso() }, payload || {});
      try {
        return fetch(url, {
          method: 'POST',
          redirect: 'follow',
          credentials: 'omit',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(body)
        }).then(function (r) { return r.json(); })
          .catch(function (e) { return { ok: false, error: 'network', message: String(e) }; });
      } catch (e) { return Promise.resolve({ ok: false, error: String(e) }); }
    },
    /* 연결 점검: ① 서버 health (GET) ② 이 기기의 토큰으로 listSubmissions (GET) → 역할(부모/학생)까지 확인 */
    check: function () {
      if (!getApiUrl()) return Promise.resolve({ ok: false, localOnly: true, stage: 'url' });
      return api.get('health', {}).then(function (h) {
        if (!h || !h.ok) return { ok: false, stage: 'health', health: h };
        if (!getToken()) return { ok: true, stage: 'health', health: h, token: 'missing' };
        return api.get('listSubmissions', {}).then(function (l) {
          return { ok: !!(l && l.ok), stage: 'token', health: h, list: l };
        });
      });
    }
  };

  /* ── 작은 도우미 ────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function normalizeAnswer(s) {
    return String(s == null ? '' : s)
      .replace(/[−–—]/g, '-').replace(/[＋]/g, '+').replace(/[×·•]/g, '*').replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/⁵/g, '^5').replace(/⁶/g, '^6')
      .replace(/\s+/g, '').toLowerCase()
      .replace(/([a-z])([2-9])/g, '$1^$2')
      .replace(/[()]/g, '');
  }
  function answerMatches(input, accept) {
    var n = normalizeAnswer(input);
    if (!n) return false;
    return (accept || []).some(function (a) { return normalizeAnswer(a) === n; });
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  window.FLC = {
    CFG: CFG,
    pad: pad, dateStr: dateStr, todayStr: todayStr, parseDate: parseDate, addDays: addDays,
    daysBetween: daysBetween, fmtDate: fmtDate, fmtDateShort: fmtDateShort, nowIso: nowIso, uid: uid,
    getJSON: getJSON, setJSON: setJSON, readRaw: readRaw,
    defaultConfig: defaultConfig, loadConfig: loadConfig, saveConfig: saveConfig,
    levelFor: levelFor, gradeOf: gradeOf, gradeText: gradeText,
    stateKey: stateKey, freshState: freshState, normalizeState: normalizeState,
    loadState: loadState, saveState: saveState, migrateLegacy: migrateLegacy,
    dayNumbers: dayNumbers, todayDay: todayDay, dayData: dayData,
    englishDay: englishDay, chineseLesson: chineseLesson, mathDay: mathDay, readingDay: readingDay,
    readingProgressDay: readingProgressDay, readingAllCompleted: readingAllCompleted, readingUnlocked: readingUnlocked,
    subjectActivity: subjectActivity, subjectLearned: subjectLearned, learnStatus: learnStatus,
    latestPhoto: latestPhoto, photoStatus: photoStatus, stage8: stage8, dayProgress: dayProgress,
    logEvent: logEvent, eventsOn: eventsOn,
    dueEnWords: dueEnWords, dueZhCards: dueZhCards, enMastery: enMastery, enMasteryLabel: enMasteryLabel,
    enTouch: enTouch, zhTouch: zhTouch,
    exportStudent: exportStudent, exportAll: exportAll, downloadJSON: downloadJSON,
    api: api, esc: esc, normalizeAnswer: normalizeAnswer, answerMatches: answerMatches, shuffle: shuffle
  };

  /* URL 해시로 들어온 1회 연결 설정(#flc_api=...&flc_token=...)을 기기에 저장 */
  applyHashConfig();
})();

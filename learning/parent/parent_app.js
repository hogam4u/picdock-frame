/* =====================================================================
   우리 가족 학습센터 v1 · 부모 전용 통합 관리자
   - PIN 잠금(클라이언트 프로토타입 — 서버 인증 아님을 화면에 정직 표기)
   - 탭 1 전체 현황 / 탭 2 아이별 상세 / 탭 3 성장·설정
   - 아이 간 점수 비교 없음 · 참여도/수행도/장기 기억력 분리 표시(합산 금지)
   ===================================================================== */
(function () {
  'use strict';

  var F = window.FLC;
  var CFG = F.CFG;
  var Z = window.FLC_CHINESE;
  var STUDENTS = (window.FLC_STUDENTS || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  var root = document.getElementById('app');
  var UNLOCK_KEY = CFG.STORE_PREFIX + ':parent:session';

  if (!F || !STUDENTS.length) {
    root.innerHTML = '<div class="card">학생 데이터를 불러오지 못했어요. 새로고침해 주세요.</div>';
    return;
  }

  var cfg = F.loadConfig();
  var states = {};
  STUDENTS.forEach(function (s) { states[s.id] = F.loadState(s); });

  var ui = {
    unlocked: false,
    pin: '',
    pinError: '',
    tab: 'overview',
    detailKid: STUDENTS[0].id,
    growthKid: STUDENTS[0].id,
    period: 'day',
    photoId: null,
    memoDraft: '',
    pinNew: '',
    pinNew2: '',
    setupMsg: '',        // 서버 연결 설정 결과 메시지
    setupMsgKind: ''     // 'ok' | 'info' | 'no'
  };
  try { ui.unlocked = sessionStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) { ui.unlocked = false; }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._tm);
    toast._tm = setTimeout(function () { t.classList.remove('on'); }, 2300);
  }
  function esc(s) { return F.esc(s); }
  function studentById(id) { return STUDENTS.filter(function (s) { return s.id === id; })[0]; }
  function chip(key) { return key ? '<span class="chip ' + key + '"><span class="d"></span>' + esc(CFG.statusLabel(key)) + '</span>' : ''; }
  function todayDayOf(s) { return F.todayDay(s); }
  function saveStateOf(s) { F.saveState(s, states[s.id]); }

  /* ── PIN 화면 ─────────────────────────────────────────── */
  function renderPin() {
    var dots = '';
    for (var i = 0; i < 4; i++) dots += '<span class="pin-dot' + (i < ui.pin.length ? ' on' : '') + '"></span>';
    root.innerHTML = '<div class="pin-screen"><div class="pin-card">' +
      '<div class="hero" style="justify-content:center;text-align:left">' +
      '<svg class="mascot" viewBox="0 0 100 100" aria-hidden="true"><circle cx="24" cy="26" r="12" fill="#6E5540" opacity=".85"/><circle cx="76" cy="26" r="12" fill="#6E5540" opacity=".85"/><circle cx="24" cy="27" r="6" fill="#F5EBDD"/><circle cx="76" cy="27" r="6" fill="#F5EBDD"/><ellipse cx="50" cy="55" rx="35" ry="33" fill="#F5EBDD" stroke="#6E5540" stroke-width="4"/><circle cx="38" cy="50" r="4.6" fill="#4A3B31"/><circle cx="62" cy="50" r="4.6" fill="#4A3B31"/><ellipse cx="29" cy="60" rx="5.5" ry="3.6" fill="#FFB7A8" opacity=".75"/><ellipse cx="71" cy="60" rx="5.5" ry="3.6" fill="#FFB7A8" opacity=".75"/><path d="M42 63 Q50 71 58 63" stroke="#4A3B31" stroke-width="3.6" fill="none" stroke-linecap="round"/></svg>' +
      '<div class="who"><div class="kicker">부모 전용</div><h1 style="font-size:22px">우리 가족 학습센터</h1><div class="grade">통합 관리자 · PIN을 눌러 주세요</div></div></div>' +
      '<div class="card"><div class="pin-dots">' + dots + '</div>' +
      '<div id="pinMsg">' + (ui.pinError ? '<p class="fb no" style="margin:0 0 8px">' + esc(ui.pinError) + '</p>' : '<p class="sub">초기 PIN은 0000이에요. 설정에서 바꿀 수 있어요.</p>') + '</div>' +
      '<div class="pin-pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button class="pin-key" data-pin="' + n + '">' + n + '</button>'; }).join('') +
      '<button class="pin-key wide" data-pin="del">지우기</button>' +
      '<button class="pin-key" data-pin="0">0</button>' +
      '<button class="pin-key ok" data-pin="ok">확인</button>' +
      '</div></div>' +
      '<p class="note">⚠ 이 PIN은 클라이언트 프로토타입 잠금이에요. 서버 인증이 아니므로 기기를 아는 사람은 우회할 수 있어요. 백엔드 연결 후 서버 인증으로 바꿔요.</p>' +
      '<div class="footer"><a class="pill-link" href="../index.html">← 안내 허브로</a></div>' +
      '</div></div>';
  }
  function pinUpdate() {
    var dots = root.querySelectorAll('.pin-dot');
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i < ui.pin.length);
    var box = document.getElementById('pinMsg');
    if (box) box.innerHTML = ui.pinError ? '<p class="fb no" style="margin:0 0 8px">' + esc(ui.pinError) + '</p>' : '<p class="sub">초기 PIN은 0000이에요. 설정에서 바꿀 수 있어요.</p>';
  }
  function pinPress(k) {
    if (k === 'del') { ui.pin = ui.pin.slice(0, -1); ui.pinError = ''; pinUpdate(); return; }
    if (k === 'ok') { checkPin(); return; }
    if (ui.pin.length >= 4) return;
    ui.pin += k;
    ui.pinError = '';
    if (ui.pin.length === 4) { checkPin(); return; }
    pinUpdate();
  }
  function checkPin() {
    if (ui.pin.length !== 4) { ui.pinError = '4자리를 모두 눌러 주세요.'; pinUpdate(); return; }
    if (ui.pin === cfg.pin) {
      ui.unlocked = true; ui.pin = ''; ui.pinError = '';
      try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch (e) {}
      render();
    } else {
      ui.pin = ''; ui.pinError = 'PIN이 맞지 않아요. 다시 눌러 주세요.';
      pinUpdate();
    }
  }

  /* ── 공통 지표 ─────────────────────────────────────────── */
  function todayQuizStats(state) {
    var t = F.todayStr();
    var tot = 0, cor = 0;
    (state.events || []).forEach(function (e) {
      if (e.d === t && (e.type === 'quiz' || e.type === 'review') && typeof e.total === 'number') { tot += e.total; cor += (e.correct || 0); }
    });
    if (!tot) return null;
    return { total: tot, correct: cor, pct: Math.round(cor / tot * 100) };
  }
  function cumulativeQuizPct(state) {
    var tot = 0, cor = 0;
    ['english', 'chinese', 'math'].forEach(function (k) { tot += state.attempts[k].total; cor += state.attempts[k].correct; });
    return tot ? Math.round(cor / tot * 100) : null;
  }
  function memoryStat(state) {
    var tot = state.reviews.english.total + state.reviews.chinese.total;
    var cor = state.reviews.english.correct + state.reviews.chinese.correct;
    return tot ? { total: tot, correct: cor, pct: Math.round(cor / tot * 100) } : null;
  }
  function participation(state, dayNum) {
    var n = 0;
    CFG.SUBJECT_ORDER.forEach(function (sub) { if (F.subjectActivity(studentById(state.id), state, dayNum, sub)) n++; });
    return n;
  }
  function photosToday(state, dayNum) {
    var arr = (state.photos || []).filter(function (p) { return Number(p.day) === Number(dayNum); });
    return {
      submitted: arr.filter(function (p) { return p.status !== 'photo_pending'; }).length,
      review: arr.filter(function (p) { return p.status === 'parent_review'; }).length,
      approved: arr.filter(function (p) { return p.status === 'approved'; }).length,
      needsFix: arr.filter(function (p) { return p.status === 'needs_fix'; }).length
    };
  }

  /* ── 탭 1 · 전체 현황 ──────────────────────────────────── */
  function renderOverview() {
    var dayNum = todayDayOf(STUDENTS[0]);
    var h = '<div class="today-strip"><div><div class="today-date">' + esc(F.fmtDate(F.todayStr())) + '</div><div>오늘의 분량: Day ' + dayNum + ' · 아이별 학습 현황</div></div></div>';
    h += '<div class="note-box" style="margin-bottom:10px">아이들끼리 점수를 비교하지 않아요. 참여도 · 수행도 · 장기 기억력은 합산하지 않고 따로 보여 드려요.</div>';

    var totalReview = 0, totalNeedsFix = 0;
    STUDENTS.forEach(function (s) {
      var st = states[s.id];
      var prog = F.dayProgress(s, st, dayNum);
      var pt = photosToday(st, dayNum);
      totalReview += pt.review; totalNeedsFix += pt.needsFix;
      var quiz = todayQuizStats(st);
      var mem = memoryStat(st);
      var cum = cumulativeQuizPct(st);
      var kStyle = '--k-color:' + s.color + ';--k-soft:' + s.soft + ';--k-deep:' + s.deep;
      h += '<div class="kid-card" style="' + kStyle + '">' +
        '<div class="kc-head"><div class="kc-avatar">' + esc(s.name.slice(0, 1)) + '</div>' +
        '<div><div class="kc-name">' + esc(s.name) + '</div><div class="kc-grade">' + esc(F.gradeText(s, cfg)) + '</div></div>' +
        '<div class="kc-pct"><b>' + prog.learned + '/4</b><span>오늘 학습 완료</span></div></div>' +
        '<div class="progress"><b style="width:' + prog.percent + '%;background:' + s.color + '"></b></div>' +
        '<div class="row" style="margin-top:8px;gap:5px">' + chip(prog.learned === 4 ? 'learned' : prog.learned > 0 ? 'in_progress' : 'not_started') +
        '<span class="chip">사진 제출 ' + pt.submitted + '</span><span class="chip parent_review">확인 대기 ' + pt.review + '</span>' +
        (pt.needsFix ? '<span class="chip needs_fix">보완 요청 ' + pt.needsFix + '</span>' : '') + '</div>';

      CFG.SUBJECT_ORDER.forEach(function (sub) {
        var info = CFG.SUBJECTS[sub];
        // 독서는 날짜가 아니라 실제 '읽기 완료' 기록을 기준으로 한 진도 분량으로 보여 준다.
        var sday = (sub === 'reading') ? F.readingProgressDay(s, st) : dayNum;
        var ls = F.learnStatus(s, st, sday, sub);
        var ps = F.photoStatus(s, st, sday, sub);
        h += '<div class="subj-line"><span class="sn" style="color:' + info.color + '">' + esc(info.label) + '</span>' + chip(ls) + chip(ps) + '</div>';
      });

      h += '<div class="metric-grid">' +
        '<div class="metric"><b>' + participation(st, dayNum) + '/4</b><span>참여도(시작 과목)</span></div>' +
        '<div class="metric"><b>' + prog.learned + '·' + prog.approved + '</b><span>수행도(완료·승인)</span></div>' +
        '<div class="metric"><b>' + (mem ? mem.pct + '%' : '—') + '</b><span>장기 기억력(복습)</span></div>' +
        '</div>' +
        '<p class="note">미완료 과목: ' + (prog.missing.length ? esc(prog.missing.join(', ')) : '없음 🎉') + '<br>' +
        '정답률: 오늘 ' + (quiz ? quiz.pct + '% (' + quiz.correct + '/' + quiz.total + ')' : '—') + ' · 누적 ' + (cum != null ? cum + '%' : '—') +
        (mem ? ' · 복습 응답 ' + mem.total + '개' : ' · 복습 기록 아직 없음') + '</p>' +
        '</div>';
    });

    if (totalReview || totalNeedsFix) {
      h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:#D9942B"></span>부모님이 할 일</h2>' +
        '<p class="sub">부모 확인 대기 <b>' + totalReview + '</b>건' + (totalNeedsFix ? ' · 보완 요청 중 <b>' + totalNeedsFix + '</b>건' : '') + ' — 아이별 상세 탭에서 사진을 크게 보고 승인/보완 요청을 눌러 주세요.</p>' +
        '<div class="row" style="margin-top:8px"><button class="btn small primary" data-act="goto-detail">아이별 상세로 가기</button></div></div>';
    }
    return h;
  }

  /* ── 탭 2 · 아이별 상세 ────────────────────────────────── */
  function subjectDetail(s, st, dayNum) {
    var d = F.dayData(s, dayNum);
    if (!d) return '';
    var h = '';
    // 영어
    var ed = F.englishDay(st, dayNum);
    var studied = d.english.words.filter(function (w) { return !!ed.studied[w.word]; }).length;
    var enDue = F.dueEnWords(st).length;
    var enMastered = Object.keys(st.srs.english).filter(function (w) { return st.srs.english[w].stage >= CFG.MASTER_STAGE_EN; }).length;
    var enLearning = Object.keys(st.srs.english).length - enMastered;
    var enWrong = ed.wrong ? Object.keys(ed.wrong).length : 0;
    var lastRound = ed.rounds && ed.rounds.length ? ed.rounds[ed.rounds.length - 1] : null;
    h += '<div class="card tight"><h2 class="card-title" style="color:' + CFG.SUBJECTS.english.color + '"><span class="dot" style="background:' + CFG.SUBJECTS.english.color + '"></span>영어</h2>' +
      '<div class="metric-grid">' +
      '<div class="metric"><b>' + studied + '/' + d.english.words.length + '</b><span>오늘 외운 단어</span></div>' +
      '<div class="metric"><b>' + (lastRound ? Math.round(lastRound.correct / lastRound.total * 100) + '%' : '—') + '</b><span>오늘 퀴즈 정답률</span></div>' +
      '<div class="metric"><b>' + enDue + '</b><span>오늘 복습 예정</span></div>' +
      '</div><p class="note">암기 완료 ' + enMastered + '개 · 학습 중 ' + enLearning + '개 · 오늘 오답 단어 ' + enWrong + '개</p></div>';

    // 중국어
    var lessonDay = d.chineseDay || dayNum;
    var cz = F.chineseLesson(st, lessonDay);
    var zday = Z.days.filter(function (x) { return x.day === lessonDay; })[0] || { cards: [], title: '' };
    var zSeen = zday.cards.filter(function (cid) { return cz.cardsSeen.indexOf(cid) >= 0; }).length;
    var zDue = F.dueZhCards(st).length;
    h += '<div class="card tight"><h2 class="card-title" style="color:' + CFG.SUBJECTS.chinese.color + '"><span class="dot" style="background:' + CFG.SUBJECTS.chinese.color + '"></span>중국어 · Day ' + lessonDay + ' ' + esc(zday.title) + '</h2>' +
      '<div class="metric-grid">' +
      '<div class="metric"><b>' + zSeen + '/' + zday.cards.length + '</b><span>확인한 카드</span></div>' +
      '<div class="metric"><b>' + (cz.quiz && cz.quiz.done ? cz.quiz.correct + '/' + cz.quiz.total : '—') + '</b><span>퀴즈 점수</span></div>' +
      '<div class="metric"><b>' + zDue + '</b><span>오늘 복습 예정</span></div>' +
      '</div><p class="note">따라 쓴 글자 ' + (cz.traced.length ? esc(cz.traced.join(' ')) : '없음') + (st.legacy && st.legacy.chineseTalkV1 ? ' · 기존 「중국어 톡」 기록 ' + (st.legacy.chineseTalkV1.completedDays || []).length + '일 가져옴' : '') + '</p></div>';

    // 수학
    var md = F.mathDay(st, dayNum);
    var solvedN = d.math.problems.filter(function (p) { var x = md.solved[p.key]; return x && x.correct; }).length;
    var wrongN = Object.keys(md.wrong || {}).length;
    h += '<div class="card tight"><h2 class="card-title" style="color:' + CFG.SUBJECTS.math.color + '"><span class="dot" style="background:' + CFG.SUBJECTS.math.color + '"></span>수학 · ' + esc(d.math.unit) + '</h2>' +
      '<div class="metric-grid">' +
      '<div class="metric"><b>' + solvedN + '/3</b><span>오늘 맞힌 문제</span></div>' +
      '<div class="metric"><b>' + wrongN + '</b><span>오답 노트</span></div>' +
      '<div class="metric"><b>' + (st.attempts.math.total ? Math.round(st.attempts.math.correct / st.attempts.math.total * 100) + '%' : '—') + '</b><span>수학 누적 정답률</span></div>' +
      '</div>';
    d.math.problems.forEach(function (p, i) {
      var sv = md.solved[p.key];
      h += '<p class="note" style="margin-top:4px">' + (i + 1) + '. [' + esc(p.type) + '] ' + (sv ? (sv.correct ? '✓ 정답 ' : '✗ 오답 ') + '(' + esc(sv.value) + ')' : '아직 안 풂') + '</p>';
    });
    h += '</div>';

    // 독서 (날짜가 아니라 실제 '읽기 완료' 기록 기반 누적 진도)
    var rdDay = F.readingProgressDay(s, st);
    var rdD = F.dayData(s, rdDay) || d;
    var rd = F.readingDay(st, rdDay);
    var rdNums = F.dayNumbers(s);
    var rdPs = F.photoStatus(s, st, rdDay, 'reading');
    var rdState = rd.completedAt
      ? '✓ 읽기 완료 (' + esc(F.fmtDate(String(rd.completedAt).slice(0, 10))) + ')'
      : (F.subjectActivity(s, st, rdDay, 'reading') ? '📖 읽는 중' : '⏳ 아직 읽기 전');
    h += '<div class="card tight"><h2 class="card-title" style="color:' + CFG.SUBJECTS.reading.color + '"><span class="dot" style="background:' + CFG.SUBJECTS.reading.color + '"></span>독서 · ' + esc(rdD.label) + ' 『' + esc(rdD.reading.book) + '』 ' + esc(rdD.reading.pages) + '</h2>' +
      '<p class="note">독서 진도: <b>' + esc(rdD.label) + '</b> (전체 ' + rdNums.length + '분량) · 독서 수준: <b>' + esc(F.levelFor(s, cfg, 'reading')) + '</b> · ' + rdState + (rdPs ? ' · ' + chip(rdPs) : '') + '</p>';
    if (rd.answers && (rd.answers.q1 || rd.answers.q2)) {
      h += '<p class="note"><b>Q1.</b> ' + esc(rd.answers.q1 || '—') + '<br><b>Q2.</b> ' + esc(rd.answers.q2 || '—') + '</p>';
    }
    if (rd.sentence) h += '<p class="note"><b>한 문장:</b> ' + esc(rd.sentence) + '</p>';
    h += '</div>';
    return h;
  }
  function renderDetail() {
    var s = studentById(ui.detailKid);
    var st = states[s.id];
    var dayNum = todayDayOf(s);
    var kStyle = '--k-color:' + s.color + ';--k-soft:' + s.soft + ';--k-deep:' + s.deep;
    var h = '<div class="kid-filter">' + STUDENTS.map(function (x) {
      return '<button class="' + (x.id === ui.detailKid ? 'on' : '') + '" data-act="detail-kid" data-id="' + x.id + '" style="--k-color:' + x.color + '">' + esc(x.name) + '</button>';
    }).join('') + '</div>';

    var prog = F.dayProgress(s, st, dayNum);
    h += '<div class="kid-card" style="' + kStyle + '">' +
      '<div class="kc-head"><div class="kc-avatar">' + esc(s.name.slice(0, 1)) + '</div>' +
      '<div><div class="kc-name">' + esc(s.name) + '</div><div class="kc-grade">' + esc(F.gradeText(s, cfg)) + ' · Day ' + dayNum + '</div></div>' +
      '<div class="kc-pct"><b>' + prog.percent + '%</b><span>오늘 학습 완료율</span></div></div>' +
      '<div class="row" style="gap:5px">' + CFG.SUBJECT_ORDER.map(function (sub) {
        return '<span class="lv-badge" style="--dot:' + CFG.SUBJECTS[sub].color + '"><i></i>' + CFG.SUBJECTS[sub].label + ' ' + esc(F.levelFor(s, cfg, sub)) + '</span>';
      }).join('') + '</div></div>';

    h += subjectDetail(s, st, dayNum);

    // 제출 사진
    var photos = (st.photos || []).slice().sort(function (a, b) { return String(b.submittedAt).localeCompare(String(a.submittedAt)); });
    h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:' + s.color + '"></span>제출 사진 (' + photos.length + ')</h2>';
    if (!photos.length) {
      h += '<div class="empty"><span class="e-icon">📷</span>아직 제출된 사진이 없어요.</div>';
    } else {
      h += '<div class="p-photo-grid">' + photos.map(function (p) {
        return '<button class="p-photo" data-act="photo-open" data-pid="' + p.id + '"><img src="' + p.dataUrl + '" alt="제출 사진">' +
          '<span class="p-badge" style="color:' + (CFG.SUBJECTS[p.subject] ? CFG.SUBJECTS[p.subject].color : '#666') + '">' + esc((CFG.SUBJECTS[p.subject] || {}).label || p.subject) + ' · ' + esc(CFG.statusLabel(p.status)) + '</span></button>';
      }).join('') + '</div>';
    }
    h += '</div>';
    return h;
  }

  function renderPhotoModal() {
    if (!ui.photoId) return '';
    var found = null, kid = null;
    STUDENTS.forEach(function (s) {
      (states[s.id].photos || []).forEach(function (p) { if (p.id === ui.photoId) { found = p; kid = s; } });
    });
    if (!found) { ui.photoId = null; return ''; }
    var info = CFG.SUBJECTS[found.subject] || { label: found.subject };
    var h = '<div class="modal-backdrop" data-act="photo-close" data-backdrop="1"><div class="modal-sheet">' +
      '<div class="row between"><h3>' + esc(kid.name) + ' · ' + esc(info.label) + ' · Day ' + found.day + '</h3><button class="btn tiny ghost" data-act="photo-close">닫기</button></div>' +
      '<img class="preview-img" style="max-height:46vh" src="' + found.dataUrl + '" alt="제출 사진 크게 보기">' +
      '<div class="row" style="margin-top:8px;gap:5px">' + chip(found.status) + '<span class="note">' + esc(F.fmtDate(found.date)) + ' 제출</span></div>' +
      (found.memo ? '<div class="note-box" style="margin-top:8px">메모: ' + esc(found.memo) + '</div>' : '') +
      '<div style="margin-top:10px"><label class="sub" style="font-weight:800">보완 요청 메모 (보완 요청 시 꼭 적어 주세요)</label>' +
      '<textarea class="input" id="parentMemo" placeholder="예: 3번 풀이 과정이 빠져 있어요. 다시 풀어서 올려 주세요.">' + esc(ui.memoDraft || '') + '</textarea></div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn good grow" data-act="photo-approve" data-pid="' + found.id + '">승인</button>' +
      '<button class="btn bad grow" data-act="photo-needsfix" data-pid="' + found.id + '">보완 요청</button>' +
      '</div>' +
      '<p class="note" style="margin-top:8px">' + (F.api.configured() && F.api.hasToken() ? '승인/보완 요청이 서버로 전송돼 아이 화면에 표시돼요.' : F.api.configured() ? '서버 주소는 설정됐지만 부모 토큰이 없어 아직 전송되지 않아요. 성장·설정 → 서버 연결에서 토큰을 넣어 주세요.' : '지금은 이 기기 저장 모드예요. 같은 기기에서 아이 페이지를 열면 승인/보완 요청이 바로 보여요. 다른 기기로 보내려면 백엔드를 연결해 주세요.') + '</p>' +
      '</div></div>';
    return h;
  }
  function decidePhoto(pid, decision) {
    var rec = null, kid = null;
    STUDENTS.forEach(function (s) {
      (states[s.id].photos || []).forEach(function (p) { if (p.id === pid) { rec = p; kid = s; } });
    });
    if (!rec) return;
    if (decision === 'needs_fix' && !(ui.memoDraft || '').trim()) {
      toast('보완 요청 메모를 먼저 적어 주세요.');
      return;
    }
    rec.status = decision;
    rec.memo = (ui.memoDraft || '').trim();
    rec.reviewedAt = F.nowIso();
    F.logEvent(states[kid.id], decision === 'approved' ? 'approved' : 'needs_fix', rec.subject, rec.day);
    saveStateOf(kid);
    if (F.api.configured()) {
      F.api.post('parentDecision', { studentId: kid.id, photoId: rec.id, subject: rec.subject, day: rec.day, status: decision, memo: rec.memo }).catch(function () {});
    }
    ui.photoId = null; ui.memoDraft = '';
    render();
    toast(decision === 'approved' ? kid.name + ' ' + (CFG.SUBJECTS[rec.subject] || {}).label + ' 사진을 승인했어요.' : '보완 요청을 보냈어요.');
  }

  /* ── 탭 3 · 성장·설정 ──────────────────────────────────── */
  function bucketEvents(state, period) {
    var today = F.todayStr();
    var out = [];
    function inRange(range, d) { return d >= range[0] && d <= range[1]; }
    function count(type, r) {
      return (state.events || []).filter(function (e) { return (!type || e.type === type) && e.d >= r[0] && e.d <= r[1]; }).length;
    }
    if (period === 'day') {
      for (var i = 6; i >= 0; i--) {
        var d = F.addDays(today, -i); var r = [d, d];
        out.push({ label: F.fmtDateShort(d), learned: count('learned', r), photos: count('photo', r) });
      }
    } else if (period === 'week') {
      for (var w = 3; w >= 0; w--) {
        var r2 = [F.addDays(today, -(w * 7 + 6)), F.addDays(today, -w * 7)];
        out.push({ label: w === 0 ? '이번 주' : (w + '주 전'), learned: count('learned', r2), photos: count('photo', r2) });
      }
    } else {
      var d0 = F.parseDate(today);
      for (var m = 2; m >= 0; m--) {
        var first = new Date(d0.getFullYear(), d0.getMonth() - m, 1);
        var last = new Date(d0.getFullYear(), d0.getMonth() - m + 1, 0);
        var r3 = [F.dateStr(first), F.dateStr(last)];
        out.push({ label: (first.getMonth() + 1) + '월', learned: count('learned', r3), photos: count('photo', r3) });
      }
    }
    return out;
  }
  function renderGrowth() {
    var s = studentById(ui.growthKid);
    var st = states[s.id];
    var kStyle = '--k-color:' + s.color + ';--k-soft:' + s.soft + ';--k-deep:' + s.deep;
    var h = '<div class="kid-filter">' + STUDENTS.map(function (x) {
      return '<button class="' + (x.id === ui.growthKid ? 'on' : '') + '" data-act="growth-kid" data-id="' + x.id + '" style="--k-color:' + x.color + '">' + esc(x.name) + '</button>';
    }).join('') + '</div>';

    var buckets = bucketEvents(st, ui.period);
    var maxV = Math.max.apply(null, buckets.map(function (b) { return b.learned; }).concat([1]));
    var total = buckets.reduce(function (a, b) { return a + b.learned; }, 0);
    var totalPhotos = buckets.reduce(function (a, b) { return a + b.photos; }, 0);
    h += '<div class="card" style="' + kStyle + '"><h2 class="card-title"><span class="dot" style="background:' + s.color + '"></span>' + esc(s.name) + ' 성장 추이</h2>' +
      '<div class="row" style="gap:6px;margin-bottom:8px">' +
      [['day', '일 (최근 7일)'], ['week', '주 (최근 4주)'], ['month', '월 (최근 3개월)']].map(function (p) {
        return '<button class="btn tiny' + (ui.period === p[0] ? ' primary' : ' ghost') + '" data-act="period" data-period="' + p[0] + '">' + p[1] + '</button>';
      }).join('') + '</div>';
    if (total === 0 && totalPhotos === 0) {
      h += '<div class="empty"><span class="e-icon">🌱</span>아직 기록이 없어요.<br>아이가 학습을 마치면 여기에 실제 기록만 쌓여요.</div>';
    } else {
      h += '<div class="bars">' + buckets.map(function (b) {
        var pct = Math.round(b.learned / maxV * 100);
        return '<div class="bar-col"><span class="bar-val">' + b.learned + '</span><div class="bar" style="height:' + Math.max(4, pct) + '%;background:' + s.color + '"></div><span class="bar-label">' + esc(b.label) + '</span></div>';
      }).join('') + '</div>' +
        '<p class="note" style="margin-top:8px">막대 = 학습 완료 과목 수 · 기간 합계 ' + total + '과목 · 사진 제출 ' + totalPhotos + '건<br>실제 기록 이벤트만 집계하며, 다른 아이와 비교하지 않아요.</p>';
    }
    h += '</div>';

    // 학년 변경
    var years = [];
    STUDENTS.forEach(function (x) { Object.keys(x.gradeByYear || {}).forEach(function (y) { if (years.indexOf(Number(y)) < 0) years.push(Number(y)); }); });
    years.sort();
    h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:#6E5540"></span>학년 변경</h2>' +
      '<p class="sub">매년 새해에 학년을 올려요. 학년만 바꾸고 <b>기존 학습 기록은 절대 삭제하지 않아요.</b></p>' +
      '<div class="setting-row"><span class="sr-label">지금 학년도</span><select class="input" id="academicYearSel">' +
      years.map(function (y) { return '<option value="' + y + '"' + (y === cfg.academicYear ? ' selected' : '') + '>' + y + '학년도</option>'; }).join('') + '</select></div>';
    STUDENTS.forEach(function (x) {
      h += '<div class="setting-row"><span class="sr-label">' + esc(x.name) + '</span><span class="lv-badge"><i style="background:' + x.color + '"></i>' + esc(F.gradeText(x, cfg)) + '</span></div>';
    });
    h += '</div>';

    // 과목별 수준 변경
    h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:#6E5540"></span>과목별 수준 변경</h2>' +
      '<p class="sub">영어·중국어·수학·독서를 아이마다 따로 정해요 (기초/기본/응용/심화).</p>';
    STUDENTS.forEach(function (x) {
      h += '<div class="setting-row"><span class="sr-label" style="color:' + x.deep + '">' + esc(x.name) + '</span></div>';
      CFG.SUBJECT_ORDER.forEach(function (sub) {
        var cur = F.levelFor(x, cfg, sub);
        h += '<div class="setting-row"><span class="sr-label" style="font-weight:700;padding-left:8px"><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + CFG.SUBJECTS[sub].color + ';margin-right:5px"></i>' + CFG.SUBJECTS[sub].label + '</span>' +
          '<select class="input" data-level-kid="' + x.id + '" data-level-sub="' + sub + '">' +
          CFG.LEVELS.map(function (lv) { return '<option' + (lv === cur ? ' selected' : '') + '>' + lv + '</option>'; }).join('') + '</select></div>';
      });
    });
    h += '</div>';

    // 서버 연결 (부모 토큰 — 기기 localStorage에만 저장)
    h += renderServerCard();

    // 백업/복원
    h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:#6E5540"></span>백업 · 복원</h2>' +
      '<p class="sub">세 아이의 학습 기록·사진과 설정을 JSON 파일 하나로 내보내요.</p>' +
      '<div class="row" style="margin-top:8px"><button class="btn primary" data-act="export-all">전체 백업 (JSON 내보내기)</button>' +
      '<label class="btn ghost" for="restoreFile" style="cursor:pointer">복원 (JSON 불러오기)<input id="restoreFile" type="file" accept="application/json,.json" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>' +
      '<p class="note" style="margin-top:8px">복원은 같은 파일 형식(app: family-learning-center)만 읽으며, 확인을 누르면 현재 기록을 덮어써요.</p></div>';

    // PIN 변경
    h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:#6E5540"></span>PIN 변경</h2>' +
      '<p class="sub">지금 PIN: ' + (cfg.pin === '0000' ? '초기값 0000 (바꾸는 걸 권해요)' : '설정됨') + ' · 숫자 4자리</p>' +
      '<div class="row" style="margin-top:8px"><input class="input grow" id="pinNew" type="password" inputmode="numeric" maxlength="4" placeholder="새 PIN 4자리">' +
      '<input class="input grow" id="pinNew2" type="password" inputmode="numeric" maxlength="4" placeholder="새 PIN 한 번 더"></div>' +
      '<div class="row" style="margin-top:8px"><button class="btn" data-act="pin-change">PIN 바꾸기</button></div></div>';

    // 카카오톡 발송 문구
    h += '<div class="card"><h2 class="card-title"><span class="dot" style="background:#F2B544"></span>카카오톡 매일 발송 문구</h2>' +
      '<p class="sub">아이마다 자기 전용 주소가 따로 있어요. 1:1 대화방에 한 명씩 보내 주세요.</p>';
    STUDENTS.forEach(function (x) {
      var url = 'https://hogam4u.github.io/picdock-frame/learning/' + x.id + '/';
      var msg = '📚 ' + x.name + '아, 오늘의 학습센터야! 오늘 분량 확인하고 사진까지 올려 줘 😊 ' + url;
      h += '<div class="word-card" style="margin-top:8px">' +
        '<div class="row between"><b style="color:' + x.deep + '">' + esc(x.name) + ' 전용</b><span class="chip">독립 URL</span></div>' +
        '<div class="w-ex" style="margin-top:6px"><span id="kmsg-' + x.id + '">' + esc(msg) + '</span></div>' +
        '<div class="w-actions">' +
        '<button class="btn small primary" data-act="copy-msg" data-id="' + x.id + '">문구 복사</button>' +
        '<button class="btn small" data-act="copy-url" data-id="' + x.id + '">URL 복사</button>' +
        '</div></div>';
    });
    h += '</div>';
    return h;
  }

  /* ── 서버 연결 설정 카드 (주소 + 부모 토큰 → 이 기기 localStorage에만 저장) ── */
  function renderServerCard() {
    var url = F.api.url();
    var hasTok = F.api.hasToken();
    var msgCls = ui.setupMsgKind === 'ok' ? 'fb ok' : (ui.setupMsgKind === 'info' ? 'note-box' : 'fb no');
    return '<div class="card"><h2 class="card-title"><span class="dot" style="background:#3F9E80"></span>서버 연결 (부모 토큰)</h2>' +
      '<p class="sub">Google Apps Script 웹 앱 주소(/exec)와 <b>부모 토큰</b>을 이 기기에 한 번만 넣으면 승인/보완 요청이 서버로 전송돼요. 토큰은 이 기기의 저장공간(localStorage)에만 남고 GitHub·코드에는 절대 올리지 않아요.</p>' +
      '<div class="status-row" style="margin-top:10px">' +
      (url ? '<span class="chip approved"><span class="d"></span>주소 설정됨</span>' : '<span class="chip">주소 없음</span>') +
      (hasTok ? '<span class="chip approved"><span class="d"></span>부모 토큰 저장됨 ' + esc(F.api.tokenHint()) + '</span>' : '<span class="chip">토큰 없음</span>') +
      '</div>' +
      '<div style="margin-top:10px"><label class="sub" style="font-weight:800">웹 앱 주소 (/exec)</label>' +
      '<input class="input" id="flcParentApiUrl" type="url" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(url) + '"></div>' +
      '<div style="margin-top:8px"><label class="sub" style="font-weight:800">부모 토큰 (PARENT_TOKEN)</label>' +
      '<input class="input" id="flcParentToken" type="password" autocomplete="off" placeholder="' + (hasTok ? '저장됨 ' + esc(F.api.tokenHint()) + ' · 바꿀 때만 새로 입력' : 'Apps Script flcSetupTokens 실행 로그의 PARENT_TOKEN') + '"></div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn primary small" data-act="server-save">저장</button>' +
      '<button class="btn small" data-act="server-check">연결 확인</button>' +
      '<button class="btn ghost small" data-act="server-clear">지우기</button></div>' +
      (ui.setupMsg ? '<div class="' + msgCls + '" style="margin-top:10px">' + esc(ui.setupMsg) + '</div>' : '') +
      '<p class="note" style="margin-top:10px">주소를 지우면 이 기기 저장 모드(localStorage)로 돌아가요. 기존 학습 기록·사진은 그대로 남아 있어요.</p>' +
      '</div>';
  }
  function readServerInputs() {
    var a = document.getElementById('flcParentApiUrl');
    var b = document.getElementById('flcParentToken');
    return { url: a ? a.value.trim() : '', tok: b ? b.value.trim() : '' };
  }
  function saveServerSetup(silent) {
    var v = readServerInputs();
    if (v.url && !/^https:\/\//i.test(v.url)) {
      ui.setupMsg = '웹 앱 주소는 https:// 로 시작하는 /exec 주소예요.';
      ui.setupMsgKind = 'no';
      render();
      return;
    }
    F.api.setUrl(v.url);
    if (v.tok) F.api.setToken(v.tok);
    if (!silent) {
      if (F.api.configured() && F.api.hasToken()) { ui.setupMsg = '이 기기에 저장했어요. 「연결 확인」을 눌러 확인해 보세요.'; ui.setupMsgKind = 'ok'; }
      else if (F.api.configured()) { ui.setupMsg = '주소를 저장했어요. 부모 토큰도 넣어 주세요.'; ui.setupMsgKind = 'info'; }
      else { ui.setupMsg = '주소가 비어 있어 이 기기 저장 모드로 동작해요.'; ui.setupMsgKind = 'info'; }
    }
    render();
  }
  function checkServer() {
    var v = readServerInputs();
    if (v.url || v.tok) {
      if (v.url && !/^https:\/\//i.test(v.url)) { ui.setupMsg = '웹 앱 주소는 https:// 로 시작하는 /exec 주소예요.'; ui.setupMsgKind = 'no'; render(); return; }
      F.api.setUrl(v.url);
      if (v.tok) F.api.setToken(v.tok);
    }
    if (!F.api.configured()) { ui.setupMsg = '웹 앱 주소가 없어 확인할 수 없어요. 먼저 주소를 넣어 주세요.'; ui.setupMsgKind = 'no'; render(); return; }
    ui.setupMsg = '연결을 확인하고 있어요…'; ui.setupMsgKind = 'info';
    render();
    F.api.check().then(function (r) {
      if (r && r.ok && r.list && r.list.role === 'parent') {
        ui.setupMsg = '연결 확인 완료! 부모 토큰으로 서버에 접속했어요. 서버 제출 목록 ' + (r.list.count || 0) + '건.';
        ui.setupMsgKind = 'ok';
      } else if (r && r.ok && r.list && r.list.role === 'student') {
        ui.setupMsg = '학생 토큰이에요. 부모 관리자에는 부모 토큰(PARENT_TOKEN)을 넣어 주세요.';
        ui.setupMsgKind = 'no';
      } else if (r && r.ok && r.token === 'missing') {
        ui.setupMsg = '서버 연결은 됐어요. 이제 부모 토큰을 넣어 주세요.';
        ui.setupMsgKind = 'info';
      } else if (r && r.stage === 'token' && r.list && r.list.error === 'network') {
        ui.setupMsg = '토큰 문제가 아니라 브라우저 통신 오류예요. 잠시 후 다시 누르거나 크롬에서 열어 보세요. (' + (r.list.message || '') + ')';
        ui.setupMsgKind = 'no';
      } else if (r && r.stage === 'token') {
        ui.setupMsg = '서버는 응답했지만 토큰이 올바르지 않아요. ' + ((r.list && r.list.message) || '');
        ui.setupMsgKind = 'no';
      } else {
        ui.setupMsg = '서버 응답이 정상이 아니에요. 주소(/exec)를 다시 확인해 주세요.';
        ui.setupMsgKind = 'no';
      }
      render();
    });
  }
  function clearServer() {
    F.api.setUrl(''); F.api.setToken('');
    ui.setupMsg = F.api.configured() ? '이 기기 설정을 지웠어요. 기본 주소(config.js)로 동작해요.' : '이 기기의 서버 주소와 부모 토큰을 지웠어요. 이제 이 기기 저장 모드로 동작해요.';
    ui.setupMsgKind = 'info';
    render();
  }

  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        toast('복사했어요!');
      } catch (e) { toast('복사하지 못했어요. 길게 눌러 복사해 주세요.'); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('복사했어요!'); }, fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }

  /* ── 렌더 ───────────────────────────────────────────────── */
  function renderMain() {
    var h = '<div class="topbar">' +
      '<svg class="mini-mascot" viewBox="0 0 100 100" aria-hidden="true"><circle cx="24" cy="26" r="12" fill="#6E5540" opacity=".85"/><circle cx="76" cy="26" r="12" fill="#6E5540" opacity=".85"/><circle cx="24" cy="27" r="6" fill="#F5EBDD"/><circle cx="76" cy="27" r="6" fill="#F5EBDD"/><ellipse cx="50" cy="55" rx="35" ry="33" fill="#F5EBDD" stroke="#6E5540" stroke-width="4"/><circle cx="38" cy="50" r="4.6" fill="#4A3B31"/><circle cx="62" cy="50" r="4.6" fill="#4A3B31"/><path d="M42 63 Q50 71 58 63" stroke="#4A3B31" stroke-width="3.6" fill="none" stroke-linecap="round"/></svg>' +
      '<div class="brand">우리 가족 학습센터 · 부모<small>통합 관리자</small></div><div class="spacer"></div>' +
      '<button class="pill-link" data-act="lock" style="border:0;cursor:pointer">잠금</button></div>';
    h += '<div class="p-tabs">' +
      '<button class="p-tab' + (ui.tab === 'overview' ? ' on' : '') + '" data-act="ptab" data-tab="overview">전체 현황</button>' +
      '<button class="p-tab' + (ui.tab === 'detail' ? ' on' : '') + '" data-act="ptab" data-tab="detail">아이별 상세</button>' +
      '<button class="p-tab' + (ui.tab === 'growth' ? ' on' : '') + '" data-act="ptab" data-tab="growth">성장·설정</button></div>';
    h += '<div class="panel">';
    if (ui.tab === 'overview') h += renderOverview();
    else if (ui.tab === 'detail') h += renderDetail();
    else h += renderGrowth();
    h += '</div>';
    h += renderPhotoModal();
    h += '<div class="footer">부모 관리자 v1 · ' + (F.api.configured() ? (F.api.hasToken() ? '서버 동기화 연결됨' : '서버 주소 설정됨 · 부모 토큰을 넣으면 전송돼요') : '이 기기(localStorage) 저장 모드 · 실시간 교차 기기 동기화는 백엔드 연결 후') + '<br>' +
      '<a class="pill-link" href="../index.html" style="margin-top:8px">← 안내 허브</a></div>';
    root.innerHTML = h;
  }
  function render() {
    if (!ui.unlocked) { renderPin(); return; }
    renderMain();
  }

  /* ── 이벤트 ─────────────────────────────────────────────── */
  root.addEventListener('click', function (ev) {
    var pinBtn = ev.target.closest('[data-pin]');
    if (pinBtn) { pinPress(pinBtn.getAttribute('data-pin')); return; }
    var t = ev.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    var id = t.getAttribute('data-id');
    switch (act) {
      case 'lock':
        ui.unlocked = false; ui.pin = '';
        try { sessionStorage.removeItem(UNLOCK_KEY); } catch (e) {}
        render(); break;
      case 'ptab': ui.tab = t.getAttribute('data-tab'); render(); break;
      case 'goto-detail': ui.tab = 'detail'; render(); break;
      case 'detail-kid': ui.detailKid = id; render(); break;
      case 'growth-kid': ui.growthKid = id; render(); break;
      case 'period': ui.period = t.getAttribute('data-period'); render(); break;
      case 'photo-open': ui.photoId = t.getAttribute('data-pid'); ui.memoDraft = ''; render(); break;
      case 'photo-close': if (t.getAttribute('data-backdrop') === '1' && t !== ev.target) break; ui.photoId = null; ui.memoDraft = ''; render(); break;
      case 'photo-approve': decidePhoto(t.getAttribute('data-pid'), 'approved'); break;
      case 'photo-needsfix': decidePhoto(t.getAttribute('data-pid'), 'needs_fix'); break;
      case 'export-all': {
        var ok = F.downloadJSON('learning_parent_backup_' + F.todayStr() + '.json', F.exportAll(cfg, STUDENTS, states));
        toast(ok ? '세 아이 기록과 설정을 백업했어요.' : '백업 파일을 만들지 못했어요.');
        break;
      }
      case 'pin-change': {
        var a = document.getElementById('pinNew').value.trim();
        var b = document.getElementById('pinNew2').value.trim();
        if (!/^\d{4}$/.test(a)) { toast('새 PIN은 숫자 4자리로 정해 주세요.'); break; }
        if (a !== b) { toast('두 번 입력한 PIN이 달라요.'); break; }
        cfg.pin = a; F.saveConfig(cfg); render();
        toast('PIN을 바꿨어요. (클라이언트 프로토타입 잠금)');
        break;
      }
      case 'copy-msg': {
        var s1 = studentById(id);
        copyText('📚 ' + s1.name + '아, 오늘의 학습센터야! 오늘 분량 확인하고 사진까지 올려 줘 😊 https://hogam4u.github.io/picdock-frame/learning/' + s1.id + '/');
        break;
      }
      case 'copy-url': copyText('https://hogam4u.github.io/picdock-frame/learning/' + id + '/'); break;
      case 'server-save': saveServerSetup(false); break;
      case 'server-check': checkServer(); break;
      case 'server-clear': clearServer(); break;
    }
  });
  root.addEventListener('input', function (ev) {
    if (ev.target.id === 'parentMemo') ui.memoDraft = ev.target.value;
  });
  root.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.id === 'academicYearSel') {
      cfg.academicYear = Number(el.value);
      F.saveConfig(cfg); render();
      toast(cfg.academicYear + '학년도로 바꿨어요. 기존 기록은 그대로 있어요.');
      return;
    }
    var lk = el.getAttribute && el.getAttribute('data-level-kid');
    if (lk) {
      var sub = el.getAttribute('data-level-sub');
      if (!cfg.levels[lk]) cfg.levels[lk] = {};
      cfg.levels[lk][sub] = el.value;
      F.saveConfig(cfg); render();
      toast('수준을 바꿨어요.');
      return;
    }
    if (el.id === 'restoreFile') {
      var file = el.files && el.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var obj = JSON.parse(reader.result);
          if (!obj || obj.app !== 'family-learning-center' || !obj.students) { toast('이 학습센터 백업 파일이 아니에요.'); return; }
          if (!window.confirm('백업 파일로 지금 기록을 덮어쓸까요? (되돌리기 어려워요)')) return;
          STUDENTS.forEach(function (s) {
            if (obj.students[s.id]) {
              var restored = F.normalizeState(obj.students[s.id], s);
              states[s.id] = restored;
              F.saveState(s, restored);
            }
          });
          if (obj.config) {
            if (typeof obj.config.academicYear === 'number') cfg.academicYear = obj.config.academicYear;
            if (obj.config.levels && typeof obj.config.levels === 'object') cfg.levels = obj.config.levels;
            F.saveConfig(cfg);
          }
          render();
          toast('백업을 복원했어요.');
        } catch (e) { toast('파일을 읽지 못했어요. JSON 백업 파일인지 확인해 주세요.'); }
      };
      reader.readAsText(file);
    }
  });

  render();
})();

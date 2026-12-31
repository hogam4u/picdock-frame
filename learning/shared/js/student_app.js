/* =====================================================================
   우리 가족 학습센터 v1 · 학생 앱 공통 엔진
   - window.FLC_STUDENT (현재 페이지가 로드한 자기 학생 1명 데이터)만 사용합니다.
   - 형제 전환 탭 없음 · 다른 학생 데이터는 이 페이지에 로드되지 않습니다.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.FLC_STUDENT;
  var Z = window.FLC_CHINESE;
  var F = window.FLC;
  var CFG = F.CFG;
  var root = document.getElementById('app');

  if (!S || !F || !Z) {
    root.innerHTML = '<div class="card">학습 데이터를 불러오지 못했어요. 새로고침해 주세요.</div>';
    return;
  }

  /* ── 페이지 테마(학생 고유 컬러) ─────────────────────────── */
  document.documentElement.style.setProperty('--kid', S.color);
  document.documentElement.style.setProperty('--kid-soft', S.soft);
  document.documentElement.style.setProperty('--kid-deep', S.deep);

  var cfg = F.loadConfig();
  var state = F.loadState(S);
  var ui = {
    day: F.todayDay(S),
    readingDay: F.readingProgressDay(S, state),
    tab: 'english',
    zhLesson: null,
    revealed: {},      // word -> true (뜻 펼침)
    examples: {},      // word -> true (예문 펼침)
    hintOpen: {},      // math key -> true
    solOpen: {},       // math key -> true
    mathDraft: {},     // math key -> 입력중 문자열
    mathProc: {},      // math key -> 서술형 풀이 과정
    mathFb: {},        // math key -> {ok, at}
    mathCaret: {},     // 입력칸 id -> {start, end} (기호 버튼 삽입 위치)
    hw: { open: false, tool: 'pen' },   // 수학 손글씨 그림판: 열림/도구
    hwMsg: '',         // 그림판 제출 안내 문구
    hwPreview: null,   // {dataUrl, at} 제출한 손글씨 이미지 미리보기
    similar: null,     // {key, idx?} 유사 문제 모달
    enQuiz: null,      // {mode, items:[{word, type}], idx, locked, selected, typed, correct, done}
    zhQuiz: null,      // {qs, idx, locked, selected, correct, done}
    zhTraceIdx: 0,
    zhCardShown: {},   // cardId -> true (훈음 펼침)
    photoSubject: 'english',
    pendingPhoto: null, // {subject, dataUrl}
    readingDraftSaved: 0,
    setupMsg: '',        // 연결 설정 결과 메시지
    setupMsgKind: ''     // 'ok' | 'info' | 'no'
  };

  /* ── 공통 도우미 ─────────────────────────────────────────── */
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._tm);
    toast._tm = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function esc(s) { return F.esc(s); }
  function save() {
    var ok = F.saveState(S, state);
    if (!ok) toast('저장 공간이 부족해요. 사진을 줄이거나 백업 후 정리해 주세요.');
    return ok;
  }
  function dayObj() { return F.dayData(S, ui.day); }
  function planDayList() { return F.dayNumbers(S); }
  function zhLessonDay() {
    if (ui.zhLesson != null) return ui.zhLesson;
    var d = dayObj();
    return (d && d.chineseDay) || ui.day;
  }
  function subjColor(k) { return CFG.SUBJECTS[k].color; }
  function speak(text, lang) {
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { toast('이 브라우저에서는 소리 듣기를 지원하지 않아요.'); return; }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang || 'en-US';
      u.rate = lang && lang.indexOf('zh') === 0 ? 0.85 : 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('소리를 재생할 수 없어요.'); }
  }
  function playAudio(path) {
    try {
      var a = new Audio(path);
      a.play().catch(function () { toast('음성 파일을 재생할 수 없어요.'); });
    } catch (e) { toast('음성 파일을 재생할 수 없어요.'); }
  }
  function chip(key) {
    if (!key) return '';
    return '<span class="chip ' + key + '"><span class="d"></span>' + esc(CFG.statusLabel(key)) + '</span>';
  }
  function statusRow(subject, dayNum) {
    var dn = (dayNum == null) ? ui.day : dayNum;
    var ls = F.learnStatus(S, state, dn, subject);
    var ps = F.photoStatus(S, state, dn, subject);
    return '<div class="status-row">' + chip(ls) + (ps ? chip(ps) : '') + '</div>';
  }
  function allWords() {
    var out = [];
    planDayList().forEach(function (dn) {
      var d = F.dayData(S, dn);
      if (d && d.english && d.english.words) out = out.concat(d.english.words);
    });
    // 같은 단어 중복 제거
    var seen = {}, res = [];
    out.forEach(function (w) { if (!seen[w.word]) { seen[w.word] = 1; res.push(w); } });
    return res;
  }

  /* ── 아이콘 · 마스코트 (인라인 SVG) ──────────────────────── */
  function mascotSVG(cls) {
    return '<svg class="' + cls + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="24" cy="26" r="12" fill="var(--kid)" opacity=".85"/>' +
      '<circle cx="76" cy="26" r="12" fill="var(--kid)" opacity=".85"/>' +
      '<circle cx="24" cy="27" r="6" fill="var(--kid-soft)"/>' +
      '<circle cx="76" cy="27" r="6" fill="var(--kid-soft)"/>' +
      '<ellipse cx="50" cy="55" rx="35" ry="33" fill="var(--kid-soft)" stroke="var(--kid)" stroke-width="4"/>' +
      '<circle cx="38" cy="50" r="4.6" fill="#4A3B31"/><circle cx="62" cy="50" r="4.6" fill="#4A3B31"/>' +
      '<circle cx="39.4" cy="48.6" r="1.5" fill="#fff"/><circle cx="63.4" cy="48.6" r="1.5" fill="#fff"/>' +
      '<ellipse cx="29" cy="60" rx="5.5" ry="3.6" fill="#FFB7A8" opacity=".75"/>' +
      '<ellipse cx="71" cy="60" rx="5.5" ry="3.6" fill="#FFB7A8" opacity=".75"/>' +
      '<path d="M42 63 Q50 71 58 63" stroke="#4A3B31" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 80 Q44 88 36 85" stroke="var(--kid)" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="50" cy="81" r="4" fill="var(--kid)"/>' +
      '</svg>';
  }
  function subjectIcon(key) {
    var col = subjColor(key);
    var inner = {
      english: '<text x="16" y="22" text-anchor="middle" font-size="15" font-weight="900" fill="' + col + '" font-family="Georgia,serif">Aa</text>',
      chinese: '<text x="16" y="23" text-anchor="middle" font-size="17" font-weight="900" fill="' + col + '" font-family="serif">汉</text>',
      math: '<text x="16" y="23" text-anchor="middle" font-size="18" font-weight="900" fill="' + col + '" font-family="Georgia,serif">∑</text>',
      reading: '<path d="M6 10 Q11 7 16 10 Q21 7 26 10 L26 24 Q21 21 16 24 Q11 21 6 24 Z" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 10 L16 24" stroke="' + col + '" stroke-width="2.2"/>'
    }[key];
    return '<svg class="st-icon" viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="10" fill="' + CFG.SUBJECTS[key].soft + '"/>' + inner + '</svg>';
  }
  function lockSVG() {
    return '<svg class="lock-svg" viewBox="0 0 100 100" aria-hidden="true">' +
      '<rect x="18" y="40" width="64" height="48" rx="16" fill="var(--kid-soft)" stroke="var(--kid)" stroke-width="4"/>' +
      '<path d="M32 40 L32 30 Q32 12 50 12 Q68 12 68 30 L68 40" fill="none" stroke="var(--kid)" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="50" cy="60" r="7" fill="var(--kid)"/><rect x="47" y="62" width="6" height="14" rx="3" fill="var(--kid)"/>' +
      '<path d="M30 80 Q36 76 42 80" stroke="var(--kid)" stroke-width="3" fill="none" opacity=".5"/>' +
      '<path d="M58 80 Q64 76 70 80" stroke="var(--kid)" stroke-width="3" fill="none" opacity=".5"/>' +
      '</svg>';
  }

  /* ── 영어 ───────────────────────────────────────────────── */
  function ensureEnglishDay() {
    var k = String(ui.day);
    if (!state.englishDays[k]) state.englishDays[k] = { studied: {}, rounds: [], quizDone: false };
    if (!state.englishDays[k].studied) state.englishDays[k].studied = {};
    if (!state.englishDays[k].rounds) state.englishDays[k].rounds = [];
    return state.englishDays[k];
  }
  function ensureChineseLesson(lessonDay) {
    var k = String(lessonDay);
    if (!state.chineseLessons[k]) state.chineseLessons[k] = { cardsSeen: [], quiz: { done: false, total: 0, correct: 0 }, traced: [] };
    var c = state.chineseLessons[k];
    if (!c.cardsSeen) c.cardsSeen = [];
    if (!c.traced) c.traced = [];
    if (!c.quiz) c.quiz = { done: false, total: 0, correct: 0 };
    return c;
  }
  function ensureMathDay() {
    var k = String(ui.day);
    if (!state.mathDays[k]) state.mathDays[k] = { solved: {}, wrong: {} };
    if (!state.mathDays[k].solved) state.mathDays[k].solved = {};
    if (!state.mathDays[k].wrong) state.mathDays[k].wrong = {};
    return state.mathDays[k];
  }
  function ensureReadingDay(dn) {
    var k = String(dn);
    if (!state.readingDays[k]) state.readingDays[k] = { checked: {}, answers: {}, sentence: '' };
    var r = state.readingDays[k];
    if (!r.checked) r.checked = {};
    if (!r.answers) r.answers = {};
    return r;
  }
  function checkEnglishLearned() {
    var d = dayObj();
    var ed = ensureEnglishDay();
    var words = d.english.words.map(function (w) { return w.word; });
    var allStudied = words.every(function (w) { return !!ed.studied[w]; });
    if (allStudied && ed.rounds.length > 0 && !ed.learnedAt) {
      ed.learnedAt = F.nowIso();
      F.logEvent(state, 'learned', 'english', ui.day);
      save();
      return true;
    }
    return false;
  }
  function studyWord(word) {
    var ed = ensureEnglishDay();
    var t = F.todayStr();
    if (!state.srs.english[word]) {
      state.srs.english[word] = { stage: 0, due: t, learnedOn: t, firstSeen: t, correct: 0, wrong: 0 };
    }
    if (!ed.studied[word]) ed.studied[word] = { at: F.nowIso() };
    save();
    render();
    toast('「' + word + '」 외웠어요! 오늘 복습 예정으로 담았어요.');
  }
  function makeEnQuiz(mode) {
    var d = dayObj();
    var words = d.english.words;
    var pool = allWords();
    var items = words.map(function (w) {
      if (mode === 'write') return { word: w.word, type: 'write' };
      var others = pool.filter(function (x) { return x.word !== w.word && x.ko !== w.ko; });
      var distract = F.shuffle(others).slice(0, 3).map(function (x) { return x.ko; });
      var opts = F.shuffle([w.ko].concat(distract));
      return { word: w.word, type: 'mc', opts: opts, ans: opts.indexOf(w.ko) };
    });
    ui.enQuiz = { mode: mode, items: items, idx: 0, locked: false, selected: -1, typed: '', correct: 0, done: false, isReview: false };
    render();
  }
  function makeEnReviewQuiz() {
    var due = F.dueEnWords(state);
    if (!due.length) { toast('지금 복습할 단어가 없어요.'); return; }
    var pool = allWords();
    var items = due.slice(0, 12).map(function (word) {
      var w = pool.filter(function (x) { return x.word === word; })[0];
      if (!w) return null;
      if (Math.random() < 0.5) {
        var others = pool.filter(function (x) { return x.word !== word && x.ko !== w.ko; });
        var distract = F.shuffle(others).slice(0, 3).map(function (x) { return x.ko; });
        var opts = F.shuffle([w.ko].concat(distract));
        return { word: word, type: 'mc', opts: opts, ans: opts.indexOf(w.ko) };
      }
      return { word: word, type: 'write', ko: w.ko, pos: w.pos };
    }).filter(Boolean);
    var k = 0, kr = 0;
    ui.enQuiz = { mode: 'review', items: items, idx: 0, locked: false, selected: -1, typed: '', correct: 0, done: false, isReview: true };
    render();
  }
  function answerEnQuiz(choice) {
    var qz = ui.enQuiz;
    if (!qz || qz.locked || qz.done) return;
    var it = qz.items[qz.idx];
    var ok;
    if (it.type === 'mc') {
      ok = choice === it.ans;
      qz.selected = choice;
    } else {
      qz.typed = choice;
      var w = allWords().filter(function (x) { return x.word === it.word; })[0];
      ok = String(choice || '').trim().toLowerCase().replace(/\s+/g, ' ') === it.word.toLowerCase();
      if (!ok && w) {
        // 오타 1글자까지는 봐주지 않음: 정확히 쓰기 테스트
      }
    }
    qz.locked = true;
    qz.lastOk = ok;
    if (ok) qz.correct++;
    state.attempts.english.total++;
    if (ok) state.attempts.english.correct++;
    F.enTouch(state, it.word, ok, !!qz.isReview);
    if (!qz.isReview) {
      var ed = ensureEnglishDay();
      if (!ed.wrong) ed.wrong = {};
      if (ok) delete ed.wrong[it.word]; else ed.wrong[it.word] = { at: F.nowIso() };
    }
    save();
    render();
  }
  function nextEnQuiz() {
    var qz = ui.enQuiz;
    if (!qz || !qz.locked) return;
    if (qz.idx < qz.items.length - 1) {
      qz.idx++; qz.locked = false; qz.selected = -1; qz.typed = ''; qz.lastOk = null;
      render();
    } else {
      qz.done = true;
      var ed = ensureEnglishDay();
      if (!qz.isReview) {
        ed.rounds.push({ mode: qz.mode, at: F.nowIso(), total: qz.items.length, correct: qz.correct });
        ed.quizDone = true;
        F.logEvent(state, 'quiz', 'english', ui.day, { total: qz.items.length, correct: qz.correct });
        var newly = checkEnglishLearned();
        save();
        render();
        if (newly) toast('영어 학습 완료! 🎉');
      } else {
        F.logEvent(state, 'review', 'english', ui.day, { total: qz.items.length, correct: qz.correct });
        save(); render();
      }
    }
  }

  function renderEnglish() {
    var d = dayObj();
    var words = d.english.words;
    var ed = ensureEnglishDay();
    var studiedN = words.filter(function (w) { return !!ed.studied[w.word]; }).length;
    var due = F.dueEnWords(state);
    var dueSet = {}; due.forEach(function (w) { dueSet[w] = 1; });
    var html = '';

    html += '<div class="card">' +
      '<h2 class="card-title"><span class="dot" style="background:' + subjColor('english') + '"></span>영어 · ' + esc(d.english.title) + '</h2>' +
      statusRow('english') +
      '<div class="progress-label"><span>외운 단어</span><span>' + studiedN + ' / ' + words.length + '</span></div>' +
      '<div class="progress"><b style="width:' + Math.round(studiedN / words.length * 100) + '%"></b></div>' +
      '<p class="sub" style="margin-top:8px">뜻을 확인하고 <b>발음 듣기</b> → <b>외웠어요</b> → 퀴즈로 확인해요. 오답은 1일·4일·8일·15일 뒤 다시 만나요.</p>' +
      '</div>';

    if (due.length) {
      html += '<div class="card" style="border-color:#CDEBDD;background:#F8FDFA">' +
        '<h2 class="card-title"><span class="dot" style="background:#3F9E80"></span>오늘 복습할 단어 ' + due.length + '개</h2>' +
        '<div class="row" style="gap:5px">' + due.slice(0, 12).map(function (w) {
          var e = state.srs.english[w];
          return '<span class="chip learned">' + esc(w) + ' · ' + (e.stage === 0 ? '당일' : CFG.SRS_EN_DAYS[e.stage] + '일') + ' 복습</span>';
        }).join('') + (due.length > 12 ? '<span class="chip">+' + (due.length - 12) + '</span>' : '') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn primary small" data-act="en-review-start">복습 퀴즈 풀기</button></div>' +
        '</div>';
    }

    // 퀴즈 진행 화면
    if (ui.enQuiz && !ui.enQuiz.done) {
      html += renderEnQuizBox();
    } else if (ui.enQuiz && ui.enQuiz.done) {
      html += '<div class="card" style="border-color:#CDEBDD;background:#F6FCF9">' +
        '<h2 class="card-title">' + (ui.enQuiz.isReview ? '복습 결과' : '퀴즈 결과') + '</h2>' +
        '<p class="math-q">' + ui.enQuiz.items.length + '문제 중 <b>' + ui.enQuiz.correct + '문제</b> 정답! ' + (ui.enQuiz.correct === ui.enQuiz.items.length ? '완벽해요! 🌟' : '틀린 단어는 오늘 다시 복습할 수 있어요.') + '</p>' +
        '<div class="row" style="margin-top:10px"><button class="btn primary" data-act="en-quiz-close">확인</button></div>' +
        '</div>';
    }

    html += '<div class="section-label">오늘의 새 단어</div>';
    words.forEach(function (w, i) {
      var m = F.enMastery(state, w.word);
      var st = ed.studied[w.word];
      var opened = !!ui.revealed[w.word];
      html += '<div class="word-card' + (m === 'mastered' ? ' mastered' : '') + '">' +
        '<div class="w-head"><span class="w-word">' + esc(w.word) + '</span>' +
        '<span class="w-ipa">' + esc(w.ipa) + '</span>' +
        '<span class="chip" style="margin-left:auto">' + esc(F.enMasteryLabel(state, w.word)) + '</span></div>' +
        '<div class="row" style="margin-top:4px;gap:5px"><span class="w-pos">' + esc(w.pos) + '</span>' +
        (dueSet[w.word] ? '<span class="chip learned">오늘 복습</span>' : '') +
        (st ? '<span class="chip photo_submitted">외웠어요 ✓</span>' : '') + '</div>' +
        (opened ? '<div class="w-ko">' + esc(w.ko) + '</div>' : '') +
        ((ui.examples[w.word] || opened) ? '<div class="w-ex"><b>' + esc(w.example) + '</b>' + esc(w.exampleKo) + '</div>' : '') +
        '<div class="w-actions">' +
        '<button class="btn small ghost" data-act="en-speak" data-word="' + esc(w.word) + '">🔊 발음 듣기</button>' +
        '<button class="btn small ghost" data-act="en-reveal" data-word="' + esc(w.word) + '">' + (opened ? '뜻 숨기기' : '뜻 보기') + '</button>' +
        '<button class="btn small ghost" data-act="en-example" data-word="' + esc(w.word) + '">예문 ' + (ui.examples[w.word] ? '숨기기' : '보기') + '</button>' +
        (st ? '' : '<button class="btn small primary" data-act="en-study" data-word="' + esc(w.word) + '">외웠어요 ✓</button>') +
        '</div></div>';
    });

    html += '<div class="card">' +
      '<div class="row"><button class="btn primary grow" data-act="en-quiz-mc">영→한 4지선다 퀴즈</button>' +
      '<button class="btn grow" data-act="en-quiz-write">한→영 직접 쓰기</button></div>' +
      '<p class="note" style="margin-top:8px">' + (ed.learnedAt ? '✓ 오늘 영어 학습 완료!' : '모든 단어를 외우고 퀴즈를 마치면 오늘 영어 학습 완료!') + '</p>' +
      '</div>';
    return html;
  }
  function renderEnQuizBox() {
    var qz = ui.enQuiz;
    var it = qz.items[qz.idx];
    var w = allWords().filter(function (x) { return x.word === it.word; })[0] || { word: it.word, ko: it.ko || '', pos: it.pos || '' };
    var h = '<div class="card" style="border-color:var(--blue-soft);background:#F7F9FF">' +
      '<div class="row between"><b>' + (qz.isReview ? '복습 퀴즈' : (qz.mode === 'write' ? '한→영 쓰기 테스트' : '영→한 뜻 고르기')) + '</b><span class="chip">' + (qz.idx + 1) + ' / ' + qz.items.length + '</span></div>' +
      '<div class="quiz-box">';
    if (it.type === 'mc') {
      h += '<div class="quiz-q">' + esc(w.word) + ' <small style="color:var(--muted);font-weight:600">' + esc(w.ipa) + '</small> 의 뜻은?</div>';
      it.opts.forEach(function (o, i) {
        var cls = 'opt';
        if (qz.locked) { if (i === it.ans) cls += ' correct'; else if (i === qz.selected && !qz.lastOk) cls += ' wrong'; }
        h += '<button class="' + cls + '" data-act="en-opt" data-i="' + i + '"' + (qz.locked ? ' disabled' : '') + '>' + esc(o) + '</button>';
      });
    } else {
      h += '<div class="quiz-q">‘' + esc(w.ko) + '’ <small style="color:var(--muted);font-weight:600">(' + esc(w.pos) + ')</small><br>영어 단어를 직접 써 보세요.</div>' +
        '<input class="input" id="enWriteInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어 단어 입력"' + (qz.locked ? ' disabled' : '') + ' value="' + esc(qz.typed || '') + '">' +
        (qz.locked ? '' : '<div class="row" style="margin-top:8px"><button class="btn primary block" data-act="en-write-submit">확인</button></div>');
    }
    if (qz.locked) {
      h += '<div class="fb ' + (qz.lastOk ? 'ok' : 'no') + '">' + (qz.lastOk ? '⭕ 정답이에요!' : '❌ 아쉬워요! 정답은 「' + esc(w.word) + '」 (' + esc(w.ko) + ')') + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="btn primary block" data-act="en-next">' + (qz.idx < qz.items.length - 1 ? '다음 문제 →' : '결과 보기') + '</button></div>';
    }
    h += '</div></div>';
    return h;
  }

  /* ── 중국어 ─────────────────────────────────────────────── */
  function zhDayNum() { return zhLessonDay(); }
  function zhDay() { return Z.days.filter(function (x) { return x.day === zhDayNum(); })[0] || Z.days[0]; }
  function zhCard(id) { return Z.cards[id]; }
  function startZhQuiz() {
    var day = zhDay();
    var qs = Z.quiz.filter(function (q) { return q.day === day.day; }).map(function (q) {
      var idx = F.shuffle([0, 1, 2, 3]);
      return { id: q.id, text: q.text, opts: idx.map(function (k) { return q.options[k]; }), ans: idx.indexOf(q.ans), explain: q.explain, audio: q.audio, sayText: q.sayText };
    });
    ui.zhQuiz = { qs: qs, idx: 0, locked: false, selected: -1, correct: 0, done: false };
    ui.zhTraceIdx = 0;
    render();
  }
  function answerZhQuiz(i) {
    var qz = ui.zhQuiz;
    if (!qz || qz.locked || qz.done) return;
    var q = qz.qs[qz.idx];
    var ok = i === q.ans;
    qz.locked = true; qz.selected = i; qz.lastOk = ok;
    if (ok) qz.correct++;
    state.attempts.chinese.total++;
    if (ok) state.attempts.chinese.correct++;
    // 오늘 복습 예정인 카드(이 레슨의 카드)는 SRS 복습으로 기록
    var lesson = ensureChineseLesson(zhDayNum());
    if (!lesson.wrong) lesson.wrong = {};
    // 연결 카드 찾기: 보기·sayText·audio 로 매칭
    var day = zhDay();
    var linked = day.cards.filter(function (cid) {
      var c = zhCard(cid);
      return c && (q.audio && c.audio === q.audio);
    })[0];
    if (linked) {
      var e = state.srs.chinese[linked];
      if (e && e.due && e.due <= F.todayStr()) {
        F.zhTouch(state, linked, ok, true);
      }
      if (ok) delete lesson.wrong[linked]; else lesson.wrong[linked] = { at: F.nowIso() };
    }
    save();
    render();
  }
  function nextZhQuiz() {
    var qz = ui.zhQuiz;
    if (!qz || !qz.locked) return;
    if (qz.idx < qz.qs.length - 1) { qz.idx++; qz.locked = false; qz.selected = -1; qz.lastOk = null; render(); }
    else {
      qz.done = true;
      var lesson = ensureChineseLesson(zhDayNum());
      lesson.quiz = { done: true, total: qz.qs.length, correct: qz.correct, at: F.nowIso() };
      F.logEvent(state, 'quiz', 'chinese', zhDayNum(), { total: qz.qs.length, correct: qz.correct });
      var newly = checkChineseLearned(zhDayNum());
      save(); render();
      if (newly) toast('중국어 학습 완료! 🎉 다음 복습은 1일 뒤예요.');
    }
  }
  function checkChineseLearned(lessonDay) {
    var day = Z.days.filter(function (x) { return x.day === Number(lessonDay); })[0];
    if (!day) return false;
    var lesson = ensureChineseLesson(lessonDay);
    var allSeen = day.cards.every(function (cid) { return lesson.cardsSeen.indexOf(cid) >= 0; });
    var quizDone = lesson.quiz && lesson.quiz.done;
    var traced = lesson.traced && lesson.traced.length > 0;
    if (allSeen && quizDone && traced && !lesson.learnedAt) {
      lesson.learnedAt = F.nowIso();
      var t = F.todayStr();
      day.cards.forEach(function (cid) {
        if (!state.srs.chinese[cid]) {
          state.srs.chinese[cid] = { stage: 0, due: F.addDays(t, CFG.SRS_ZH_DAYS[0]), learnedOn: t, correct: 0, wrong: 0 };
        }
      });
      F.logEvent(state, 'learned', 'chinese', Number(lessonDay));
      save();
      return true;
    }
    return false;
  }
  function zhReviewCard() {
    var due = F.dueZhCards(state);
    if (!due.length) return '';
    var html = '<div class="card" style="border-color:#CDEBDD;background:#F8FDFA">' +
      '<h2 class="card-title"><span class="dot" style="background:#3F9E80"></span>중국어 복습 ' + due.length + '개</h2>' +
      '<p class="sub" style="margin-bottom:8px">1일·4일·8일·15일 간격으로 다시 만나요.</p>';
    due.slice(0, 8).forEach(function (cid) {
      var c = zhCard(cid);
      if (!c) return;
      html += '<div class="vocab-row"><div class="grow"><span class="vw" style="font-family:serif;font-size:18px">' + esc(c.zh) + '</span> <span style="color:#B3741B;font-weight:800">' + esc(c.pinyin) + '</span><div class="vm">' + esc(c.ko) + '</div></div>' +
        '<button class="btn tiny ghost" data-act="zh-zplay" data-id="' + cid + '">🔊</button>' +
        '<button class="btn tiny good" data-act="zh-know" data-id="' + cid + '" data-known="1">알겠어요</button>' +
        '<button class="btn tiny bad" data-act="zh-know" data-id="' + cid + '" data-known="0">헷갈려요</button></div>';
    });
    if (due.length > 8) html += '<p class="note">+' + (due.length - 8) + '개 더 있어요. 하나씩 지워 가요!</p>';
    html += '</div>';
    return html;
  }
  function renderChinese() {
    var day = zhDay();
    var lesson = ensureChineseLesson(day.day);
    var planDay = dayObj();
    var seenN = day.cards.filter(function (cid) { return lesson.cardsSeen.indexOf(cid) >= 0; }).length;
    var html = '';
    var opts = Z.days.map(function (dd) {
      return '<option value="' + dd.day + '"' + (dd.day === day.day ? ' selected' : '') + '>Day ' + dd.day + ' · ' + esc(dd.title) + '</option>';
    }).join('');

    html += '<div class="card">' +
      '<h2 class="card-title"><span class="dot" style="background:' + subjColor('chinese') + '"></span>중국어 · Day ' + day.day + ' ' + esc(day.title) + '</h2>' +
      statusRow('chinese') +
      '<select class="input" id="zhLessonSel" aria-label="중국어 레슨 선택">' + opts + '</select>' +
      '<p class="note" style="margin-top:6px">오늘의 분량은 <b>Day ' + ((planDay && planDay.chineseDay) || ui.day) + '</b>이에요. ' + (day.day !== ((planDay && planDay.chineseDay) || ui.day) ? '다른 날 레슨을 미리/복습으로 보고 있어요.' : '카드 → 퀴즈 → 따라 쓰기 순서로 해 봐요.') + '</p>' +
      '<div class="progress-label" style="margin-top:8px"><span>카드 확인</span><span>' + seenN + ' / ' + day.cards.length + '</span></div>' +
      '<div class="progress"><b style="width:' + Math.round(seenN / day.cards.length * 100) + '%"></b></div>' +
      '</div>';

    if (state.legacy && state.legacy.chineseTalkV1) {
      var lg = state.legacy.chineseTalkV1;
      html += '<div class="card tight" style="background:#FFFDF6"><p class="note" style="margin:0">📦 기존 「중국어 톡」 기록을 그대로 가져왔어요 — 완료 ' + (lg.completedDays ? lg.completedDays.length : 0) + '일 · 응답 ' + lg.answered + '개 · 정답률 ' + (lg.answered ? Math.round(lg.correct / lg.answered * 100) + '%' : '—') + ' (원본 기록은 지우지 않고 그대로 보존)</p></div>';
    }

    html += zhReviewCard();

    html += '<div class="section-label">오늘의 표현 카드</div>';
    day.cards.forEach(function (cid) {
      var c = zhCard(cid);
      if (!c) return;
      var seen = lesson.cardsSeen.indexOf(cid) >= 0;
      var ti = (Z.traceInfo && Z.traceInfo[c.trace]) || null;
      var showHun = !!ui.zhCardShown[cid];
      html += '<div class="zh-card">' +
        '<div class="row between"><div><div class="zh-big">' + esc(c.zh) + '</div><div class="zh-py">' + esc(c.pinyin) + '</div></div>' +
        '<div style="text-align:right">' + (seen ? '<span class="chip photo_submitted">확인 ✓</span>' : '') + '</div></div>' +
        '<div class="zh-ko">' + esc(c.ko) + '</div>' +
        '<div class="zh-tip">' + esc(c.tip) + '</div>' +
        (ti ? '<div class="zh-hun">' + esc(c.trace) + ' — ' + esc(ti.hun) + ' · ' + esc(ti.ko) + (showHun ? ' · 병음 ' + esc(ti.py) : '') + '</div>' : '') +
        '<div class="zh-actions">' +
        '<button class="btn small primary" data-act="zh-play" data-id="' + cid + '">🔊 원어민 발음</button>' +
        '<button class="btn small ghost" data-act="zh-speak" data-id="' + cid + '">🗣 따라 말하기</button>' +
        (ti ? '<button class="btn small ghost" data-act="zh-hun" data-id="' + cid + '">' + (showHun ? '훈음 숨기기' : '한자 훈음') + '</button>' : '') +
        (seen ? '' : '<button class="btn small" data-act="zh-seen" data-id="' + cid + '">확인했어요 ✓</button>') +
        '</div></div>';
    });

    // 퀴즈
    html += '<div class="card">';
    if (ui.zhQuiz && !ui.zhQuiz.done) {
      var qz = ui.zhQuiz;
      var q = qz.qs[qz.idx];
      html += '<div class="row between"><b>중국어 퀴즈</b><span class="chip">' + (qz.idx + 1) + ' / ' + qz.qs.length + '</span></div>' +
        '<div class="quiz-box"><div class="quiz-q">' + esc(q.text) + '</div>';
      q.opts.forEach(function (o, i) {
        var cls = 'opt';
        if (qz.locked) { if (i === q.ans) cls += ' correct'; else if (i === qz.selected && !qz.lastOk) cls += ' wrong'; }
        html += '<button class="' + cls + '" data-act="zh-opt" data-i="' + i + '"' + (qz.locked ? ' disabled' : '') + '>' + esc(o) + '</button>';
      });
      if (qz.locked) {
        html += '<div class="fb ' + (qz.lastOk ? 'ok' : 'no') + '">' + (qz.lastOk ? '⭕ 정답이에요!' : '❌ 아쉬워요!') + ' ' + esc(q.explain) + '</div>' +
          '<div class="row" style="margin-top:8px"><button class="btn small ghost" data-act="zh-qplay" data-audio="' + esc(q.audio) + '">🔊 듣기</button>' +
          '<button class="btn small primary grow" data-act="zh-next">' + (qz.idx < qz.qs.length - 1 ? '다음 문제 →' : '결과 보기') + '</button></div>';
      }
      html += '</div>';
    } else if (ui.zhQuiz && ui.zhQuiz.done) {
      html += '<div class="row between"><b>퀴즈 결과</b><span class="chip photo_submitted">' + ui.zhQuiz.correct + ' / ' + ui.zhQuiz.qs.length + '</span></div>' +
        '<p class="note" style="margin-top:6px">이제 아래에서 한자를 손가락으로 따라 써 보세요.</p>' +
        '<div class="row" style="margin-top:8px"><button class="btn small ghost" data-act="zh-quiz-close">닫기</button><button class="btn small" data-act="zh-quiz-again">다시 풀기</button></div>';
    } else {
      html += '<div class="row between"><b>4지선다 퀴즈</b><span class="chip">' + Z.quiz.filter(function (x) { return x.day === day.day; }).length + '문제</span></div>' +
        '<div class="row" style="margin-top:8px"><button class="btn primary block" data-act="zh-quiz-start">퀴즈 풀기</button></div>';
    }
    html += '</div>';

    // 따라 쓰기 캔버스
    var traceList = day.trace || [];
    var tIdx = Math.min(ui.zhTraceIdx, Math.max(0, traceList.length - 1));
    var tChar = traceList[tIdx] || (zhCard(day.cards[0]) || {}).trace || '你';
    html += '<div class="card">' +
      '<div class="row between"><h2 class="card-title" style="margin:0"><span class="dot" style="background:' + subjColor('chinese') + '"></span>손가락 따라 쓰기</h2>' +
      '<div class="row"><button class="btn tiny ghost" data-act="zh-trace-prev"' + (tIdx <= 0 ? ' disabled' : '') + '>‹</button>' +
      '<span class="chip">' + esc(tChar) + ' (' + (tIdx + 1) + '/' + traceList.length + ')</span>' +
      '<button class="btn tiny ghost" data-act="zh-trace-next"' + (tIdx >= traceList.length - 1 ? ' disabled' : '') + '>›</button></div></div>' +
      '<div class="trace-wrap" style="margin-top:10px">' +
      '<div class="trace-stage" id="traceStage"><div class="trace-ghost">' + esc(tChar) + '</div><canvas id="traceCanvas"></canvas></div>' +
      '<div class="row"><button class="btn small ghost" data-act="zh-trace-clear">지우기</button>' +
      '<button class="btn small primary" data-act="zh-trace-done" data-char="' + esc(tChar) + '">' + (lesson.traced.indexOf(tChar) >= 0 ? '다 썼어요 ✓' : '다 썼어요 ✓') + '</button></div>' +
      '<p class="note">' + (lesson.traced.length ? '따라 쓴 글자: ' + esc(lesson.traced.join(' ')) : '회색 글자 위를 손가락으로 따라 써 보세요.') + '</p>' +
      '</div></div>';

    return html;
  }

  /* 따라 쓰기 캔버스 초기화 (render 뒤 호출) */
  function initTraceCanvas() {
    var cv = document.getElementById('traceCanvas');
    if (!cv) return;
    var stage = document.getElementById('traceStage');
    var size = stage ? stage.clientWidth : 220;
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(size * dpr);
    cv.height = Math.round(size * dpr);
    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = S.color;
    var drawing = false, last = null;
    function pos(ev) {
      var r = cv.getBoundingClientRect();
      var p = ev.touches ? ev.touches[0] : ev;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    }
    function start(ev) {
      ev.preventDefault();
      drawing = true; last = pos(ev);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(last.x + 0.1, last.y + 0.1); ctx.stroke();
    }
    function move(ev) {
      if (!drawing) return;
      ev.preventDefault();
      var p = pos(ev);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    }
    function end() { drawing = false; last = null; }
    cv.addEventListener('pointerdown', start);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', end);
    cv.addEventListener('touchstart', start, { passive: false });
    cv.addEventListener('touchmove', move, { passive: false });
    cv.addEventListener('touchend', end);
    cv._clear = function () { ctx.clearRect(0, 0, cv.width, cv.height); };
  }

  /* ── 수학 ───────────────────────────────────────────────── */
  /* 수학 기호 원터치 버튼: 현재 커서 위치에 바로 삽입하고 포커스 유지 */
  var MATH_SYMS = [
    { v: '²', l: 'x²', q: '제곱' },
    { v: '³', l: 'x³', q: '세제곱' },
    { v: '/', l: '분수', q: '분수', fn: true },
    { v: '√', l: '√', q: '제곱근' },
    { v: '×', l: '×', q: '곱하기' },
    { v: '÷', l: '÷', q: '나누기' },
    { v: '−', l: '−', q: '빼기' },
    { v: '(', l: '(', q: '여는 괄호' },
    { v: ')', l: ')', q: '닫는 괄호' },
    { v: 'π', l: 'π', q: '파이' }
  ];
  function symBar(targetId) {
    return '<div class="sym-bar" role="group" aria-label="수학 기호 버튼">' + MATH_SYMS.map(function (s) {
      return '<button type="button" class="sym-btn' + (s.fn ? ' fn' : '') + '" data-act="math-sym" data-sym="' + esc(s.v) + '" data-target="' + esc(targetId) + '" aria-label="' + esc(s.q) + ' 기호 삽입" title="' + esc(s.q) + '">' + esc(s.l) + '</button>';
    }).join('') + '</div>';
  }
  function isMathField(el) {
    if (!el || !el.id) return false;
    if (el.id === 'simIn') return true;
    return !!(el.getAttribute && (el.getAttribute('data-math') || el.getAttribute('data-mathproc')));
  }
  function trackCaret(el) {
    if (!isMathField(el)) return;
    try { ui.mathCaret[el.id] = { start: el.selectionStart, end: el.selectionEnd }; } catch (e) {}
  }
  function insertMathSym(btn) {
    var id = btn.getAttribute('data-target');
    var sym = btn.getAttribute('data-sym') || '';
    var el = document.getElementById(id);
    if (!el) return;
    var val = String(el.value || '');
    var start, end;
    var saved = ui.mathCaret[id];
    if (document.activeElement === el && typeof el.selectionStart === 'number') {
      start = el.selectionStart; end = el.selectionEnd;
    } else if (saved && typeof saved.start === 'number') {
      start = saved.start; end = saved.end;
    } else {
      start = val.length; end = val.length;
    }
    if (start < 0 || start > val.length) start = val.length;
    if (end == null || end < start || end > val.length) end = start;
    el.value = val.slice(0, start) + sym + val.slice(end);
    var pos = start + sym.length;
    ui.mathCaret[id] = { start: pos, end: pos };
    if (el.id === 'simIn') {
      var sk = el.getAttribute('data-simm');
      if (sk) ui.mathDraft['sim_' + sk] = el.value;
    } else if (el.getAttribute('data-math')) {
      ui.mathDraft[el.getAttribute('data-math')] = el.value;
    } else if (el.getAttribute('data-mathproc')) {
      ui.mathProc[el.getAttribute('data-mathproc')] = el.value;
    }
    try { el.focus(); el.setSelectionRange(pos, pos); } catch (e) {}
    btn.classList.add('tap');
    setTimeout(function () { btn.classList.remove('tap'); }, 140);
  }

  /* 손글씨 그림판: 페이지별 벡터 스트로크로 보관 → 가볍고, 높이 늘려도 그림 보존 */
  var HW_BASE_H = 300, HW_GROW = 150, HW_MAX_H = 1500, HW_MAX_PAGES = 8;
  var HW_PEN_W = 2.6, HW_ERASER_W = 18, HW_INK = '#1F1A17';
  function hwDoc() {
    if (!state.mathCanvasDays) state.mathCanvasDays = {};
    var k = String(ui.day);
    if (!state.mathCanvasDays[k]) state.mathCanvasDays[k] = { idx: 0, pages: [{ h: HW_BASE_H, strokes: [] }], updatedAt: '' };
    var doc = state.mathCanvasDays[k];
    if (!Array.isArray(doc.pages) || !doc.pages.length) doc.pages = [{ h: HW_BASE_H, strokes: [] }];
    doc.pages.forEach(function (pg) {
      if (!pg.strokes) pg.strokes = [];
      if (!pg.h) pg.h = HW_BASE_H;
    });
    if (typeof doc.idx !== 'number' || doc.idx < 0 || doc.idx >= doc.pages.length) doc.idx = 0;
    return doc;
  }
  function hwPage() { var doc = hwDoc(); return doc.pages[doc.idx]; }
  function hwHasInk(doc) {
    return doc.pages.some(function (pg) { return pg.strokes && pg.strokes.some(function (st) { return st.p && st.p.length >= 2; }); });
  }
  function drawHwStroke(g, st, scale) {
    var p = st.p;
    if (!p || p.length < 2) return;
    g.strokeStyle = st.t === 'eraser' ? '#FFFFFF' : HW_INK;
    g.lineWidth = st.w || HW_PEN_W;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(p[0] * scale, p[1] * scale);
    if (p.length === 2) g.lineTo(p[0] * scale + 0.1, p[1] * scale + 0.1);
    for (var i = 2; i < p.length; i += 2) g.lineTo(p[i] * scale, p[i + 1] * scale);
    g.stroke();
  }
  /* 그림판 → 흰 배경·검정 펜 압축 이미지 dataUrl (webp 우선, jpeg/png 폴백 · submitPhoto 호환) */
  function composeHandwriting(doc) {
    var pages = doc.pages.filter(function (pg) { return pg.strokes && pg.strokes.some(function (st) { return st.p && st.p.length >= 2; }); });
    if (!pages.length) return null;
    var cvEl = document.getElementById('hwCanvas');
    var cssW = (cvEl && cvEl.clientWidth) ? cvEl.clientWidth : 320;
    var gap = 18;
    var totalH = 0;
    pages.forEach(function (pg, i) { totalH += pg.h + (i ? gap : 0); });
    var scale = Math.min(2, 900 / cssW);
    if (totalH * scale > 3200) scale = 3200 / totalH;
    if (scale < 0.5) scale = 0.5;
    var W = Math.max(1, Math.round(cssW * scale));
    var H = Math.max(1, Math.round(totalH * scale));
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, W, H);
    var y = 0;
    pages.forEach(function (pg, pi) {
      if (pi) {
        g.save();
        g.strokeStyle = '#EADCCB'; g.lineWidth = 1; g.setLineDash([6, 6]);
        g.beginPath(); g.moveTo(12, Math.round(y * scale)); g.lineTo(W - 12, Math.round(y * scale)); g.stroke();
        g.restore();
        y += gap;
      }
      g.save();
      g.translate(0, Math.round(y * scale));
      pg.strokes.forEach(function (st) { drawHwStroke(g, st, scale); });
      g.restore();
      y += pg.h;
    });
    var url = '';
    try { url = c.toDataURL('image/webp', 0.72); } catch (e) { url = ''; }
    if (!url || url.indexOf('data:image/webp') !== 0) {
      try { url = c.toDataURL('image/jpeg', 0.75); } catch (e2) { url = ''; }
    }
    if (!url || url.indexOf('data:image/') !== 0) {
      try { url = c.toDataURL('image/png'); } catch (e3) { url = ''; }
    }
    return url || null;
  }
  function downloadDataUrl(filename, dataUrl) {
    try {
      var a = document.createElement('a');
      a.href = dataUrl; a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); }, 200);
      return true;
    } catch (e) { return false; }
  }
  function initHandwritingCanvas() {
    var cv = document.getElementById('hwCanvas');
    if (!cv) return;
    var doc = hwDoc();
    var page = doc.pages[doc.idx];
    var cssW = Math.max(200, Math.round(cv.clientWidth || 320));
    var h = page.h;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(h * dpr);
    var ctx = cv.getContext('2d');
    function paintBg() {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.restore();
    }
    function strokeStyle(st) {
      ctx.strokeStyle = st.t === 'eraser' ? '#FFFFFF' : HW_INK;
      ctx.lineWidth = st.w || HW_PEN_W;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    }
    function redraw() {
      paintBg();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      page.strokes.forEach(function (st) {
        var p = st.p; if (!p || p.length < 2) return;
        strokeStyle(st);
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        if (p.length === 2) ctx.lineTo(p[0] + 0.1, p[1] + 0.1);
        for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
        ctx.stroke();
      });
    }
    redraw();

    var active = null;
    function pt(x, y) {
      var r = cv.getBoundingClientRect();
      var px = Math.round((x - r.left) * 10) / 10;
      var py = Math.round((y - r.top) * 10) / 10;
      if (px < 0) px = 0; if (px > cssW) px = cssW;
      if (py < 0) py = 0; if (py > h) py = h;
      return [px, py];
    }
    function begin(id, x, y) {
      if (active) return;
      var st = { t: ui.hw.tool === 'eraser' ? 'eraser' : 'pen', w: ui.hw.tool === 'eraser' ? HW_ERASER_W : HW_PEN_W, p: pt(x, y) };
      active = { id: id, st: st };
      page.strokes.push(st);
      strokeStyle(st);
      ctx.beginPath(); ctx.arc(st.p[0], st.p[1], st.w / 2, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
    }
    function extend(id, x, y) {
      if (!active || active.id !== id) return;
      var q = pt(x, y);
      var p = active.st.p;
      var lx = p[p.length - 2], ly = p[p.length - 1];
      if (Math.abs(q[0] - lx) + Math.abs(q[1] - ly) < 1.1) return;
      p.push(q[0], q[1]);
      strokeStyle(active.st);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(q[0], q[1]); ctx.stroke();
    }
    function end(id) {
      if (!active || active.id !== id) return;
      active = null;
      doc.updatedAt = F.nowIso();
      save();
      syncHwButtons(doc);
    }
    function syncHwButtons(d) {
      var has = page.strokes.length > 0;
      var any = hwHasInk(d);
      ['hw-undo', 'hw-clear'].forEach(function (a) { var b = root.querySelector('[data-act="' + a + '"]'); if (b) b.disabled = !has; });
      ['hw-submit', 'hw-download'].forEach(function (a) { var b = root.querySelector('[data-act="' + a + '"]'); if (b) b.disabled = !any; });
    }
    if (window.PointerEvent) {
      cv.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) {} begin(ev.pointerId, ev.clientX, ev.clientY); });
      cv.addEventListener('pointermove', function (ev) { if (active && active.id === ev.pointerId) { ev.preventDefault(); extend(ev.pointerId, ev.clientX, ev.clientY); } });
      cv.addEventListener('pointerup', function (ev) { end(ev.pointerId); });
      cv.addEventListener('pointercancel', function (ev) { end(ev.pointerId); });
      cv.addEventListener('pointerleave', function (ev) { if (active && active.id === ev.pointerId && ev.buttons === 0) end(ev.pointerId); });
    } else {
      cv.addEventListener('mousedown', function (ev) { ev.preventDefault(); begin('mouse', ev.clientX, ev.clientY); });
      window.addEventListener('mousemove', function (ev) { extend('mouse', ev.clientX, ev.clientY); });
      window.addEventListener('mouseup', function () { end('mouse'); });
      cv.addEventListener('touchstart', function (ev) { ev.preventDefault(); var t = ev.changedTouches[0]; begin(t.identifier, t.clientX, t.clientY); }, { passive: false });
      cv.addEventListener('touchmove', function (ev) { ev.preventDefault(); var t = ev.changedTouches[0]; extend(t.identifier, t.clientX, t.clientY); }, { passive: false });
      cv.addEventListener('touchend', function (ev) { var t = ev.changedTouches[0]; end(t.identifier); });
      cv.addEventListener('touchcancel', function (ev) { var t = ev.changedTouches[0]; end(t.identifier); });
    }
  }
  function submitHandwriting() {
    var doc = hwDoc();
    var dataUrl = composeHandwriting(doc);
    if (!dataUrl) { toast('먼저 그림판에 풀이를 써 주세요.'); return; }
    var t = F.todayStr();
    var pday = ui.day;
    var sub = 'math';
    var existing = F.latestPhoto(state, pday, sub);
    var rec;
    if (existing) {
      existing.dataUrl = dataUrl;
      existing.submittedAt = F.nowIso();
      existing.status = 'photo_submitted';
      existing.memo = '';
      existing.reviewedAt = '';
      existing.synced = false;
      existing.kind = 'handwriting';
      rec = existing;
    } else {
      rec = { id: F.uid('ph'), subject: sub, day: pday, date: t, dataUrl: dataUrl, submittedAt: F.nowIso(), status: 'photo_submitted', memo: '', reviewedAt: '', synced: false, kind: 'handwriting' };
      state.photos.push(rec);
    }
    F.logEvent(state, 'photo', sub, pday);
    var ok = save();
    ui.hwPreview = { dataUrl: dataUrl, at: F.nowIso() };
    if (!ok) {
      ui.hwMsg = '저장 공간이 부족해 손글씨를 저장하지 못했어요. 「⬇ 이미지 저장」으로 내려받아 보관해 주세요.';
      render();
      return;
    }
    if (!F.api.configured()) {
      ui.hwMsg = '이 기기에 저장됐어요(서버 주소 없음). 아래 미리보기와 「⬇ 이미지 저장」으로도 보관할 수 있어요.';
      render();
      toast('수학 손글씨를 제출했어요! (이 기기 저장)');
      return;
    }
    if (!F.api.hasToken()) {
      ui.hwMsg = '이 기기에 저장됐어요. 아직 내 토큰이 없어 서버로 보내지 못했어요 — 「🔑 연결 설정」에서 토큰을 넣으면 부모 화면으로 전송돼요. 아래에서 이미지로도 내려받을 수 있어요.';
      render();
      toast('수학 손글씨를 제출했어요! (이 기기 저장 · 토큰 필요)');
      return;
    }
    ui.hwMsg = '서버로 전송하고 있어요…';
    render();
    F.api.post('submitPhoto', { studentId: S.id, subject: sub, day: pday, date: t, dataUrl: rec.dataUrl, photoId: rec.id, status: rec.status })
      .then(function (r) {
        if (r && r.ok) {
          rec.synced = true; save();
          ui.hwMsg = '제출 완료! 부모님 화면(제출 사진)과 Google Drive ' + S.id + '/' + t + '/math/에 저장됐어요.';
          render();
          toast('수학 손글씨 제출 완료! 🎉');
        } else {
          rec.synced = false; save();
          var msg = (r && r.message) ? r.message : ((r && r.error) === 'network' ? '인터넷 연결이 불안정해 서버로 보내지 못했어요.' : '서버가 제출을 받지 않았어요.');
          ui.hwMsg = '이 기기에는 저장됐지만 서버 전송에 실패했어요: ' + msg + ' 아래 미리보기에서 이미지로 내려받을 수 있어요.';
          render();
          toast('이 기기에만 저장됐어요. 연결 설정을 확인해 주세요.');
        }
      });
  }
  function renderHandwritingCard() {
    var latest = F.latestPhoto(state, ui.day, 'math');
    var html = '<div class="card hw-card">' +
      '<div class="row between">' +
      '<h2 class="card-title" style="margin:0"><span class="dot" style="background:' + subjColor('math') + '"></span>손글씨 풀이 그림판</h2>' +
      '<button class="btn small ' + (ui.hw.open ? 'ghost' : 'primary') + '" data-act="hw-toggle">' + (ui.hw.open ? '접기' : '✍️ 그림판 열기') + '</button>' +
      '</div>' +
      '<p class="sub" style="margin-top:6px">손가락으로 풀이 과정을 쓰고 그림으로 제출할 수 있어요. 흰 바탕·검정 펜으로 가볍게 저장돼요.</p>';
    if (latest) {
      html += '<div class="photo-row" style="border:0;padding:8px 0 0">' +
        '<img class="photo-thumb" src="' + latest.dataUrl + '" alt="수학 제출 그림">' +
        '<div class="grow"><div class="row" style="gap:5px"><b style="font-size:12.5px;color:' + subjColor('math') + '">수학 제출물</b>' + chip(latest.status) + '</div>' +
        '<div class="note" style="margin-top:3px">' + esc(F.fmtDate(latest.date)) + ' 제출' + (latest.kind === 'handwriting' ? ' · 손글씨 그림' : '') + '</div></div></div>';
    }
    if (!ui.hw.open) { html += '</div>'; return html; }

    var doc = hwDoc();
    var idx = doc.idx;
    var page = doc.pages[idx];
    var pageN = doc.pages.length;
    var hasInk = hwHasInk(doc);
    html += '<div class="hw-toolbar">' +
      '<button class="hw-tool' + (ui.hw.tool === 'pen' ? ' on' : '') + '" data-act="hw-tool" data-tool="pen" aria-pressed="' + (ui.hw.tool === 'pen') + '">✏️ 펜</button>' +
      '<button class="hw-tool' + (ui.hw.tool === 'eraser' ? ' on' : '') + '" data-act="hw-tool" data-tool="eraser" aria-pressed="' + (ui.hw.tool === 'eraser') + '">🧽 지우개</button>' +
      '<button class="hw-tool" data-act="hw-undo"' + (page.strokes.length ? '' : ' disabled') + '>↩ 되돌리기</button>' +
      '<button class="hw-tool" data-act="hw-clear"' + (page.strokes.length ? '' : ' disabled') + '>🗑 전체 지우기</button>' +
      '</div>' +
      '<div class="hw-stage" id="hwStage"><canvas id="hwCanvas" class="hw-canvas" style="height:' + page.h + 'px" aria-label="손글씨 그림판"></canvas></div>' +
      '<div class="hw-pagenav">' +
      '<button class="btn tiny ghost" data-act="hw-prev"' + (idx <= 0 ? ' disabled' : '') + '>← 이전</button>' +
      '<span class="hw-count">' + (idx + 1) + ' / ' + pageN + '</span>' +
      '<button class="btn tiny ghost" data-act="hw-next"' + (idx >= pageN - 1 ? ' disabled' : '') + '>다음 →</button>' +
      '</div>' +
      '<div class="hw-actions">' +
      '<button class="btn small" data-act="hw-add-page"' + (pageN >= HW_MAX_PAGES ? ' disabled' : '') + '>＋ 페이지 추가</button>' +
      '<button class="btn small" data-act="hw-grow"' + (page.h >= HW_MAX_H ? ' disabled' : '') + '>＋ 아래로 늘리기</button>' +
      '</div>' +
      '<div class="row" style="margin-top:9px">' +
      '<button class="btn primary grow" data-act="hw-submit"' + (hasInk ? '' : ' disabled') + '>📤 손글씨 수학 제출</button>' +
      '<button class="btn ghost small" data-act="hw-download"' + (hasInk ? '' : ' disabled') + '>⬇ 이미지 저장</button>' +
      '</div>';
    if (ui.hwMsg) html += '<div class="note-box" style="margin-top:8px">' + esc(ui.hwMsg) + '</div>';
    if (ui.hwPreview) {
      html += '<div style="margin-top:10px"><div class="note" style="margin-bottom:4px">제출한 손글씨 미리보기 (' + Math.max(1, Math.round(ui.hwPreview.dataUrl.length / 1024)) + 'KB)</div>' +
        '<img class="preview-img" src="' + ui.hwPreview.dataUrl + '" alt="손글씨 제출 미리보기"></div>';
    }
    html += '<p class="note" style="margin-top:8px">손글씨는 오늘 수학 숙제 제출물로 저장돼요. 📷 사진 제출과 같은 곳(부모 관리자 → 제출 사진)에 보여요.</p>';
    html += '</div>';
    return html;
  }
  function gradeMath(key, fromSimilar) {
    var d = dayObj();
    var p = d.math.problems.filter(function (x) { return x.key === key; })[0];
    if (!p) return;
    if (fromSimilar) {
      var simEl = document.getElementById('simIn');
      var inp = String(ui.mathDraft['sim_' + key] != null ? ui.mathDraft['sim_' + key] : (simEl ? simEl.value : '')).trim();
      if (!inp) { toast('답을 입력해 주세요.'); return; }
      var okS = F.answerMatches(inp, p.similar.accept);
      ui.mathFb['sim_' + key] = { ok: okS, value: inp, at: F.nowIso() };
      render();
      return;
    }
    var md0 = ensureMathDay();
    var inEl = document.getElementById('mathIn-' + key);
    var procEl = document.getElementById('mathProc-' + key);
    var raw = String(ui.mathDraft[key] != null ? ui.mathDraft[key] : (inEl ? inEl.value : (md0.solved[key] ? md0.solved[key].value : ''))).trim();
    var proc = String(ui.mathProc[key] != null ? ui.mathProc[key] : (procEl ? procEl.value : (md0.solved[key] && md0.solved[key].process) || '')).trim();
    if (!raw) { toast('답을 입력해 주세요.'); return; }
    if (p.type === '서술형' && !proc) {
      toast('풀이 과정을 한 줄이라도 적어 보세요!');
      return;
    }
    var ok = F.answerMatches(raw, p.accept);
    var md = ensureMathDay();
    var prev = md.solved[key] || { attempts: 0 };
    md.solved[key] = { value: raw, correct: ok, at: F.nowIso(), attempts: (prev.attempts || 0) + 1 };
    if (p.type === '서술형') md.solved[key].process = proc;
    state.attempts.math.total++;
    if (ok) state.attempts.math.correct++;
    if (ok) delete md.wrong[key]; else md.wrong[key] = { value: raw, at: F.nowIso() };
    ui.mathFb[key] = { ok: ok, value: raw, at: F.nowIso() };
    var newly = false;
    var allOk = d.math.problems.every(function (x) { var s = md.solved[x.key]; return s && s.correct; });
    if (allOk && !md.learnedAt) {
      md.learnedAt = F.nowIso();
      F.logEvent(state, 'learned', 'math', ui.day);
      newly = true;
    }
    save(); render();
    if (newly) toast('수학 3문제 모두 정답! 학습 완료 🎉');
  }
  function retryMath(key) {
    var md = ensureMathDay();
    delete md.solved[key];
    delete md.wrong[key];
    ui.mathDraft[key] = '';
    ui.mathProc[key] = '';
    delete ui.mathFb[key];
    delete ui.hintOpen[key];
    delete ui.solOpen[key];
    save(); render();
  }
  function renderMath() {
    var d = dayObj();
    var md = ensureMathDay();
    var solvedN = d.math.problems.filter(function (p) { var s = md.solved[p.key]; return s && s.correct; }).length;
    var html = '<div class="card">' +
      '<h2 class="card-title"><span class="dot" style="background:' + subjColor('math') + '"></span>수학 · ' + esc(d.math.unit) + '</h2>' +
      statusRow('math') +
      '<div class="progress-label"><span>맞힌 문제</span><span>' + solvedN + ' / 3</span></div>' +
      '<div class="progress"><b style="width:' + Math.round(solvedN / 3 * 100) + '%"></b></div>' +
      '<p class="sub" style="margin-top:8px">기초 → 응용 → 서술형 순서로 풀어요. <b>힌트 먼저 → 단계별 풀이</b> 순서로 열려요.</p>' +
      '</div>';

    html += renderHandwritingCard();

    d.math.problems.forEach(function (p, i) {
      var s = md.solved[p.key];
      var fb = ui.mathFb[p.key];
      var ok = s && s.correct;
      html += '<div class="math-prob' + (ok ? ' solved' : '') + '">' +
        '<div class="mp-head"><span class="type-badge ' + esc(p.type) + '">' + esc(p.type) + '</span><b style="font-size:12.5px;color:var(--muted)">문제 ' + (i + 1) + '</b>' +
        (ok ? '<span class="chip photo_submitted" style="margin-left:auto">정답 ✓</span>' : (s ? '<span class="chip needs_fix" style="margin-left:auto">다시 풀기</span>' : '')) + '</div>' +
        '<div class="math-q">' + esc(p.q) + '</div>';

      if (!ok) {
        html += '<div style="margin-top:9px"><input class="input" id="mathIn-' + p.key + '" data-math="' + p.key + '" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="답 입력 (예: x² − x − 6)' + (p.type === '서술형' ? ' · 최종 답' : '') + '" value="' + esc(ui.mathDraft[p.key] || (s ? s.value : '')) + '"></div>' +
          symBar('mathIn-' + p.key);
        if (p.type === '서술형') {
          html += '<div style="margin-top:7px"><textarea class="input" id="mathProc-' + p.key + '" data-mathproc="' + p.key + '" placeholder="풀이 과정을 차례대로 적어 보세요. (손글씨 그림판·사진으로도 남겨 주세요)">' + esc(ui.mathProc[p.key] || (s && s.process) || '') + '</textarea></div>' +
            symBar('mathProc-' + p.key);
        }
        html += '<div class="row" style="margin-top:9px">' +
          '<button class="btn primary" data-act="math-grade" data-key="' + p.key + '">채점하기</button>' +
          '<button class="btn ghost small" data-act="math-hint" data-key="' + p.key + '">' + (ui.hintOpen[p.key] ? '힌트 숨기기' : '힌트 보기') + '</button>' +
          (ui.hintOpen[p.key] ? '<button class="btn ghost small" data-act="math-sol" data-key="' + p.key + '">' + (ui.solOpen[p.key] ? '풀이 숨기기' : '단계별 풀이 보기') + '</button>' : '') +
          '</div>';
        if (ui.hintOpen[p.key]) html += '<div class="hint-box">💡 힌트: ' + esc(p.hint) + '</div>';
        if (ui.hintOpen[p.key] && ui.solOpen[p.key]) {
          html += '<div class="math-sol"><b>단계별 풀이</b><ol>' + p.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol><div class="row" style="margin-top:6px"><b>정답: ' + esc(p.answer) + '</b></div></div>';
        }
        if (fb && !fb.ok) {
          html += '<div class="fb no" style="margin-top:8px">❌ 아쉬워요! 입력한 답: ' + esc(fb.value) + ' — 오답 노트에 저장했어요. 힌트를 보고 다시 풀어 보세요.</div>' +
            '<div class="row" style="margin-top:7px"><button class="btn small ghost" data-act="math-retry" data-key="' + p.key + '">다시 풀기</button>' +
            '<button class="btn small" data-act="math-similar" data-key="' + p.key + '">유사 문제로 연습</button></div>';
        }
      } else {
        html += '<div class="row" style="margin-top:8px"><span class="stamp">✓ 정답! ' + esc(s.value) + '</span>' +
          '<button class="btn small ghost" data-act="math-retry" data-key="' + p.key + '">다시 풀기</button>' +
          '<button class="btn small ghost" data-act="math-similar" data-key="' + p.key + '">유사 문제로 연습</button></div>';
        if (p.type === '서술형' && s.process) html += '<div class="math-sol"><b>내 풀이 과정</b><div style="margin-top:4px">' + esc(s.process) + '</div></div>';
      }
      html += '</div>';
    });

    var wrongKeys = Object.keys(md.wrong || {});
    if (wrongKeys.length) {
      html += '<div class="card" style="border-color:#F6CFC5;background:#FFF8F5">' +
        '<h2 class="card-title"><span class="dot" style="background:#D9604C"></span>오답 노트 ' + wrongKeys.length + '개</h2>';
      wrongKeys.forEach(function (k) {
        var p = d.math.problems.filter(function (x) { return x.key === k; })[0];
        if (!p) return;
        html += '<div class="vocab-row"><div class="grow"><b style="font-size:12.5px;color:var(--muted)">문제 ' + k.replace('m', '') + ' · ' + esc(p.type) + '</b><div class="vm">' + esc(p.q) + '</div></div>' +
          '<button class="btn tiny" data-act="math-retry-row" data-key="' + k + '">다시 풀기</button></div>';
      });
      html += '</div>';
    }
    return html;
  }
  function renderSimilarModal() {
    if (!ui.similar) return '';
    var d = dayObj();
    var p = d.math.problems.filter(function (x) { return x.key === ui.similar.key; })[0];
    if (!p) { ui.similar = null; return ''; }
    var sm = p.similar;
    var fb = ui.mathFb['sim_' + p.key];
    var h = '<div class="modal-backdrop" data-act="close-similar" data-backdrop="1"><div class="modal-sheet">' +
      '<div class="row between"><h3>유사 문제 연습</h3><button class="btn tiny ghost" data-act="close-similar">닫기</button></div>' +
      '<div class="math-prob" style="margin-top:8px"><div class="mp-head"><span class="type-badge ' + esc(p.type) + '">' + esc(p.type) + ' · 유사</span></div>' +
      '<div class="math-q">' + esc(sm.q) + '</div>' +
      '<div style="margin-top:9px"><input class="input" id="simIn" data-simm="' + p.key + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="답 입력" value="' + esc(ui.mathDraft['sim_' + p.key] || '') + '"' + (fb ? ' disabled' : '') + '></div>';
    if (!fb) h += symBar('simIn');
    if (!fb) {
      h += '<div class="row" style="margin-top:9px"><button class="btn primary" data-act="sim-grade" data-key="' + p.key + '">채점하기</button>' +
        '<button class="btn ghost small" data-act="sim-hint" data-key="' + p.key + '">힌트 보기</button></div>';
      if (ui.similar.hint) h += '<div class="hint-box">💡 ' + esc(sm.steps[0]) + '</div>';
    } else {
      h += '<div class="fb ' + (fb.ok ? 'ok' : 'no') + '" style="margin-top:8px">' + (fb.ok ? '⭕ 정답이에요! 비슷한 유형을 한 번 더 풀었어요.' : '❌ 아쉬워요! 정답은 ' + esc(sm.answer) + ' — 단계를 확인해 보세요.') + '</div>' +
        '<div class="math-sol"><b>단계별 풀이</b><ol>' + sm.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="row" style="margin-top:9px"><button class="btn" data-act="sim-again" data-key="' + p.key + '">한 번 더 풀기</button>' +
        '<button class="btn primary" data-act="close-similar">닫기</button></div>';
    }
    h += '</div></div></div>';
    return h;
  }

  /* ── 독서 ───────────────────────────────────────────────── */
  /* 독서 진도는 날짜가 아니라 아이가 실제로 '읽기 완료'한 기록을 기준으로만 넘어간다. */
  function readingProgressDay() { return F.readingProgressDay(S, state); }
  /* 독서 탭에서 보여 줄 분량: 진행해야 할 분량(첫 미완료)이 기준.
     이미 완료한 이전 분량은 다시 볼 수 있고, 진행 전 분량은 절대 앞서 열리지 않는다. */
  function readingViewDay() {
    var cur = readingProgressDay();
    var nums = planDayList();
    var sel = Number(ui.readingDay);
    var iSel = nums.indexOf(sel), iCur = nums.indexOf(cur);
    if (iSel < 0 || iCur < 0 || iSel > iCur) sel = cur;
    return sel;
  }
  function readingLocked(dayNum) {
    var nums = planDayList();
    var idx = nums.indexOf(Number(dayNum));
    for (var i = 0; i < idx; i++) {
      if (!F.readingDay(state, nums[i]).completedAt) return nums[i];
    }
    return null;
  }
  function readingReady(dn) {
    var d = F.dayData(S, dn);
    var r = ensureReadingDay(dn);
    var vocabOk = d.reading.words.every(function (w) { return !!r.checked['w:' + w.word]; });
    var q1 = (r.answers.q1 || '').trim(), q2 = (r.answers.q2 || '').trim();
    var sent = (r.sentence || '').trim();
    return {
      book: !!r.checked.book, vocab: vocabOk,
      q1: q1.length >= 2, q2: q2.length >= 2, sentence: sent.length >= 5,
      all: !!r.checked.book && vocabOk && q1.length >= 2 && q2.length >= 2 && sent.length >= 5
    };
  }
  function refreshReadingUI() {
    if (ui.tab !== 'reading') return;
    var rd = readingReady(readingViewDay());
    var steps = root.querySelectorAll('.panel .step');
    if (steps.length >= 4) {
      steps[0].classList.toggle('done', rd.book);
      steps[1].classList.toggle('done', rd.vocab);
      steps[2].classList.toggle('done', rd.q1 && rd.q2);
      steps[3].classList.toggle('done', rd.sentence);
    }
    var btn = root.querySelector('[data-act="read-complete"]');
    if (btn) btn.disabled = !rd.all;
    var note = document.getElementById('readCompleteNote');
    if (note) {
      var missing = [];
      if (!rd.book) missing.push('책 확인');
      if (!rd.vocab) missing.push('단어 확인');
      if (!rd.q1 || !rd.q2) missing.push('질문 2개 답변');
      if (!rd.sentence) missing.push('한 문장 기록');
      note.textContent = rd.all ? '준비 완료! 버튼을 누르면 오늘 독서가 완료되고 다음 분량이 열려요.' : '아직 남은 단계: ' + missing.join(', ');
    }
  }
  function renderReading() {
    var rDay = readingViewDay();
    var d = F.dayData(S, rDay);
    var r = ensureReadingDay(rDay);
    var book = d.reading;
    var lockedBy = readingLocked(rDay);
    var html = '';

    if (lockedBy) {
      var pd = F.dayData(S, lockedBy);
      html += '<div class="card gate">' + lockSVG() +
        '<h3>' + esc(d.label) + ' 독서는 아직 잠겨 있어요</h3>' +
        '<p class="sub">먼저 <b>' + esc(pd.label) + ' · 『' + esc(pd.reading.book) + '』 ' + esc(pd.reading.pages) + '</b> 읽기를 마쳐야 다음 분량이 열려요.</p>' +
        '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn primary" data-act="read-goto" data-day="' + lockedBy + '">' + esc(pd.label) + ' 독서 하러 가기</button></div>' +
        '<p class="note" style="margin-top:10px">미완료 안내: 오늘 분량(' + esc(d.label) + ')은 이전 분량을 마치면 자동으로 열려요.</p>' +
        '</div>';
      return html;
    }

    var rd = readingReady(rDay);
    var done = !!r.completedAt;
    html += '<div class="card">' +
      '<h2 class="card-title"><span class="dot" style="background:' + subjColor('reading') + '"></span>독서 · ' + esc(d.label) + '</h2>' +
      statusRow('reading', rDay) +
      '<div class="row between" style="margin-top:6px"><b style="font-size:16px">『' + esc(book.book) + '』 ' + esc(book.pages) + '</b></div>' +
      '<p class="sub">' + esc(book.author) + ' · ' + esc(book.publisher) + ' · 독서 수준 <b>' + esc(F.levelFor(S, cfg, 'reading')) + '</b></p>' +
      (done ? '<div class="row" style="margin-top:9px"><span class="stamp">✓ 읽기 완료 · ' + esc(F.fmtDate(String(r.completedAt).slice(0, 10))) + '</span></div>' : '') +
      '</div>';

    if (!done && rDay === readingProgressDay() && !rd.all) {
      html += '<div class="note-box" style="margin-bottom:10px">📌 ① 책·페이지 확인 → ② 어려운 단어 → ③ 질문 2개 → ④ 한 문장 → ⑤ 읽기 완료 버튼까지 하면 다음 분량이 열려요.</div>';
    }

    // ① 책·페이지 확인
    html += '<div class="step' + (rd.book ? ' done' : '') + '">' +
      '<div class="step-head"><span class="num">1</span>책·페이지 확인</div>' +
      '<p class="sub" style="margin:6px 0 8px">『' + esc(book.book) + '』 ' + esc(book.pages) + '을 펼쳤나요?</p>' +
      '<button class="btn small' + (rd.book ? ' good' : ' ghost') + '" data-act="read-book">' + (rd.book ? '확인했어요 ✓' : '책 펼쳤어요 ✓') + '</button>' +
      '</div>';

    // ② 어려운 단어
    html += '<div class="step' + (rd.vocab ? ' done' : '') + '">' +
      '<div class="step-head"><span class="num">2</span>어려운 단어 확인 (' + book.words.length + '개)</div>' +
      book.words.map(function (w) {
        var on = !!r.checked['w:' + w.word];
        return '<div class="vocab-row"><div class="grow"><span class="vw">' + esc(w.word) + '</span><div class="vm">' + esc(w.meaning) + '</div></div>' +
          '<button class="check-circle' + (on ? ' on' : '') + '" data-act="read-word" data-word="' + esc(w.word) + '" aria-label="' + esc(w.word) + ' 확인">✓</button></div>';
      }).join('') +
      '<p class="note" style="margin-top:6px">단어 뜻을 읽고 ✓를 눌러요.</p>' +
      '</div>';

    // ③ 질문 2개
    html += '<div class="step' + (rd.q1 && rd.q2 ? ' done' : '') + '">' +
      '<div class="step-head"><span class="num">3</span>내용 이해 질문 2개</div>' +
      '<div style="margin-top:8px"><label class="sub" style="font-weight:800">Q1. ' + esc(book.questions[0]) + '</label>' +
      '<textarea class="input" data-read="q1" placeholder="오늘 읽은 내용을 바탕으로 써 보세요.">' + esc(r.answers.q1 || '') + '</textarea></div>' +
      '<div style="margin-top:10px"><label class="sub" style="font-weight:800">Q2. ' + esc(book.questions[1]) + '</label>' +
      '<textarea class="input" data-read="q2" placeholder="오늘 읽은 내용을 바탕으로 써 보세요.">' + esc(r.answers.q2 || '') + '</textarea></div>' +
      '</div>';

    // ④ 한 문장 기록
    html += '<div class="step' + (rd.sentence ? ' done' : '') + '">' +
      '<div class="step-head"><span class="num">4</span>기억에 남는 한 문장</div>' +
      '<input class="input" style="margin-top:8px" data-read="sentence" type="text" placeholder="가장 기억에 남는 문장이나 장면 한 줄" value="' + esc(r.sentence || '') + '">' +
      '</div>';

    // ⑤ 읽기 완료
    if (done) {
      var nextDay = planDayList()[planDayList().indexOf(rDay) + 1];
      html += '<div class="card" style="border-color:#CDEBDD;background:#F6FCF9">' +
        '<div class="row"><span class="stamp stamp-pop">✓ 읽기 완료!</span>' + (nextDay ? '<span class="chip photo_submitted">' + esc(F.dayData(S, nextDay).label) + ' 분량 열림 🔓</span>' : '') + '</div>' +
        '<p class="sub" style="margin-top:7px">독서 학습 완료! 사진 제출 탭에서 인증 사진도 남겨 보세요.</p></div>';
    } else {
      var missing = [];
      if (!rd.book) missing.push('책 확인');
      if (!rd.vocab) missing.push('단어 확인');
      if (!rd.q1 || !rd.q2) missing.push('질문 2개 답변');
      if (!rd.sentence) missing.push('한 문장 기록');
      html += '<div class="card">' +
        '<button class="btn primary block" data-act="read-complete"' + (rd.all ? '' : ' disabled') + '>⑤ 읽기 완료 처리</button>' +
        '<p class="note" id="readCompleteNote" style="margin-top:6px;text-align:center">' + (rd.all ? '준비 완료! 버튼을 누르면 오늘 독서가 완료되고 다음 분량이 열려요.' : '아직 남은 단계: ' + esc(missing.join(', '))) + '</p>' +
        '</div>';
    }
    return html;
  }

  /* ── 사진 제출 ─────────────────────────────────────────── */
  function renderPhotoPanel() {
    var d = dayObj();
    var html = '<div class="card">' +
      '<h2 class="card-title"><span class="dot" style="background:' + S.color + '"></span>숙제 인증 사진 · ' + esc(d.label) + '</h2>' +
      '<p class="sub">과목을 고르고 카메라 촬영이나 갤러리에서 사진을 골라요. 날짜와 과목이 자동으로 기록돼요.</p></div>';

    CFG.SUBJECT_ORDER.forEach(function (sub) {
      var info = CFG.SUBJECTS[sub];
      var pday = (sub === 'reading') ? readingViewDay() : ui.day;
      var ls = F.learnStatus(S, state, pday, sub);
      var p = F.latestPhoto(state, pday, sub);
      var ps = F.photoStatus(S, state, pday, sub);
      html += '<div class="card tight">' +
        '<div class="photo-row" style="border:0;padding:0">' +
        (p ? '<img class="photo-thumb" src="' + p.dataUrl + '" alt="' + esc(info.label) + ' 제출 사진">' : '<div class="photo-thumb empty">' + '📷' + '</div>') +
        '<div class="grow"><div class="row" style="gap:5px"><b style="color:' + info.color + '">' + esc(info.label) + '</b>' + chip(ls) + '</div>' +
        '<div class="row" style="gap:5px;margin-top:5px">' + chip(ps) + '</div>' +
        (p ? '<div class="note" style="margin-top:4px">' + esc(F.fmtDate(p.date)) + ' 제출' + (p.status === 'needs_fix' && p.memo ? ' · 보완 요청: ' + esc(p.memo) : '') + '</div>' : '') +
        '</div>' +
        '<button class="btn tiny" data-act="photo-pick-subject" data-subject="' + sub + '">' + (p ? '재제출' : '사진 고르기') + '</button>' +
        '</div>';
      if (p && p.status === 'needs_fix') {
        html += '<div class="note-box" style="margin-top:8px">보완 요청: ' + esc(p.memo || '다시 확인해 주세요.') + '</div>';
      }
      if (p && p.status === 'photo_submitted') {
        html += '<div class="row" style="margin-top:8px"><button class="btn small primary" data-act="photo-request" data-subject="' + sub + '">부모님 확인 요청 보내기</button></div>';
      }
      if (p && p.status === 'approved') {
        html += '<div class="row" style="margin-top:8px"><span class="stamp">✓ 부모 승인 완료</span></div>';
      }
      if (p && p.status === 'parent_review') {
        html += '<div class="row" style="margin-top:8px"><span class="chip parent_review"><span class="d"></span>부모님 확인을 기다리고 있어요</span></div>';
      }
      html += '</div>';
    });

    // 촬영/선택 폼
    var ps2 = ui.photoSubject || 'english';
    html += '<div class="card">' +
      '<h3 style="font-family:var(--font-title);font-weight:400;font-size:17px;margin:0 0 8px">사진 올리기</h3>' +
      '<div class="row" style="gap:6px;margin-bottom:9px">' + CFG.SUBJECT_ORDER.map(function (sub) {
        var info = CFG.SUBJECTS[sub];
        return '<button class="btn tiny' + (ps2 === sub ? ' primary' : ' ghost') + '" data-act="photo-pick-subject" data-subject="' + sub + '">' + esc(info.label) + '</button>';
      }).join('') + '</div>' +
      '<label class="file-drop" for="photoFile"><div class="fd-icon">📸</div><div class="fd-text">' + esc(CFG.SUBJECTS[ps2].label) + ' 사진 촬영 / 갤러리 선택</div><div class="fd-sub">accept="image/*" · 카메라로 바로 찍을 수 있어요</div>' +
      '<input id="photoFile" type="file" accept="image/*" capture="environment"></label>';
    if (ui.pendingPhoto) {
      html += '<div style="margin-top:10px"><img class="preview-img" src="' + ui.pendingPhoto.dataUrl + '" alt="선택한 사진 미리보기"></div>' +
        '<div class="row" style="margin-top:9px"><button class="btn primary grow" data-act="photo-submit">' + esc(CFG.SUBJECTS[ps2].label) + ' 사진 제출 저장</button>' +
        '<button class="btn ghost small" data-act="photo-cancel">취소</button></div>';
    }
    html += '<div class="note-box" style="margin-top:10px">' + (F.api.configured() && F.api.hasToken()
      ? '백엔드가 연결돼 있어요. 제출 사진은 서버로 전송되어 부모 화면에 실시간으로 나타나요.'
      : F.api.configured()
        ? '서버 주소는 설정됐지만 내 토큰이 없어요. 「🔑 연결 설정」에서 내 토큰을 넣어 주세요.'
        : '이 기기에 안전 저장됨 · 실시간 부모 전송은 백엔드 연결 후 자동 동기화') + '</div>' +
      '</div>';

    // 오늘 제출 현황 요약
    var prog = F.dayProgress(S, state, ui.day);
    html += '<div class="card">' +
      '<h2 class="card-title">오늘 숙제 한눈에</h2>' +
      '<div class="metric-grid" style="--k-deep:' + S.deep + '">' +
      '<div class="metric"><b>' + prog.learned + '/4</b><span>학습 완료</span></div>' +
      '<div class="metric"><b>' + prog.photosSubmitted + '</b><span>사진 제출</span></div>' +
      '<div class="metric"><b>' + prog.approved + '</b><span>부모 승인</span></div>' +
      '</div>' +
      (prog.parentReview ? '<p class="note">부모 확인 대기 ' + prog.parentReview + '건 · 보완 요청 ' + prog.needsFix + '건</p>' : '') +
      '</div>';
    return html;
  }

  /* 사진 압축 (최대 900px, JPEG 0.72) */
  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var maxW = 900;
          var scale = Math.min(1, maxW / img.width, maxW / img.height);
          var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          cb(cv.toDataURL('image/jpeg', 0.72));
        } catch (e) { cb(reader.result); }
      };
      img.onerror = function () { toast('사진을 읽지 못했어요. 다른 사진을 골라 주세요.'); };
      img.src = reader.result;
    };
    reader.onerror = function () { toast('사진을 읽지 못했어요.'); };
    reader.readAsDataURL(file);
  }
  function submitPhoto() {
    if (!ui.pendingPhoto) { toast('먼저 사진을 골라 주세요.'); return; }
    var sub = ui.photoSubject;
    var t = F.todayStr();
    var pday = (sub === 'reading') ? readingViewDay() : ui.day;
    var existing = F.latestPhoto(state, pday, sub);
    var rec;
    if (existing) {
      existing.dataUrl = ui.pendingPhoto.dataUrl;
      existing.submittedAt = F.nowIso();
      existing.status = 'photo_submitted';
      existing.memo = '';
      existing.reviewedAt = '';
      existing.synced = false;
      existing.kind = 'photo';
      rec = existing;
    } else {
      rec = { id: F.uid('ph'), subject: sub, day: pday, date: t, dataUrl: ui.pendingPhoto.dataUrl, submittedAt: F.nowIso(), status: 'photo_submitted', memo: '', reviewedAt: '', synced: false, kind: 'photo' };
      state.photos.push(rec);
    }
    F.logEvent(state, 'photo', sub, pday);
    var ok = save();
    ui.pendingPhoto = null;
    render();
    if (!ok) { toast('저장 공간이 부족해 사진을 저장하지 못했어요.'); return; }
    toast(CFG.SUBJECTS[sub].label + ' 사진을 제출했어요! (사진 제출 완료)');
    if (F.api.configured()) {
      F.api.post('submitPhoto', { studentId: S.id, subject: sub, day: pday, date: t, dataUrl: rec.dataUrl, photoId: rec.id, status: rec.status })
        .then(function (r) {
          if (r && r.ok) { rec.synced = true; save(); }
          else toast('서버 전송에 실패해 이 기기에만 저장됐어요. 연결 설정을 확인해 주세요.');
        })
        .catch(function () {});
    }
  }
  function requestParentReview(sub) {
    var pday = (sub === 'reading') ? readingViewDay() : ui.day;
    var rec = F.latestPhoto(state, pday, sub);
    if (!rec) return;
    rec.status = 'parent_review';
    F.logEvent(state, 'review_request', sub, pday);
    save(); render();
    toast('부모님 확인 대기로 표시했어요.');
    if (F.api.configured()) F.api.post('requestReview', { studentId: S.id, photoId: rec.id, subject: sub, day: pday }).catch(function () {});
  }

  /* ── 헤더/탭 ────────────────────────────────────────────── */
  function renderHeader() {
    var d = dayObj();
    var prog = F.dayProgress(S, state, ui.day);
    var lv = CFG.SUBJECT_ORDER.map(function (sub) {
      return '<span class="lv-badge" style="--dot:' + subjColor(sub) + '"><i></i>' + CFG.SUBJECTS[sub].label + ' ' + esc(F.levelFor(S, cfg, sub)) + '</span>';
    }).join('');
    var h = '<div class="topbar">' + mascotSVG('mini-mascot') +
      '<div class="brand">우리 가족 학습센터<small>Family Learning Center</small></div><div class="spacer"></div>' +
      '<a class="pill-link" href="../index.html">안내</a></div>';
    h += '<section class="hero">' + mascotSVG('mascot') +
      '<div class="who"><div class="kicker">오늘도 반짝반짝! 내 학습 놀이터</div>' +
      '<h1>' + esc(S.name) + '</h1>' +
      '<div class="grade"><b>' + esc(F.gradeText(S, cfg)) + '</b></div>' +
      '<div class="lv-row">' + lv + '</div></div></section>';

    var listDay = (ui.tab === 'reading') ? readingViewDay() : ui.day;
    var dayTabs = planDayList().map(function (dn) {
      var dd = F.dayData(S, dn);
      return '<button class="day-tab' + (dn === listDay ? ' on' : '') + '" data-act="set-day" data-day="' + dn + '">' + esc(dd.label) + '</button>';
    }).join('');
    h += '<div class="today-strip"><div><div class="today-date">' + esc(F.fmtDate(F.todayStr())) + '</div>' +
      '<div>오늘 학습 완료 ' + prog.learned + '/4 · 사진 제출 ' + prog.photosSubmitted + ' · 부모 승인 ' + prog.approved + '</div></div>' +
      '<div class="day-tabs">' + dayTabs + '</div></div>';

    h += '<div class="subject-tabs">';
    CFG.SUBJECT_ORDER.forEach(function (sub) {
      var info = CFG.SUBJECTS[sub];
      var ls = F.learnStatus(S, state, (sub === 'reading') ? readingViewDay() : ui.day, sub);
      var ps = F.photoStatus(S, state, (sub === 'reading') ? readingViewDay() : ui.day, sub);
      var st = ls === 'learned' ? (ps === 'approved' ? '승인 ✓' : ps === 'parent_review' ? '확인 대기' : ps === 'photo_submitted' ? '사진 제출' : ps === 'needs_fix' ? '보완 요청' : '학습 완료') : (ls === 'in_progress' ? '진행 중' : '학습 전');
      h += '<button class="subject-tab' + (ui.tab === sub ? ' on' : '') + '" data-act="set-tab" data-tab="' + sub + '" style="--sub-color:' + info.color + ';--sub-soft:' + info.soft + ';--sub-deep:' + info.deep + '">' +
        '<span class="st-dot"></span>' + (ls === 'learned' ? '<span class="st-check">✓</span>' : '') +
        subjectIcon(sub) + '<span class="st-name">' + esc(info.label) + '</span><span class="st-state">' + esc(st) + '</span></button>';
    });
    h += '</div>';
    return h;
  }
  function renderTabsExtra() {
    var html = '<div class="subject-tabs" style="grid-template-columns:1fr 1fr 1fr">' +
      '<button class="subject-tab' + (ui.tab === 'photo' ? ' on' : '') + '" data-act="set-tab" data-tab="photo" style="--sub-color:' + S.color + ';--sub-soft:' + S.soft + ';--sub-deep:' + S.deep + ';min-height:58px">' +
      '<span class="st-name">📷 사진 제출</span><span class="st-state">숙제 인증</span></button>' +
      '<button class="subject-tab' + (ui.tab === 'setup' ? ' on' : '') + '" data-act="set-tab" data-tab="setup" style="--sub-color:#3F9E80;--sub-soft:#E4F5EE;--sub-deep:#2A7A61;min-height:58px">' +
      '<span class="st-name">🔑 연결 설정</span><span class="st-state">' + (F.api.configured() && F.api.hasToken() ? '연결됨' : '서버 동기화') + '</span></button>' +
      '<button class="subject-tab" data-act="backup" style="--sub-color:#6E5540;--sub-soft:#F5EBDD;--sub-deep:#4E3A2B;min-height:58px">' +
      '<span class="st-name">⬇ 내 기록 백업</span><span class="st-state">JSON 내보내기</span></button>' +
      '</div>';
    return html;
  }

  /* ── 기기 1회 연결 설정 (주소 + 내 학생 토큰 → localStorage에만 저장) ── */
  function renderSetupPanel() {
    var url = F.api.url();
    var hasTok = F.api.hasToken();
    var msgCls = ui.setupMsgKind === 'ok' ? 'fb ok' : (ui.setupMsgKind === 'info' ? 'note-box' : 'fb no');
    var html = '<div class="card">' +
      '<h2 class="card-title"><span class="dot" style="background:#3F9E80"></span>서버 연결 설정</h2>' +
      '<p class="sub">부모님이 알려 준 <b>웹 앱 주소(/exec)</b>와 <b>내 토큰</b>을 이 기기에 한 번만 넣으면, 제출한 사진이 서버로 전송돼요. 토큰은 이 기기의 저장공간(localStorage)에만 남고 GitHub·코드에는 올라가지 않아요.</p>' +
      '<div class="status-row" style="margin-top:10px">' +
      (url ? '<span class="chip approved"><span class="d"></span>주소 설정됨</span>' : '<span class="chip">주소 없음</span>') +
      (hasTok ? '<span class="chip approved"><span class="d"></span>내 토큰 저장됨 ' + esc(F.api.tokenHint()) + '</span>' : '<span class="chip">토큰 없음</span>') +
      '</div>' +
      '<div style="margin-top:10px"><label class="sub" style="font-weight:800">웹 앱 주소 (/exec)</label>' +
      '<input class="input" id="flcApiUrl" type="url" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(url) + '"></div>' +
      '<div style="margin-top:8px"><label class="sub" style="font-weight:800">내 학생 토큰</label>' +
      '<input class="input" id="flcStudentToken" type="password" autocomplete="off" placeholder="' + (hasTok ? '저장됨 ' + esc(F.api.tokenHint()) + ' · 바꿀 때만 새로 입력' : '부모님이 준 내 토큰을 붙여넣기') + '"></div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn primary small" data-act="setup-save">저장</button>' +
      '<button class="btn small" data-act="setup-check">연결 확인</button>' +
      '<button class="btn ghost small" data-act="setup-clear">지우기</button></div>' +
      (ui.setupMsg ? '<div class="' + msgCls + '" style="margin-top:10px">' + esc(ui.setupMsg) + '</div>' : '') +
      '<p class="note" style="margin-top:10px">기기 설정을 지우면 이 기기 저장 모드(localStorage)로 돌아가요. 쓰던 학습 기록·사진은 그대로 남아 있어요.</p>' +
      '</div>';
    return html;
  }
  function readSetupInputs() {
    var a = document.getElementById('flcApiUrl');
    var b = document.getElementById('flcStudentToken');
    return { url: a ? a.value.trim() : '', tok: b ? b.value.trim() : '' };
  }
  function saveSetup(silent) {
    var v = readSetupInputs();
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
      else if (F.api.configured()) { ui.setupMsg = '주소를 저장했어요. 내 학생 토큰도 넣어 주세요.'; ui.setupMsgKind = 'info'; }
      else { ui.setupMsg = '주소가 비어 있어 이 기기 저장 모드로 동작해요.'; ui.setupMsgKind = 'info'; }
    }
    render();
  }
  function checkSetup() {
    var v = readSetupInputs();
    if (v.url || v.tok) {
      if (v.url && !/^https:\/\//i.test(v.url)) { ui.setupMsg = '웹 앱 주소는 https:// 로 시작하는 /exec 주소예요.'; ui.setupMsgKind = 'no'; render(); return; }
      F.api.setUrl(v.url);
      if (v.tok) F.api.setToken(v.tok);
    }
    if (!F.api.configured()) { ui.setupMsg = '웹 앱 주소가 없어 확인할 수 없어요. 먼저 주소를 넣어 주세요.'; ui.setupMsgKind = 'no'; render(); return; }
    ui.setupMsg = '연결을 확인하고 있어요…'; ui.setupMsgKind = 'info';
    render();
    F.api.check().then(function (r) {
      if (r && r.ok && r.list && r.list.role === 'student' && r.list.studentId === S.id) {
        ui.setupMsg = '연결 확인 완료! 서버 응답이 정상이고 내 토큰으로 접속됐어요. 내 제출 사진 ' + (r.list.count || 0) + '건.';
        ui.setupMsgKind = 'ok';
      } else if (r && r.ok && r.list && r.list.role === 'student') {
        ui.setupMsg = '이 페이지(' + S.name + ')가 아닌 다른 학생의 토큰이에요. 내 토큰을 넣어 주세요.';
        ui.setupMsgKind = 'no';
      } else if (r && r.ok && r.list && r.list.role === 'parent') {
        ui.setupMsg = '부모 토큰이에요. 학생 페이지에는 그 학생의 토큰을 넣어 주세요.';
        ui.setupMsgKind = 'no';
      } else if (r && r.ok && r.token === 'missing') {
        ui.setupMsg = '서버 연결은 됐어요. 이제 내 학생 토큰을 넣어 주세요.';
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
  function clearSetup() {
    F.api.setUrl(''); F.api.setToken('');
    ui.setupMsg = F.api.configured() ? '이 기기 설정을 지웠어요. 기본 주소(config.js)로 동작해요.' : '이 기기의 서버 주소와 토큰을 지웠어요. 이제 이 기기 저장 모드로 동작해요.';
    ui.setupMsgKind = 'info';
    render();
  }
  function renderFooter() {
    return '<div class="footer">우리 가족 학습센터 v1 · ' + esc(S.name) + ' 전용 페이지<br>' +
      (F.api.configured() ? (F.api.hasToken() ? '서버 동기화 연결됨' : '서버 주소 설정됨 · 연결 설정에서 내 토큰을 넣으면 전송돼요') : '이 기기(localStorage)에만 저장 · 실시간 부모 전송은 백엔드 연결 후 자동 동기화') + '</div>';
  }

  /* ── 렌더 ───────────────────────────────────────────────── */
  function render() {
    var d = dayObj();
    if (!d) { root.innerHTML = '<div class="card">오늘 분량 정보를 찾을 수 없어요.</div>'; return; }
    var html = renderHeader() + renderTabsExtra();
    html += '<div class="panel">';
    if (ui.tab === 'english') html += renderEnglish();
    else if (ui.tab === 'chinese') html += renderChinese();
    else if (ui.tab === 'math') html += renderMath();
    else if (ui.tab === 'reading') html += renderReading();
    else if (ui.tab === 'photo') html += renderPhotoPanel();
    else if (ui.tab === 'setup') html += renderSetupPanel();
    html += '</div>';
    html += renderSimilarModal();
    html += renderFooter();
    root.innerHTML = html;

    if (ui.tab === 'chinese') initTraceCanvas();
    if (ui.tab === 'math' && ui.hw.open) initHandwritingCanvas();
    var wi = document.getElementById('enWriteInput');
    if (wi && !ui.enQuiz.locked) { try { wi.focus(); } catch (e) {} }
  }

  /* ── 이벤트 (위임) ──────────────────────────────────────── */
  /* 기호 버튼을 눌러도 입력칸 포커스·커서가 유지되도록 mousedown 기본 동작을 막는다 */
  root.addEventListener('mousedown', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.sym-btn') : null;
    if (b) ev.preventDefault();
  });
  root.addEventListener('keyup', function (ev) { trackCaret(ev.target); });
  root.addEventListener('focusout', function (ev) { trackCaret(ev.target); });
  var hwResizeTm = null;
  window.addEventListener('resize', function () {
    clearTimeout(hwResizeTm);
    hwResizeTm = setTimeout(function () {
      if (ui.tab === 'math' && ui.hw.open && document.getElementById('hwCanvas')) initHandwritingCanvas();
    }, 160);
  });

  root.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]');
    if (!t) return;
    if (isMathField(ev.target)) trackCaret(ev.target);
    var act = t.getAttribute('data-act');
    var word = t.getAttribute('data-word');
    var key = t.getAttribute('data-key');
    var id = t.getAttribute('data-id');

    switch (act) {
      case 'set-tab': ui.tab = t.getAttribute('data-tab'); if (ui.tab === 'reading') ui.readingDay = readingProgressDay(); render(); break;
      case 'set-day': ui.day = Number(t.getAttribute('data-day')); ui.readingDay = ui.day; ui.enQuiz = null; ui.zhQuiz = null; ui.zhLesson = null; ui.zhTraceIdx = 0; ui.similar = null; render(); break;

      /* 영어 */
      case 'en-speak': speak(word, 'en-US'); break;
      case 'en-reveal': ui.revealed[word] = !ui.revealed[word]; render(); break;
      case 'en-example': ui.examples[word] = !ui.examples[word]; render(); break;
      case 'en-study': studyWord(word); break;
      case 'en-quiz-mc': makeEnQuiz('mc'); break;
      case 'en-quiz-write': makeEnQuiz('write'); break;
      case 'en-review-start': makeEnReviewQuiz(); break;
      case 'en-opt': answerEnQuiz(Number(t.getAttribute('data-i'))); break;
      case 'en-write-submit': {
        var inp = document.getElementById('enWriteInput');
        answerEnQuiz(inp ? inp.value : '');
        break;
      }
      case 'en-next': nextEnQuiz(); break;
      case 'en-quiz-close': ui.enQuiz = null; render(); break;

      /* 중국어 */
      case 'zh-play': { var c = zhCard(id); if (c) playAudio(c.audio); break; }
      case 'zh-zplay': { var c2 = zhCard(id); if (c2) playAudio(c2.audio); break; }
      case 'zh-speak': { var c3 = zhCard(id); if (c3) speak(c3.say || c3.zh, 'zh-CN'); break; }
      case 'zh-hun': ui.zhCardShown[id] = !ui.zhCardShown[id]; render(); break;
      case 'zh-seen': {
        var ls = ensureChineseLesson(zhDayNum());
        if (ls.cardsSeen.indexOf(id) < 0) ls.cardsSeen.push(id);
        checkChineseLearned(zhDayNum());
        save(); render();
        break;
      }
      case 'zh-quiz-start': startZhQuiz(); break;
      case 'zh-opt': answerZhQuiz(Number(t.getAttribute('data-i'))); break;
      case 'zh-next': nextZhQuiz(); break;
      case 'zh-quiz-close': ui.zhQuiz = null; render(); break;
      case 'zh-quiz-again': startZhQuiz(); break;
      case 'zh-qplay': playAudio(t.getAttribute('data-audio')); break;
      case 'zh-know': {
        var known = t.getAttribute('data-known') === '1';
        F.zhTouch(state, id, known, true);
        F.logEvent(state, 'review', 'chinese', ui.day, { cardId: id, known: known });
        save(); render();
        toast(known ? '알겠어요! 다음 복습 날짜를 다시 잡았어요.' : '헷갈려요는 오늘 다시 복습 목록에 남겨 둘게요.');
        break;
      }
      case 'zh-trace-prev': ui.zhTraceIdx = Math.max(0, ui.zhTraceIdx - 1); render(); break;
      case 'zh-trace-next': ui.zhTraceIdx = ui.zhTraceIdx + 1; render(); break;
      case 'zh-trace-clear': { var cv = document.getElementById('traceCanvas'); if (cv && cv._clear) cv._clear(); break; }
      case 'zh-trace-done': {
        var ch = t.getAttribute('data-char');
        var ls2 = ensureChineseLesson(zhDayNum());
        if (ls2.traced.indexOf(ch) < 0) ls2.traced.push(ch);
        var newly = checkChineseLearned(zhDayNum());
        save(); render();
        if (newly) toast('중국어 학습 완료! 🎉');
        else toast('「' + ch + '」 따라 쓰기 기록 완료!');
        break;
      }

      /* 수학 */
      case 'math-sym': insertMathSym(t); break;
      case 'hw-toggle': ui.hw.open = !ui.hw.open; ui.hwMsg = ''; render(); break;
      case 'hw-tool': ui.hw.tool = (t.getAttribute('data-tool') === 'eraser') ? 'eraser' : 'pen'; render(); break;
      case 'hw-undo': {
        var hwP = hwPage();
        if (!hwP.strokes.length) break;
        hwP.strokes.pop();
        if (ui.hwPreview && !hwHasInk(hwDoc())) ui.hwPreview = null;
        save(); render();
        break;
      }
      case 'hw-clear': {
        var hwP2 = hwPage();
        if (hwP2.strokes.length) hwP2.strokes = [];
        if (ui.hwPreview && !hwHasInk(hwDoc())) ui.hwPreview = null;
        save(); render();
        toast('이 페이지를 지웠어요.');
        break;
      }
      case 'hw-add-page': {
        var hwD = hwDoc();
        if (hwD.pages.length >= HW_MAX_PAGES) break;
        hwD.pages.push({ h: HW_BASE_H, strokes: [] });
        hwD.idx = hwD.pages.length - 1;
        save(); render();
        break;
      }
      case 'hw-grow': {
        var hwP3 = hwPage();
        if (hwP3.h >= HW_MAX_H) break;
        hwP3.h = Math.min(HW_MAX_H, hwP3.h + HW_GROW);
        save(); render();
        break;
      }
      case 'hw-prev': {
        var hwD2 = hwDoc();
        if (hwD2.idx > 0) { hwD2.idx--; save(); render(); }
        break;
      }
      case 'hw-next': {
        var hwD3 = hwDoc();
        if (hwD3.idx < hwD3.pages.length - 1) { hwD3.idx++; save(); render(); }
        break;
      }
      case 'hw-submit': submitHandwriting(); break;
      case 'hw-download': {
        var hwD4 = hwDoc();
        var du = composeHandwriting(hwD4) || (ui.hwPreview && ui.hwPreview.dataUrl) || '';
        if (!du) { toast('먼저 그림판에 풀이를 써 주세요.'); break; }
        var ext = du.indexOf('data:image/webp') === 0 ? 'webp' : (du.indexOf('data:image/png') === 0 ? 'png' : 'jpg');
        var fn = '수학손글씨_' + S.name + '_' + F.todayStr() + '.' + ext;
        toast(downloadDataUrl(fn, du) ? '손글씨 이미지를 내려받았어요.' : '이미지를 내려받지 못했어요.');
        break;
      }
      case 'math-hint': ui.hintOpen[key] = !ui.hintOpen[key]; if (!ui.hintOpen[key]) ui.solOpen[key] = false; render(); break;
      case 'math-sol': if (ui.hintOpen[key]) ui.solOpen[key] = !ui.solOpen[key]; render(); break;
      case 'math-grade': gradeMath(key, false); break;
      case 'math-retry': retryMath(key); break;
      case 'math-retry-row': retryMath(key); break;
      case 'math-similar': ui.similar = { key: key, hint: false }; ui.mathFb['sim_' + key] = null; render(); break;
      case 'sim-hint': ui.similar.hint = true; render(); break;
      case 'sim-grade': gradeMath(key, true); break;
      case 'sim-again': delete ui.mathFb['sim_' + key]; ui.mathDraft['sim_' + key] = ''; ui.similar.hint = false; render(); break;
      case 'close-similar': if (t.getAttribute('data-backdrop') === '1' && t !== ev.target) break; ui.similar = null; render(); break;

      /* 독서 */
      case 'read-book': { var r = ensureReadingDay(readingViewDay()); r.checked.book = !r.checked.book; save(); render(); break; }
      case 'read-word': {
        var r2 = ensureReadingDay(readingViewDay());
        var k = 'w:' + word;
        r2.checked[k] = !r2.checked[k];
        save(); render();
        break;
      }
      case 'read-complete': {
        var rvDay = readingViewDay();
        var r3 = ensureReadingDay(rvDay);
        if (!readingReady(rvDay).all) { toast('아직 남은 단계가 있어요.'); break; }
        r3.completedAt = F.nowIso();
        F.logEvent(state, 'learned', 'reading', rvDay);
        save();
        var nums = planDayList();
        var nx = nums[nums.indexOf(rvDay) + 1];
        ui.readingDay = readingProgressDay();   // 완료해야만 다음 분량으로 이동
        render();
        toast(nx ? '독서 완료! ' + F.dayData(S, nx).label + ' 분량이 열렸어요 🔓' : '독서 완료! 🎉');
        break;
      }
      case 'read-goto': ui.day = Number(t.getAttribute('data-day')); ui.readingDay = ui.day; render(); break;

      /* 사진 */
      case 'photo-pick-subject': ui.photoSubject = t.getAttribute('data-subject'); render(); setTimeout(function () { var el = document.getElementById('photoFile'); if (el) { try { el.focus(); } catch (e) {} } }, 30); break;
      case 'photo-cancel': ui.pendingPhoto = null; render(); break;
      case 'photo-submit': submitPhoto(); break;
      case 'photo-request': requestParentReview(t.getAttribute('data-subject')); break;

      /* 연결 설정 */
      case 'setup-save': saveSetup(false); break;
      case 'setup-check': checkSetup(); break;
      case 'setup-clear': clearSetup(); break;

      /* 백업 */
      case 'backup': {
        var ok = F.downloadJSON('learning_' + S.id + '_backup_' + F.todayStr() + '.json', F.exportStudent(S, state));
        toast(ok ? '내 기록을 JSON 파일로 내보냈어요.' : '백업 파일을 만들지 못했어요.');
        break;
      }
    }
  });

  root.addEventListener('input', function (ev) {
    var el = ev.target;
    trackCaret(el);
    if (el.id === 'enWriteInput' && ui.enQuiz) { ui.enQuiz.typed = el.value; return; }
    if (el.id === 'simIn' && ui.similar) { ui.mathDraft['sim_' + ui.similar.key] = el.value; return; }
    var mk = el.getAttribute && el.getAttribute('data-math');
    if (mk) { ui.mathDraft[mk] = el.value; return; }
    var mp = el.getAttribute && el.getAttribute('data-mathproc');
    if (mp) { ui.mathProc[mp] = el.value; return; }
    var rd = el.getAttribute && el.getAttribute('data-read');
    if (rd) {
      var r = ensureReadingDay(readingViewDay());
      if (rd === 'sentence') r.sentence = el.value; else { r.answers[rd] = el.value; }
      refreshReadingUI();
      clearTimeout(ui._readSave);
      ui._readSave = setTimeout(function () { save(); }, 400);
      return;
    }
  });
  root.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.id === 'zhLessonSel') {
      ui.zhLesson = Number(el.value); ui.zhQuiz = null; ui.zhTraceIdx = 0; ui.zhCardShown = {}; render();
      return;
    }
    if (el.id === 'photoFile') {
      var file = el.files && el.files[0];
      if (!file) return;
      compressImage(file, function (dataUrl) {
        ui.pendingPhoto = { dataUrl: dataUrl, name: file.name };
        render();
      });
      return;
    }
    var rd = el.getAttribute && el.getAttribute('data-read');
    if (rd) {
      var r = ensureReadingDay(readingViewDay());
      if (rd === 'sentence') r.sentence = el.value; else r.answers[rd] = el.value;
      refreshReadingUI();
      save();
    }
  });
  root.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'enWriteInput' && ui.enQuiz && !ui.enQuiz.locked) {
      ev.preventDefault();
      answerEnQuiz(ev.target.value);
    }
    if (ev.key === 'Enter' && ev.target && ev.target.getAttribute && ev.target.getAttribute('data-math') && !ev.isComposing) {
      ev.preventDefault();
      gradeMath(ev.target.getAttribute('data-math'), false);
    }
  });

  render();
})();

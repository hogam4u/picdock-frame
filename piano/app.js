/* AI 피아노 선생님 — 앱 로직
 * 저장소(localStorage/sessionStorage/IndexedDB/쿠키)를 전혀 사용하지 않습니다.
 * 모든 상태는 메모리에만 있고, 곡을 바꾸거나 새로고침하면 사라집니다.
 */
(function () {
  'use strict';

  var S = window.PianoSongs;
  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------ *
   *  기본 상수/상태
   * ------------------------------------------------------------------ */
  var KB_LOW = 48;   // C3
  var KB_HIGH = 84;  // C6
  var WHITE_PCS = [0, 2, 4, 5, 7, 9, 11];
  var BLACK_PCS = [1, 3, 6, 8, 10];
  var FINGER_NAMES = ['', '엄지', '검지', '중지', '약지', '새끼'];

  var MODES = [
    { id: 'learn', label: '계이름 배우기' },
    { id: 'right', label: '오른손 연습' },
    { id: 'left', label: '왼손 연습' },
    { id: 'both', label: '양손 연습' },
    { id: 'perform', label: '실제 곡 연주' }
  ];
  var SPEEDS = [
    { id: 'slow', label: '천천히 배우기', factor: 0.6 },
    { id: 'normal', label: '일반 연습', factor: 0.8 },
    { id: 'original', label: '원곡 연주', factor: 1.0 }
  ];
  var QUICK_QUESTIONS = [
    { label: '이 음표는 무슨 음이야?', intent: 'whatNote' },
    { label: '어디를 눌러야 해?', intent: 'wherePress' },
    { label: '손가락은 몇 번을 사용해?', intent: 'finger' },
    { label: '오른손은 어디에 놓아야 해?', intent: 'rightHand' },
    { label: '왼손은 어떻게 연주해?', intent: 'leftHand' },
    { label: '다시 천천히 알려줘.', intent: 'slowAgain' },
    { label: '이 부분이 너무 어려워.', intent: 'tooHard' },
    { label: '다음 음을 알려줘.', intent: 'nextNote' }
  ];

  var state = {
    view: 'home',
    song: null,
    steps: [],
    mode: 'right',
    speed: 'normal',
    stepIndex: 0,
    satisfied: {},     // 'hand:midi' -> true
    stats: null,
    finished: false,
    perf: null,
    ai: [],
    labelMode: 'solfege',
    home: { genre: '전체', query: '', beginner: false },
    builder: { hand: 'R', items: [] }
  };

  function newStats() {
    return { correct: 0, wrong: 0, wrongMeasures: {} };
  }
  state.stats = newStats();

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isBlack(midi) { return BLACK_PCS.indexOf(((midi % 12) + 12) % 12) !== -1; }
  function handLabel(hand) { return hand === 'R' ? '오른손' : '왼손'; }
  function fingerName(f) { return FINGER_NAMES[f] || ''; }
  function noteKey(n) { return n.hand + ':' + n.midi; }
  function modeLabel(id) { for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i].label; return id; }
  function speedDef(id) { for (var i = 0; i < SPEEDS.length; i++) if (SPEEDS[i].id === id) return SPEEDS[i]; return SPEEDS[1]; }

  /* ------------------------------------------------------------------ *
   *  Web Audio — 피아노 합성 / 메트로놈
   * ------------------------------------------------------------------ */
  var audioCtx = null;
  var activeVoices = {};

  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (e) { return null; }
    }
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
    return audioCtx;
  }

  function releaseVoice(midi, rel) {
    rel = rel === undefined ? 0.12 : rel;
    var ctx = audioCtx;
    var v = activeVoices[midi];
    if (!ctx || !v) return;
    delete activeVoices[midi];
    try {
      var now = ctx.currentTime;
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(Math.max(0.0001, v.gain.gain.value), now);
      v.gain.gain.exponentialRampToValueAtTime(0.0006, now + rel);
      for (var i = 0; i < v.oscs.length; i++) {
        try { v.oscs[i].stop(now + rel + 0.03); } catch (e2) {}
      }
    } catch (e3) {}
  }

  function releaseAllVoices() {
    var keys = Object.keys(activeVoices);
    for (var i = 0; i < keys.length; i++) releaseVoice(parseInt(keys[i], 10), 0.08);
  }

  function pianoNoteOn(midi, opts) {
    opts = opts || {};
    var ctx = ensureAudio();
    if (!ctx) return;
    if (activeVoices[midi]) releaseVoice(midi, 0.04);

    var f = S.freq(midi);
    var now = ctx.currentTime;

    var voiceGain = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5200, 1600 + f * 2.4), now);
    filter.Q.setValueAtTime(0.5, now);

    var partials = [[1, 0.6], [2, 0.24], [3, 0.12], [4, 0.06], [5, 0.035], [6, 0.02], [8, 0.012]];
    var oscs = [];
    for (var i = 0; i < partials.length; i++) {
      var mult = partials[i][0], amp = partials[i][1];
      var osc = ctx.createOscillator();
      osc.type = mult === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f * mult, now);
      var g = ctx.createGain();
      g.gain.setValueAtTime(amp, now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      oscs.push(osc);
    }
    filter.connect(voiceGain);
    voiceGain.connect(ctx.destination);

    var hold = opts.dur ? Math.max(0.28, opts.dur) : 1.0;
    var peak = 0.72;
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    voiceGain.gain.exponentialRampToValueAtTime(peak * 0.46, now + 0.16);
    voiceGain.gain.exponentialRampToValueAtTime(peak * 0.27, now + hold);
    voiceGain.gain.exponentialRampToValueAtTime(0.0006, now + hold + 0.45);
    for (var k = 0; k < oscs.length; k++) {
      try { oscs[k].stop(now + hold + 0.5); } catch (e) {}
    }
    var voice = { gain: voiceGain, oscs: oscs };
    activeVoices[midi] = voice;
    oscs[0].onended = function () {
      if (activeVoices[midi] === voice) delete activeVoices[midi];
    };
  }

  function scheduleClick(delaySec, accent) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime + Math.max(0, delaySec);
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(accent ? 1320 : 880, t);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.2 : 0.1, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.07);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.09);
  }

  /* ------------------------------------------------------------------ *
   *  가상 건반
   * ------------------------------------------------------------------ */
  var kbBuilt = false;

  function buildKeyboard() {
    if (kbBuilt) return;
    var kb = $('keyboard');
    kb.innerHTML = '';
    var totalWhites = 0;
    for (var m = KB_LOW; m <= KB_HIGH; m++) if (!isBlack(m)) totalWhites++;
    var whiteIdx = 0;
    for (var midi = KB_LOW; midi <= KB_HIGH; midi++) {
      var name = S.midiToNote(midi);
      var sol = S.solfege(midi);
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.midi = String(midi);
      b.setAttribute('aria-label', sol + ' ' + name);
      if (!isBlack(midi)) {
        b.className = 'key white' + (midi === 60 ? ' mc-tag' : '');
        b.innerHTML = '<span class="lab-sol">' + sol + '</span><span class="lab-nm">' + name + '</span>';
        kb.appendChild(b);
        whiteIdx++;
      } else {
        b.className = 'key black';
        b.style.left = (whiteIdx / totalWhites * 100) + '%';
        b.style.width = (0.62 / totalWhites * 100) + '%';
        b.innerHTML = '<span class="lab-sol">' + sol + '</span><span class="lab-nm">' + name + '</span>';
        kb.appendChild(b);
      }
    }
    kb.classList.add('mode-solfege');
    kbBuilt = true;

    var pressed = {};
    kb.addEventListener('pointerdown', function (e) {
      var keyEl = e.target.closest ? e.target.closest('.key') : null;
      if (!keyEl) return;
      e.preventDefault();
      var midi = parseInt(keyEl.dataset.midi, 10);
      pressed[e.pointerId] = midi;
      keyEl.classList.add('pressed');
      try { keyEl.setPointerCapture && keyEl.setPointerCapture(e.pointerId); } catch (err) {}
      pressKey(midi, 'virtual');
    });
    function endPointer(e) {
      var midi = pressed[e.pointerId];
      if (midi === undefined) return;
      delete pressed[e.pointerId];
      var keyEl = kb.querySelector('.key[data-midi="' + midi + '"]');
      if (keyEl) keyEl.classList.remove('pressed');
      releaseVoice(midi, 0.16);
    }
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
  }

  function keyEl(midi) { return $('keyboard').querySelector('.key[data-midi="' + midi + '"]'); }

  function highlightPressed(midi, on) {
    var k = keyEl(midi);
    if (k) k.classList.toggle('pressed', !!on);
  }

  function scrollKeyboardTo(midi, center) {
    var wrap = $('kb-scroll');
    var k = keyEl(midi);
    if (!k) return;
    var wr = wrap.getBoundingClientRect();
    var kr = k.getBoundingClientRect();
    var delta = kr.left - wr.left - (wrap.clientWidth / 2) + kr.width / 2;
    wrap.scrollLeft = Math.max(0, wrap.scrollLeft + delta);
  }

  function updateLabelMode() {
    var kb = $('keyboard');
    kb.classList.toggle('mode-solfege', state.labelMode === 'solfege');
    kb.classList.toggle('mode-name', state.labelMode === 'name');
    $('btn-label-toggle').textContent = '건반 표시: ' + (state.labelMode === 'solfege' ? '계이름' : '음이름');
  }

  /* ------------------------------------------------------------------ *
   *  손 일러스트 SVG
   * ------------------------------------------------------------------ */
  var HAND_FINGERS = [
    { n: 1, x: 38, y: 88, w: 22, h: 62, rot: 'rotate(-32 60 140)' },
    { n: 2, x: 62, y: 32, w: 21, h: 88, rot: '' },
    { n: 3, x: 88, y: 20, w: 21, h: 100, rot: '' },
    { n: 4, x: 114, y: 30, w: 21, h: 90, rot: '' },
    { n: 5, x: 140, y: 46, w: 20, h: 76, rot: '' }
  ];

  function rotPoint(px, py, cx, cy, deg) {
    var a = deg * Math.PI / 180;
    var dx = px - cx, dy = py - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function buildHandSvg(hand) {
    var W = 220;
    var mirror = hand === 'L' ? 'translate(220 0) scale(-1 1)' : '';
    var out = '';
    out += '<svg class="hand-svg" viewBox="0 0 220 182" role="img" aria-label="' + (hand === 'R' ? '오른손' : '왼손') + ' 손가락 번호 그림">';
    // 손가락 (아래→위 순서로 그림, 손바닥이 밑동을 덮음)
    for (var i = 0; i < HAND_FINGERS.length; i++) {
      var f = HAND_FINGERS[i];
      var rot = f.rot;
      var tipX = f.x + f.w / 2, tipY = f.y + 15, lx = tipX, ly = tipY;
      if (rot) {
        var m = /rotate\((-?[\d.]+) ([\d.]+) ([\d.]+)\)/.exec(rot);
        var rr = rotPoint(tipX, tipY, parseFloat(m[2]), parseFloat(m[3]), parseFloat(m[1]));
        lx = rr[0]; ly = rr[1];
      }
      if (hand === 'L') lx = W - lx;
      out += '<g class="finger" id="finger-' + hand + '-' + f.n + '">';
      out += '<g transform="' + mirror + '">';
      if (rot) out += '<g transform="' + rot + '">';
      out += '<rect x="' + f.x + '" y="' + f.y + '" width="' + f.w + '" height="' + f.h + '" rx="' + (f.w / 2) + '"/>';
      if (rot) out += '</g>';
      out += '</g>';
      out += '<circle class="fnum" cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="11"/>';
      out += '<text class="fnum-text" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + f.n + '</text>';
      out += '</g>';
    }
    // 손바닥 + 손목
    out += '<g transform="' + mirror + '">';
    out += '<rect class="palm" x="50" y="88" width="120" height="72" rx="32"/>';
    out += '<rect class="palm" x="76" y="136" width="68" height="42" rx="18"/>';
    out += '</g>';
    out += '</svg>';
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  곡/모드 → 연습 단계
   * ------------------------------------------------------------------ */
  function buildSteps(song, mode) {
    var ev = song.events.slice();
    ev.sort(function (a, b) { return a.t - b.t || (a.hand === 'R' ? -1 : 1); });
    function single(list) {
      return list.map(function (e) {
        return { t: e.t, dur: e.dur, measure: e.measure, notes: [{ hand: e.hand, note: e.note, midi: e.midi, finger: e.finger, solfege: e.solfege }] };
      });
    }
    var right = ev.filter(function (e) { return e.hand === 'R'; });
    var left = ev.filter(function (e) { return e.hand === 'L'; });
    if (mode === 'learn' || mode === 'right') return single(right);
    if (mode === 'left') return single(left);

    var groups = {};
    var order = [];
    ev.forEach(function (e) {
      var key = String(Math.round(e.t * 1000));
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(e);
    });
    order.sort(function (a, b) { return parseFloat(a) - parseFloat(b); });
    return order.map(function (k) {
      var arr = groups[k].slice().sort(function (a, b) { return a.hand === 'R' ? -1 : 1; });
      return {
        t: arr[0].t,
        dur: Math.max.apply(null, arr.map(function (x) { return x.dur; })),
        measure: arr[0].measure,
        notes: arr.map(function (e) { return { hand: e.hand, note: e.note, midi: e.midi, finger: e.finger, solfege: e.solfege }; })
      };
    });
  }

  function currentStep() { return state.steps[state.stepIndex] || null; }

  function describeNoteShort(n) {
    return handLabel(n.hand) + ' ' + n.finger + '번(' + fingerName(n.finger) + ') → ' + n.solfege + '(' + n.note + ')';
  }
  function describeStepShort(step) {
    if (!step) return '';
    return step.notes.map(describeNoteShort).join(' + ');
  }
  function measureText(m) { return m === 0 ? '못갖춘마디' : m + '마디'; }

  /* ------------------------------------------------------------------ *
   *  연습 시작/초기화/전환
   * ------------------------------------------------------------------ */
  function startSong(song, opts) {
    opts = opts || {};
    stopMic(true);
    stopPerformance();
    releaseAllVoices();
    state.song = song;
    state.mode = opts.mode || 'right';
    state.speed = 'normal';
    buildStepsForMode();
    state.stepIndex = 0;
    state.satisfied = {};
    state.stats = newStats();
    state.finished = false;
    $('summary').hidden = true;
    setFeedback('', '');
    setView('practice');
    $('pr-title').textContent = song.title;
    $('pr-meta').textContent = (song.composer || '') + ' · ' + (song.genre || '') + ' · ' + (song.level || '') +
      ' · ' + song.timeSig + '박자 · ♩=' + song.tempo + ' · ' + (song.isBuiltin ? '내장곡' : '직접 입력');
    renderModeChips();
    renderSpeedChips();
    updateLabelMode();
    resetAiGreeting();
    centerKeyboardToC4(true);
    renderAll();
    if (state.mode === 'perform') startPerformance(0);
  }

  function buildStepsForMode() {
    state.steps = buildSteps(state.song, state.mode);
  }

  function resetFrom(index, keepStats) {
    stopPerformance();
    releaseAllVoices();
    if (!keepStats) state.stats = newStats();
    state.stepIndex = Math.max(0, Math.min(index, Math.max(0, state.steps.length - 1)));
    state.satisfied = {};
    state.finished = false;
    $('summary').hidden = true;
    setFeedback('', '');
    if (state.mode === 'perform') {
      startPerformance(state.stepIndex);
    }
    renderAll();
  }

  function setMode(mode) {
    if (!state.song) return;
    stopPerformance();
    releaseAllVoices();
    state.mode = mode;
    buildStepsForMode();
    state.stepIndex = 0;
    state.satisfied = {};
    state.stats = newStats();
    state.finished = false;
    $('summary').hidden = true;
    setFeedback('', '');
    renderModeChips();
    updateAiGreetingForMode();
    renderAll();
    if (mode === 'perform') startPerformance(0);
  }

  function setSpeed(speed) {
    state.speed = speed;
    renderSpeedChips();
    if (state.mode === 'perform' && state.song) {
      startPerformance(state.stepIndex);
    }
    updateAiState();
  }

  /* ------------------------------------------------------------------ *
   *  입력 처리(가상 건반 · 마이크 · MIDI 공통)
   * ------------------------------------------------------------------ */
  function pressKey(midi, source) {
    ensureAudio();
    pianoNoteOn(midi, { dur: source === 'virtual' ? 0.9 : 1.0 });
    highlightPressed(midi, true);
    if (source !== 'virtual') {
      window.setTimeout(function () { highlightPressed(midi, false); }, 220);
    }
    handleInput(midi, source);
  }

  function handleInput(midi, source) {
    if (state.view !== 'practice' || !state.song) return;
    if (state.mode === 'perform') { handlePerformanceInput(midi); return; }
    if (state.finished) return;
    var step = currentStep();
    if (!step) return;
    var remaining = step.notes.filter(function (n) { return !state.satisfied[noteKey(n)]; });
    var match = null;
    for (var i = 0; i < remaining.length; i++) if (remaining[i].midi === midi) { match = remaining[i]; break; }
    if (match) {
      state.satisfied[noteKey(match)] = true;
      clearWrongHighlight();
      var left = step.notes.filter(function (n) { return !state.satisfied[noteKey(n)]; });
      if (left.length === 0) {
        onStepCorrect();
      } else {
        setFeedback('좋아요! ' + describeNoteShort(match) + ' 잘 눌렀어요. 이어서 ' + left.map(describeNoteShort).join(' + ') + '도 눌러주세요.', 'ok');
        updateHighlights();
        updateAiState();
      }
    } else {
      onWrongInput(midi);
    }
  }

  function onStepCorrect() {
    state.stats.correct++;
    var done = currentStep();
    state.stepIndex++;
    state.satisfied = {};
    if (state.stepIndex >= state.steps.length) { finishPractice(); return; }
    var next = currentStep();
    var msg;
    if (state.mode === 'learn') {
      msg = '맞아요! ' + noteExplanation(done.notes[0]) + ' 다음은 ' + describeStepShort(next) + '예요.';
    } else {
      msg = '좋아요! ' + describeStepShort(done) + ' 잘 눌렀어요. 다음은 ' + describeStepShort(next) + '예요.';
    }
    setFeedback(msg, 'ok');
    renderAll();
  }

  function onWrongInput(midi) {
    var step = currentStep();
    if (!step) return;
    state.stats.wrong++;
    state.stats.wrongMeasures[step.measure] = true;
    var remaining = step.notes.filter(function (n) { return !state.satisfied[noteKey(n)]; });
    var target = null;
    for (var i = 0; i < remaining.length; i++) if (remaining[i].hand === 'R') { target = remaining[i]; break; }
    if (!target) target = remaining[0];
    var pressedSol = S.solfege(midi);
    var msg = '괜찮아요. 지금은 ' + pressedSol + '를 눌렀어요. 이번에는 ' + target.solfege + '를 다시 눌러볼게요.';
    setFeedback(msg, 'bad');
    flashWrongKey(midi);
    updateRepeatWrongButton();
    if (state.mode === 'learn') renderLearnDetail(step, pressedSol);
  }

  var wrongTimer = null;
  function flashWrongKey(midi) {
    clearWrongHighlight();
    var k = keyEl(midi);
    if (!k) return;
    k.classList.add('wrong');
    wrongTimer = window.setTimeout(function () {
      clearWrongHighlight();
    }, 1000);
  }
  function clearWrongHighlight() {
    if (wrongTimer) { window.clearTimeout(wrongTimer); wrongTimer = null; }
    var els = $('keyboard').querySelectorAll('.key.wrong');
    for (var i = 0; i < els.length; i++) els[i].classList.remove('wrong');
  }

  function finishPractice() {
    state.finished = true;
    state.perf = null;
    var s = state.stats;
    var totalPress = s.correct + s.wrong;
    var acc = totalPress ? Math.round(s.correct / totalPress * 100) : 100;
    var wrongMs = Object.keys(s.wrongMeasures).map(Number).sort(function (a, b) { return a - b; });
    var html = '<strong>' + escapeHtml(state.song.title) + ' 완주했어요!</strong><br>' +
      '맞춘 음 ' + s.correct + '개 · 틀린 횟수 ' + s.wrong + '번 · 정확도 ' + acc + '%';
    if (wrongMs.length) {
      html += '<br>다시 볼 마디: ' + wrongMs.map(function (m) { return measureText(m); }).join(', ');
    } else {
      html += '<br>틀린 마디 없이 깔끔하게 완주했어요!';
    }
    $('summary').innerHTML = html;
    $('summary').hidden = false;
    setFeedback('와, 끝까지 해냈어요! 수고했어요.', 'ok');
    renderAll();
    updateRepeatWrongButton();
  }

  /* ------------------------------------------------------------------ *
   *  실제 곡 연주 모드(메트로놈 + 타이밍)
   * ------------------------------------------------------------------ */
  function startPerformance(fromIndex) {
    stopPerformance();
    if (!state.song || !state.steps.length) return;
    fromIndex = fromIndex || 0;
    var song = state.song;
    var sp = speedDef(state.speed);
    var beatMs = song.beatMs / sp.factor;
    var startBeat = state.steps[fromIndex].t;
    var countIn = song.beatsPerMeasure || 4;
    var leadMs = 320;
    state.perf = {
      live: true,
      fromIndex: fromIndex,
      startBeat: startBeat,
      beatMs: beatMs,
      startAt: performance.now() + leadMs + countIn * beatMs,
      countIn: countIn,
      nextTickBeat: Math.ceil(startBeat - countIn),
      activeIdx: fromIndex,
      satisfied: {}
    };
    state.stepIndex = fromIndex;
    state.satisfied = {};
    state.finished = false;
    $('summary').hidden = true;
    setFeedback('준비! 한 마디 세고 시작해요. 메트로놈에 맞춰 건반을 눌러보세요.', 'plain');
    renderAll();
    window.requestAnimationFrame(perfLoop);
  }

  function stopPerformance() {
    if (state.perf) { state.perf.live = false; state.perf = null; }
  }

  function isAccentBeat(b, perf) {
    var song = state.song;
    var pickup = song.pickup || 0;
    var bpm = song.beatsPerMeasure || 4;
    if (b < perf.startBeat) {
      return Math.abs(b - (perf.startBeat - perf.countIn)) < 0.001;
    }
    var rel = Math.round((b - pickup) * 1000) / 1000;
    var mod = ((rel % bpm) + bpm) % bpm;
    return Math.abs(mod) < 0.001 || Math.abs(mod - bpm) < 0.001;
  }

  function perfLoop() {
    var perf = state.perf;
    if (!perf || !perf.live) return;
    var now = performance.now();
    var curBeat = perf.startBeat + (now - perf.startAt) / perf.beatMs;

    // 메트로놈 예약
    var lookahead = 0.3;
    var guardTick = 0;
    while (perf.nextTickBeat <= curBeat + lookahead && guardTick++ < 20) {
      var b = perf.nextTickBeat;
      var tMs = perf.startAt + (b - perf.startBeat) * perf.beatMs;
      var delay = Math.max(0, (tMs - now) / 1000);
      scheduleClick(delay, isAccentBeat(b, perf));
      perf.nextTickBeat += 1;
    }

    if (now >= perf.startAt) {
      var steps = state.steps;
      var guard = 0;
      while (perf.activeIdx < steps.length && guard++ < 500) {
        var step = steps[perf.activeIdx];
        var nextT = perf.activeIdx + 1 < steps.length ? steps[perf.activeIdx + 1].t : step.t + Math.max(step.dur, 0.5);
        var deadline = nextT - 0.02;
        if (curBeat > deadline) {
          // 놓친 음
          state.stats.wrong++;
          state.stats.wrongMeasures[step.measure] = true;
          perf.satisfied = {};
          perf.activeIdx++;
          state.stepIndex = perf.activeIdx;
          state.satisfied = {};
          setFeedback('박자를 놓쳐서 다음 음으로 넘어가요. 괜찮아요, 이어서 해봐요.', 'plain');
          updateRepeatWrongButton();
          renderScoreAndProgressOnly();
          continue;
        }
        break;
      }
      if (perf.activeIdx >= steps.length) {
        finishPerformance();
        return;
      }
    }
    window.requestAnimationFrame(perfLoop);
  }

  function finishPerformance() {
    var perf = state.perf;
    if (perf) perf.live = false;
    state.perf = null;
    state.stepIndex = state.steps.length - 1;
    finishPractice();
  }

  function handlePerformanceInput(midi) {
    var perf = state.perf;
    if (!perf || !perf.live) return;
    var now = performance.now();
    var curBeat = perf.startBeat + (now - perf.startAt) / perf.beatMs;
    var steps = state.steps;
    var idx = perf.activeIdx;
    if (idx < steps.length) {
      var step = steps[idx];
      var remaining = step.notes.filter(function (n) { return !perf.satisfied[noteKey(n)]; });
      var match = null;
      for (var i = 0; i < remaining.length; i++) if (remaining[i].midi === midi) { match = remaining[i]; break; }
      if (match && curBeat >= step.t - 0.75) {
        perf.satisfied[noteKey(match)] = true;
        state.satisfied = perf.satisfied;
        clearWrongHighlight();
        var left = step.notes.filter(function (n) { return !perf.satisfied[noteKey(n)]; });
        if (left.length === 0) {
          state.stats.correct++;
          perf.satisfied = {};
          perf.activeIdx++;
          state.satisfied = {};
          if (perf.activeIdx >= steps.length) {
            finishPerformance();
            return;
          }
          state.stepIndex = perf.activeIdx;
          var next = steps[perf.activeIdx];
          setFeedback('좋아요! 다음은 ' + describeStepShort(next) + '예요.', 'ok');
          renderAll();
        } else {
          setFeedback('좋아요! 이어서 ' + left.map(describeNoteShort).join(' + ') + '도 눌러주세요.', 'ok');
          updateHighlights();
        }
        return;
      }
    }
    // 틀린 음
    state.stats.wrong++;
    var targetStep = steps[Math.min(idx, steps.length - 1)];
    var rem = targetStep.notes.filter(function (n) { return !perf.satisfied[noteKey(n)]; });
    var target = rem[0] || targetStep.notes[0];
    state.stats.wrongMeasures[targetStep.measure] = true;
    setFeedback('괜찮아요. 지금은 ' + S.solfege(midi) + '를 눌렀어요. 이번에는 ' + target.solfege + '를 다시 눌러볼게요.', 'bad');
    flashWrongKey(midi);
    updateRepeatWrongButton();
  }

  /* ------------------------------------------------------------------ *
   *  화면 렌더링 — 연습 화면
   * ------------------------------------------------------------------ */
  function renderModeChips() {
    var row = $('mode-row');
    row.innerHTML = '';
    MODES.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.mode === m.id ? ' active' : '');
      b.setAttribute('aria-pressed', state.mode === m.id ? 'true' : 'false');
      b.textContent = m.label;
      b.addEventListener('click', function () { setMode(m.id); });
      row.appendChild(b);
    });
  }
  function renderSpeedChips() {
    var row = $('speed-row');
    row.innerHTML = '';
    SPEEDS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.speed === s.id ? ' active' : '');
      b.setAttribute('aria-pressed', state.speed === s.id ? 'true' : 'false');
      b.textContent = s.label;
      b.addEventListener('click', function () { setSpeed(s.id); });
      row.appendChild(b);
    });
  }

  function renderAll() {
    if (!state.song) return;
    renderScore();
    renderProgress();
    updateGuideLine();
    updateHighlights();
    updateHandTips();
    updateLearnPanel();
    updateAiState();
    updateRepeatWrongButton();
  }

  function renderScoreAndProgressOnly() {
    renderScore();
    renderProgress();
    updateHighlights();
    updateGuideLine();
    updateAiState();
  }

  function renderProgress() {
    if (!state.song) return;
    if (state.finished) {
      $('pr-progress').textContent = '완주했어요 · 전체 ' + state.steps.length + '개 음';
      return;
    }
    var step = currentStep();
    if (!step) { $('pr-progress').textContent = ''; return; }
    $('pr-progress').textContent = measureText(step.measure) + ' · ' + (state.stepIndex + 1) + ' / ' + state.steps.length + ' · ' + modeLabel(state.mode);
  }

  function renderScore() {
    var strip = $('score-strip');
    strip.innerHTML = '';
    if (!state.song || !state.steps.length) return;
    var steps = state.steps;
    var curMeasure = null, measureDiv = null, notesRow = null;
    steps.forEach(function (step, idx) {
      if (step.measure !== curMeasure || !measureDiv) {
        curMeasure = step.measure;
        measureDiv = document.createElement('div');
        measureDiv.className = 'measure';
        var num = document.createElement('div');
        num.className = 'measure-num';
        num.textContent = step.measure === 0 ? '못갖춘' : step.measure + '마디';
        notesRow = document.createElement('div');
        notesRow.className = 'measure-notes';
        measureDiv.appendChild(num);
        measureDiv.appendChild(notesRow);
        strip.appendChild(measureDiv);
      }
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'note-chip';
      chip.dataset.step = String(idx);
      var isDone = state.finished || idx < state.stepIndex;
      var isCur = !state.finished && idx === state.stepIndex;
      if (isDone) chip.classList.add('done');
      if (isCur) chip.classList.add('current');
      if (step.notes.length > 1) {
        var stack = document.createElement('div');
        stack.className = 'stack';
        step.notes.forEach(function (n) {
          var line = document.createElement('div');
          line.className = 'line hand-' + n.hand;
          line.innerHTML = '<span class="sol">' + n.solfege + '</span><span class="nm">' + n.note + '</span><span class="fg">' + n.finger + '</span>';
          stack.appendChild(line);
        });
        chip.appendChild(stack);
      } else {
        var n = step.notes[0];
        chip.classList.add('hand-' + n.hand);
        chip.innerHTML = '<div class="line"><span class="sol">' + n.solfege + '</span><span class="fg">' + n.finger + '</span></div><span class="nm">' + n.note + '</span>';
      }
      chip.setAttribute('aria-label', measureText(step.measure) + ' ' + describeStepShort(step));
      chip.addEventListener('click', function () {
        if (state.mode === 'perform') return;
        jumpToStep(idx);
      });
      notesRow.appendChild(chip);
    });
    // 현재 칩을 가운데로
    var curEl = strip.querySelector('.note-chip.current');
    if (curEl) {
      var sr = strip.getBoundingClientRect();
      var cr = curEl.getBoundingClientRect();
      var delta = cr.left - sr.left - strip.clientWidth / 2 + cr.width / 2;
      if (Math.abs(delta) > 4) strip.scrollLeft = Math.max(0, strip.scrollLeft + delta);
    }
  }

  function jumpToStep(idx) {
    if (!state.steps[idx]) return;
    stopPerformance();
    releaseAllVoices();
    state.stepIndex = idx;
    state.satisfied = {};
    state.finished = false;
    $('summary').hidden = true;
    setFeedback('', '');
    if (state.mode === 'perform') {
      startPerformance(idx);
      return;
    }
    if (state.mode === 'learn') {
      var n = state.steps[idx].notes[0];
      pianoNoteOn(n.midi, { dur: 0.9 });
      highlightPressed(n.midi, true);
      window.setTimeout(function () { highlightPressed(n.midi, false); }, 300);
    }
    renderAll();
  }

  function updateGuideLine() {
    var el = $('guide-line');
    if (!state.song) { el.textContent = ''; return; }
    if (state.finished) {
      el.innerHTML = '🎉 완주했어요! [처음부터]로 다시 하거나 [틀린 마디 반복]을 눌러볼 수 있어요.';
      return;
    }
    var step = currentStep();
    if (!step) { el.textContent = ''; return; }
    if (state.mode === 'learn') {
      var n0 = step.notes[0];
      el.innerHTML = '악보의 음을 눌러 들어보고, 건반에서 <span class="hand-r">' + n0.solfege + '(' + n0.note + ')</span>를 찾아 눌러보세요.';
      return;
    }
    if (state.mode === 'perform') {
      el.innerHTML = '지금 칠 음: ' + step.notes.map(function (n) {
        return '<span class="' + (n.hand === 'R' ? 'hand-r' : 'hand-l') + '">' + describeNoteShort(n) + '</span>';
      }).join(' + ');
      return;
    }
    var parts = step.notes.map(function (n) {
      return '<span class="' + (n.hand === 'R' ? 'hand-r' : 'hand-l') + '">' + describeNoteShort(n) + '</span>';
    });
    el.innerHTML = '지금 칠 음: ' + parts.join(' + ');
  }

  function updateHighlights() {
    var kb = $('keyboard');
    var exp = kb.querySelectorAll('.key.expect-r, .key.expect-l, .key.expect-both');
    for (var i = 0; i < exp.length; i++) exp[i].classList.remove('expect-r', 'expect-l', 'expect-both');

    // 손가락/손박스 초기화
    ['R', 'L'].forEach(function (h) {
      for (var f = 1; f <= 5; f++) {
        var g = $('finger-' + h + '-' + f);
        if (g) g.classList.remove('active-r', 'active-l');
      }
    });
    $('hand-box-r').classList.remove('active-r', 'dim');
    $('hand-box-l').classList.remove('active-l', 'dim');

    var step = state.finished ? null : currentStep();
    var activeHands = { R: false, L: false };
    if (step) {
      step.notes.forEach(function (n) {
        if (state.satisfied[noteKey(n)]) return;
        var k = keyEl(n.midi);
        if (k) {
          k.classList.add(n.hand === 'R' ? 'expect-r' : 'expect-l');
          if (k.classList.contains('expect-r') && k.classList.contains('expect-l')) k.classList.add('expect-both');
        }
        var g = $('finger-' + n.hand + '-' + n.finger);
        if (g) g.classList.add(n.hand === 'R' ? 'active-r' : 'active-l');
        activeHands[n.hand] = true;
      });
    }
    if (activeHands.R) $('hand-box-r').classList.add('active-r');
    if (activeHands.L) $('hand-box-l').classList.add('active-l');
    if (state.mode === 'learn' || state.mode === 'right') $('hand-box-l').classList.add('dim');
    if (state.mode === 'left') $('hand-box-r').classList.add('dim');

    // 손가락 안내 문구
    var guide = $('hand-guide-text');
    if (state.finished) guide.textContent = '두 손으로 끝까지 해냈어요!';
    else if (step) guide.textContent = '지금: ' + describeStepShort(step);
    else guide.textContent = '';
  }

  function updateHandTips() {
    var el = $('hand-tip-text');
    if (!state.song) { el.textContent = ''; return; }
    var step = state.finished ? null : currentStep();
    var tips = [];
    if (step) {
      step.notes.forEach(function (n) {
        if (state.song.moveHints && state.song.moveHints[n.note] && tips.indexOf(state.song.moveHints[n.note]) === -1) {
          tips.push(state.song.moveHints[n.note]);
        }
      });
    }
    var base;
    if (state.mode === 'left') base = state.song.handTips.left;
    else if (state.mode === 'perform' || state.mode === 'both') base = state.song.handTips.right + ' ' + state.song.handTips.left;
    else base = state.song.handTips.right;
    el.textContent = (tips.length ? tips.join(' ') + ' ' : '') + base;
  }

  function noteExplanation(n) {
    var clef = n.hand === 'R' ? '높은음자리표' : '낮은음자리표';
    var pos;
    if (n.midi === 60) pos = '가운데 도(C4)예요.';
    else if (n.midi > 60) pos = '가운데 도(C4)보다 높은 음이에요.';
    else pos = '가운데 도(C4)보다 낮은 음이에요.';
    return n.solfege + '(' + n.note + ')는 ' + handLabel(n.hand) + ' ' + n.finger + '번(' + fingerName(n.finger) + ') 손가락으로 치는 음이에요. ' + clef + '로 읽고, ' + pos;
  }

  function renderLearnDetail(step, pressedSol) {
    var box = $('learn-detail');
    if (state.mode !== 'learn' || !step) { box.hidden = true; box.innerHTML = ''; return; }
    var n = step.notes[0];
    var html = '<strong>' + measureText(step.measure) + ' · ' + n.solfege + '(' + n.note + ')</strong><br>' + escapeHtml(noteExplanation(n));
    if (pressedSol) html += '<br><span style="color:#B26A5F">지금 누른 음은 ' + pressedSol + '예요. 이번 음은 ' + n.solfege + '예요.</span>';
    box.innerHTML = html;
    box.hidden = false;
  }

  function updateLearnPanel() {
    if (state.mode !== 'learn') { $('learn-detail').hidden = true; return; }
    renderLearnDetail(state.finished ? null : currentStep(), null);
  }

  function setFeedback(text, kind) {
    var el = $('feedback');
    el.textContent = text || '';
    el.className = 'feedback' + (kind ? ' ' + kind : '');
  }

  function updateRepeatWrongButton() {
    var btn = $('btn-repeat-wrong');
    var ms = Object.keys(state.stats.wrongMeasures).map(Number).sort(function (a, b) { return a - b; });
    if (!ms.length) { btn.hidden = true; return; }
    btn.hidden = false;
    btn.textContent = '틀린 마디(' + ms.map(measureText).join(', ') + ') 반복';
  }

  function centerKeyboardToC4(silent) {
    scrollKeyboardTo(60, true);
  }

  /* ------------------------------------------------------------------ *
   *  AI 선생님 (오프라인 규칙 기반)
   * ------------------------------------------------------------------ */
  function aiCtx() {
    var step = state.finished ? null : currentStep();
    var nextStep = (!state.finished && state.stepIndex + 1 < state.steps.length) ? state.steps[state.stepIndex + 1] : null;
    return { song: state.song, step: step, nextStep: nextStep, mode: state.mode, speed: state.speed, finished: state.finished };
  }

  function greetingText() {
    return state.song ? (state.song.title + '을(를) 함께 배워요! 지금은 [' + modeLabel(state.mode) + '] 모드예요. 궁금한 걸 아래 버튼으로 물어보거나 직접 입력해 보세요.') : '안녕하세요! 곡을 고르면 함께 도와드릴게요.';
  }

  function resetAiGreeting() {
    state.ai = [{ role: 'bot', text: greetingText(), sound: null }];
    renderAiChat();
    updateAiState();
  }

  function updateAiGreetingForMode() {
    if (state.ai && state.ai.length && state.ai[0].role === 'bot') {
      state.ai[0].text = greetingText();
      renderAiChat();
    }
  }

  function renderAiChat() {
    var chat = $('ai-chat');
    chat.innerHTML = '';
    state.ai.forEach(function (m) {
      var d = document.createElement('div');
      d.className = 'msg ' + m.role;
      d.innerHTML = escapeHtml(m.text).replace(/\n/g, '<br>');
      if (m.sound && m.sound.length) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sound-btn';
        b.textContent = '♪ 소리 들어보기';
        b.addEventListener('click', function () { playSoundList(m.sound); });
        d.appendChild(document.createElement('br'));
        d.appendChild(b);
      }
      chat.appendChild(d);
    });
    chat.scrollTop = chat.scrollHeight;
  }

  function playSoundList(midis) {
    var i = 0;
    function next() {
      if (i >= midis.length) return;
      var m = midis[i++];
      pianoNoteOn(m, { dur: 1.0 });
      highlightPressed(m, true);
      window.setTimeout(function () { highlightPressed(m, false); }, 260);
      if (i < midis.length) window.setTimeout(next, 380);
    }
    next();
  }

  function updateAiState() {
    var el = $('ai-state');
    if (!state.song) { el.textContent = '곡을 고르면 함께 도와드려요'; return; }
    if (state.finished) { el.textContent = '완주했어요! 수고했어요'; return; }
    var step = currentStep();
    el.textContent = step ? ('지금: ' + measureText(step.measure) + ' · ' + describeStepShort(step)) : '지금 음을 함께 보고 있어요';
  }

  function pushAi(role, text, sound) {
    state.ai.push({ role: role, text: text, sound: sound || null });
    if (state.ai.length > 30) state.ai.shift();
    renderAiChat();
  }

  function detectIntent(text) {
    var t = text.replace(/\s+/g, ' ');
    if (/무슨\s*음|음표|어떤\s*음|음이름|계이름|음이야/.test(t)) return 'whatNote';
    if (/오른손|높은음자리/.test(t)) return 'rightHand';
    if (/왼손|낮은음자리/.test(t)) return 'leftHand';
    if (/손가락|운지|몇\s*번|몇번/.test(t)) return 'finger';
    if (/어디|건반|누르|치는|쳐야|칠\s*음/.test(t)) return 'wherePress';
    if (/천천히|다시|느리게|처음부터/.test(t)) return 'slowAgain';
    if (/어려|힘들|모르|못하|복잡/.test(t)) return 'tooHard';
    if (/다음\s*음|다음은|다음 거|다음거/.test(t)) return 'nextNote';
    if (/박자|템포|빠르기|속도|메트로놈/.test(t)) return 'tempo';
    if (/자세|손목|어깨|팔|힘/.test(t)) return 'posture';
    if (/정확|점수|결과|맞춘|틀린|몇\s*개/.test(t)) return 'stats';
    if (/계이름|음이름|표시|건반\s*이름/.test(t)) return 'labels';
    return 'unknown';
  }

  function aiAnswer(intent) {
    var c = aiCtx();
    var song = c.song;
    if (!song) return { text: '먼저 첫 화면에서 곡을 골라 주세요.', sound: null };
    var step = c.step;
    var speedLbl = speedDef(c.speed).label;
    var factor = speedDef(c.speed).factor;

    if (c.finished && (intent === 'whatNote' || intent === 'wherePress' || intent === 'finger' || intent === 'slowAgain' || intent === 'nextNote')) {
      return { text: '이 곡은 끝까지 다 했어요! 다시 연습하려면 [처음부터]를 누르거나, 알고 싶은 음의 악보 칸을 눌러 주세요.', sound: null };
    }
    if (!step && intent !== 'rightHand' && intent !== 'leftHand' && intent !== 'tempo' && intent !== 'posture' && intent !== 'stats' && intent !== 'labels') {
      return { text: '지금은 연습 중인 음이 없어요. 첫 화면에서 곡을 골라 연습을 시작해 주세요.', sound: null };
    }
    var notes = step ? step.notes.filter(function (n) { return !state.satisfied[noteKey(n)]; }) : [];
    if (!notes.length && step) notes = step.notes;
    var primary = notes[0];
    var sounds = notes.map(function (n) { return n.midi; });

    switch (intent) {
      case 'whatNote': {
        if (notes.length === 1) {
          return { text: '지금 음은 ' + primary.solfege + '(' + primary.note + ')이에요. ' + noteExplanation(primary), sound: sounds };
        }
        return { text: '지금은 두 손을 함께 쳐요. ' + notes.map(function (n) { return handLabel(n.hand) + ' ' + n.solfege + '(' + n.note + ')'; }).join(', ') + '이에요.', sound: sounds };
      }
      case 'wherePress': {
        var txt = notes.map(function (n) {
          return handLabel(n.hand) + '은 ' + n.solfege + '(' + n.note + ') 건반을 ' + n.finger + '번(' + fingerName(n.finger) + ')으로 눌러요';
        }).join('. ') + '.';
        if (notes.length === 1) {
          var n = primary;
          txt = '건반에서 ' + n.solfege + '(' + n.note + ')를 찾아 눌러보세요. ' + (n.hand === 'R' ? '초록색' : '슬레이트색') + '으로 표시해 뒀어요. ' +
            handLabel(n.hand) + '은 ' + (n.hand === 'R' ? '높은음자리표' : '낮은음자리표') + '로 읽어요.';
        }
        return { text: txt, sound: sounds };
      }
      case 'finger': {
        if (notes.length === 1) {
          return { text: '지금 음은 ' + handLabel(primary.hand) + ' ' + primary.finger + '번(' + fingerName(primary.finger) + ') 손가락으로 눌러요. ' + primary.solfege + '(' + primary.note + ') 건반이에요.', sound: sounds };
        }
        return { text: '지금은 ' + notes.map(function (n) { return handLabel(n.hand) + ' ' + n.finger + '번(' + fingerName(n.finger) + ')'; }).join(', ') + ' 손가락을 함께 써요.', sound: sounds };
      }
      case 'rightHand': {
        var extra = '';
        var rn = step ? step.notes.filter(function (n) { return n.hand === 'R'; })[0] : null;
        if (rn) extra = ' 지금 오른손은 ' + rn.finger + '번으로 ' + rn.solfege + '(' + rn.note + ')를 눌러요.';
        else if (c.mode === 'left') extra = ' 지금은 왼손 연습이라 오른손은 쉬어요. [오른손 연습]으로 바꾸면 오른손만 따로 연습할 수 있어요.';
        return { text: '오른손은 높은음자리표로 읽어요. ' + song.handTips.right + extra, sound: rn ? [rn.midi] : null };
      }
      case 'leftHand': {
        var extraL = '';
        var ln = step ? step.notes.filter(function (n) { return n.hand === 'L'; })[0] : null;
        if (ln) extraL = ' 지금 왼손은 ' + ln.finger + '번으로 ' + ln.solfege + '(' + ln.note + ')를 눌러요.';
        else if (c.mode === 'right' || c.mode === 'learn') extraL = ' 지금은 오른손 연습이라 왼손은 쉬어요. [왼손 연습]으로 바꾸면 왼손 반주만 따로 연습할 수 있어요.';
        return { text: '왼손은 낮은음자리표로 읽어요. ' + song.handTips.left + extraL, sound: ln ? [ln.midi] : null };
      }
      case 'slowAgain': {
        var t = '천천히 다시 알려드릴게요. ' + measureText(step.measure) + ', ' + describeStepShort(step) + '. 서두르지 않아도 돼요. 준비되면 그 건반을 살며시 눌러보세요.';
        return { text: t, sound: sounds };
      }
      case 'tooHard': {
        var t2 = '어려우면 속도를 [천천히 배우기]로 바꾸고, [오른손 연습]·[왼손 연습]으로 한 손씩 나눠서 해봐요. 지금은 ' +
          (notes.length ? describeStepShort(step) + ' 하나만 기억하면 돼요.' : '한 음씩만 기억하면 돼요.') + ' 틀려도 괜찮아요. 한 음씩 천천히 가면 됩니다.';
        return { text: t2, sound: sounds };
      }
      case 'nextNote': {
        if (!c.nextStep) return { text: '지금이 이 곡의 마지막 음이에요! ' + describeStepShort(step) + '를 눌러 완주해 봐요.', sound: sounds };
        return { text: '다음 음은 ' + measureText(c.nextStep.measure) + ', ' + describeStepShort(c.nextStep) + '예요.', sound: c.nextStep.notes.map(function (n) { return n.midi; }) };
      }
      case 'tempo': {
        var eff = Math.round(song.tempo * factor);
        return { text: '이 곡은 ' + song.timeSig + '박자이고, 원곡 템포는 1분에 ' + song.tempo + '박이에요. 지금은 [' + speedLbl + ']라서 1분에 약 ' + eff + '박 빠르기로 연습해요.', sound: null };
      }
      case 'posture': {
        return { text: '어깨와 팔 힘을 빼고, 손목은 둥글게 편안히 유지해요. 손가락은 건반 가까이에서 가볍게 누르고, 치지 않을 때는 건반 위에 살짝 올려 둬요.', sound: null };
      }
      case 'stats': {
        var wm = Object.keys(state.stats.wrongMeasures).map(Number).sort(function (a, b) { return a - b; });
        return { text: '지금 ' + (c.finished ? state.steps.length : state.stepIndex) + '/' + state.steps.length + '까지 왔어요. 맞춘 횟수 ' + state.stats.correct + '번, 틀린 횟수 ' + state.stats.wrong + '번이에요.' + (wm.length ? ' 다시 볼 마디는 ' + wm.map(measureText).join(', ') + '예요.' : ''), sound: null };
      }
      case 'labels': {
        return { text: '건반 이름은 [건반 표시: ' + (state.labelMode === 'solfege' ? '계이름' : '음이름') + '] 버튼으로 계이름(도레미)과 음이름(CDE)을 바꿔 볼 수 있어요. 지금은 ' + (state.labelMode === 'solfege' ? '계이름' : '음이름') + '으로 보이고 있어요.', sound: null };
      }
      default:
        return { text: '무엇이 궁금한지 잘 이해하지 못했어요. 아래 빠른 질문 버튼에서 골라보시거나 "손가락", "건반", "박자"처럼 짧게 물어봐 주세요.', sound: null };
    }
  }

  function askAi(intent, rawText) {
    if (!state.song) return;
    pushAi('user', rawText);
    var ans = aiAnswer(intent);
    pushAi('bot', ans.text, ans.sound);
  }

  /* ------------------------------------------------------------------ *
   *  마이크 — 실시간 피치 인식
   * ------------------------------------------------------------------ */
  var mic = { stream: null, src: null, analyser: null, timer: null, running: false, buf: null, candidate: null, stable: 0, lastTrigger: null, silence: 0 };

  function setMicStatus(msg, isError) {
    var el = $('mic-status');
    el.textContent = msg;
    el.style.color = isError ? '#B26A5F' : '';
  }

  function detectPitch(buf, sr) {
    var n = buf.length;
    var rms = 0;
    for (var i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return { rms: rms, freq: -1 };

    var minLag = Math.max(2, Math.floor(sr / 1200));
    var maxLag = Math.min(n - 2, Math.ceil(sr / 95));
    var c0 = 0;
    for (var j = 0; j < n; j++) c0 += buf[j] * buf[j];
    c0 /= n;
    if (c0 <= 0) return { rms: rms, freq: -1 };

    var corr = new Float32Array(maxLag + 2);
    for (var lag = minLag; lag <= maxLag; lag++) {
      var sum = 0, count = n - lag;
      for (var k = 0; k < count; k++) sum += buf[k] * buf[k + lag];
      corr[lag] = sum / count;
    }
    var thresh = c0 * 0.62;
    var bestLag = -1;
    for (var l = minLag; l <= maxLag; l++) {
      var prev = l > minLag ? corr[l - 1] : -Infinity;
      var next = l < maxLag ? corr[l + 1] : -Infinity;
      if (corr[l] > thresh && corr[l] >= prev && corr[l] >= next) { bestLag = l; break; }
    }
    if (bestLag < 0) return { rms: rms, freq: -1 };
    var T = bestLag;
    if (bestLag - 1 >= minLag && bestLag + 1 <= maxLag) {
      var x1 = corr[bestLag - 1], x2 = corr[bestLag], x3 = corr[bestLag + 1];
      var a = (x1 + x3 - 2 * x2) / 2;
      var b = (x3 - x1) / 2;
      if (a < 0) T = bestLag - b / (2 * a);
    }
    return { rms: rms, freq: sr / T };
  }

  async function startMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicStatus('이 브라우저는 마이크 입력을 지원하지 않아요. 가상 건반이나 MIDI 피아노로 연습해 주세요.', true);
      return;
    }
    setMicStatus('마이크 권한을 요청하는 중이에요...', false);
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      var ctx = ensureAudio();
      if (!ctx) { stream.getTracks().forEach(function (t) { t.stop(); }); throw new Error('no-audio'); }
      var src = ctx.createMediaStreamSource(stream);
      var analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0;
      src.connect(analyser);
      mic.stream = stream;
      mic.src = src;
      mic.analyser = analyser;
      mic.buf = new Float32Array(analyser.fftSize);
      mic.running = true;
      mic.candidate = null; mic.stable = 0; mic.lastTrigger = null; mic.silence = 0;
      $('btn-mic').textContent = '마이크 중지';
      $('btn-mic').classList.add('accent');
      setMicStatus('듣고 있어요. 피아노 소리를 내면 음을 알아들어요. [마이크 중지]를 누르면 마이크가 완전히 꺼져요.', false);
      mic.timer = window.setInterval(micDetect, 70);
      stream.getAudioTracks().forEach(function (t) {
        t.onended = function () { if (mic.running) stopMic(false); };
      });
    } catch (err) {
      var msg = '마이크를 시작하지 못했어요. 가상 건반이나 MIDI 피아노로 연습해 주세요.';
      if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) msg = '마이크 권한이 거부됐어요. 브라우저 주소창의 마이크 권한을 허용으로 바꾸거나, 가상 건반·MIDI 피아노로 연습해 주세요.';
      else if (err && err.name === 'NotFoundError') msg = '마이크를 찾지 못했어요. 연결된 마이크를 확인하거나 가상 건반으로 연습해 주세요.';
      else if (err && err.name === 'NotReadableError') msg = '다른 앱이 마이크를 쓰고 있어요. 그 앱을 닫고 다시 시도해 주세요.';
      stopMic(true);
      setMicStatus(msg, true);
    }
  }

  function stopMic(skipStatus) {
    if (mic.timer) { window.clearInterval(mic.timer); mic.timer = null; }
    var wasActive = mic.running || !!mic.stream;
    if (mic.src) { try { mic.src.disconnect(); } catch (e) {} mic.src = null; }
    if (mic.analyser) { try { mic.analyser.disconnect(); } catch (e2) {} mic.analyser = null; }
    if (mic.stream) {
      try { mic.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e3) {}
      mic.stream = null;
    }
    mic.running = false;
    mic.buf = null;
    mic.candidate = null;
    mic.stable = 0;
    mic.lastTrigger = null;
    $('btn-mic').textContent = '마이크 시작';
    $('btn-mic').classList.remove('accent');
    $('detected-note').textContent = '인식된 음: —';
    if (!skipStatus && wasActive) {
      setMicStatus('마이크가 꺼졌어요. 건반을 직접 눌러도 똑같이 연습돼요.', false);
    } else if (skipStatus) {
      $('mic-status').style.color = '';
    }
  }

  function micDetect() {
    if (!mic.running || !mic.analyser || !mic.buf) return;
    mic.analyser.getFloatTimeDomainData(mic.buf);
    var res = detectPitch(mic.buf, audioCtx.sampleRate);
    if (!res || res.freq <= 0) {
      mic.silence++;
      if (mic.silence > 4) { mic.candidate = null; mic.stable = 0; mic.lastTrigger = null; }
      return;
    }
    mic.silence = 0;
    var midiFloat = 69 + 12 * Math.log2(res.freq / 440);
    var midi = Math.round(midiFloat);
    var cents = Math.abs((midiFloat - midi) * 100);
    if (midi < KB_LOW || midi > KB_HIGH || cents > 45) { mic.candidate = null; mic.stable = 0; return; }
    $('detected-note').textContent = '인식된 음: ' + S.solfege(midi) + '(' + S.midiToNote(midi) + ') · ' + res.freq.toFixed(1) + 'Hz';
    if (mic.candidate === midi) mic.stable++;
    else { mic.candidate = midi; mic.stable = 1; }
    if (mic.stable >= 2 && mic.lastTrigger !== midi) {
      mic.lastTrigger = midi;
      pressKey(midi, 'mic');
    }
  }

  /* ------------------------------------------------------------------ *
   *  Web MIDI
   * ------------------------------------------------------------------ */
  var midiAccess = null;

  function setMidiStatus(msg) { $('midi-status').textContent = msg; }

  function onMidiMessage(ev) {
    var d = ev.data;
    if (!d || d.length < 2) return;
    var status = d[0] & 0xf0;
    var note = d[1];
    var vel = d.length > 2 ? d[2] : 0;
    if (status === 0x90 && vel > 0) {
      if (note >= KB_LOW && note <= KB_HIGH) pressKey(note, 'midi');
    } else if (status === 0x80 || (status === 0x90 && vel === 0)) {
      releaseVoice(note, 0.2);
      highlightPressed(note, false);
    }
  }

  async function connectMidi() {
    if (!('requestMIDIAccess' in navigator)) {
      setMidiStatus('이 브라우저는 Web MIDI를 지원하지 않아요. 마이크나 가상 건반으로 연습해 주세요.');
      return;
    }
    try {
      var access = await navigator.requestMIDIAccess();
      midiAccess = access;
      var attach = function () {
        var count = 0;
        access.inputs.forEach(function (input) { input.onmidimessage = onMidiMessage; count++; });
        if (count > 0) setMidiStatus('MIDI 피아노 ' + count + '대가 연결됐어요. 피아노로 쳐도 똑같이 인식돼요.');
        else setMidiStatus('MIDI는 지원되지만 연결된 피아노가 없어요. 피아노를 켜거나 케이블로 연결해 보세요.');
      };
      attach();
      access.onstatechange = attach;
      $('btn-midi').textContent = 'MIDI 연결됨';
    } catch (err) {
      setMidiStatus('MIDI 연결이 허용되지 않았거나 실패했어요. 마이크나 가상 건반으로 연습해 주세요.');
    }
  }

  /* ------------------------------------------------------------------ *
   *  첫 화면 렌더링
   * ------------------------------------------------------------------ */
  function renderGenreChips() {
    var row = $('genre-chips');
    row.innerHTML = '';
    ['전체'].concat(S.GENRES).forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.home.genre === g ? ' active' : '');
      b.setAttribute('aria-pressed', state.home.genre === g ? 'true' : 'false');
      b.textContent = g;
      b.addEventListener('click', function () {
        state.home.genre = g;
        renderGenreChips();
        renderBuiltinSongs();
      });
      row.appendChild(b);
    });
  }

  function songMatches(song, q) {
    if (!q) return true;
    var hay = [song.title, song.composer, song.genre, song.level, song.description, song.beginner ? '초보자 추천 입문 쉬움' : ''].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (tok) { return hay.indexOf(tok) !== -1; });
  }

  function renderBuiltinSongs() {
    var list = $('builtin-list');
    list.innerHTML = '';
    var f = state.home;
    var filtered = S.SONGS.filter(function (s) {
      if (f.genre !== '전체' && s.genre !== f.genre) return false;
      if (f.beginner && !s.beginner) return false;
      if (!songMatches(s, f.query)) return false;
      return true;
    });
    $('builtin-count').textContent = filtered.length + '곡';
    filtered.forEach(function (song) {
      var card = document.createElement('article');
      card.className = 'card song-card';
      var rhCount = song.events.filter(function (e) { return e.hand === 'R'; }).length;
      card.innerHTML =
        '<div class="badges">' +
        '<span class="badge genre">' + escapeHtml(song.genre) + '</span>' +
        '<span class="badge level">' + escapeHtml(song.level) + '</span>' +
        (song.beginner ? '<span class="badge">초보자 추천</span>' : '') +
        '</div>' +
        '<h3>' + escapeHtml(song.title) + '</h3>' +
        '<p class="composer">' + escapeHtml(song.composer) + '</p>' +
        '<p class="desc">' + escapeHtml(song.description) + '</p>' +
        '<p class="meta">오른손+왼손 · ' + song.measureCount + '마디 · ' + song.timeSig + '박자 · ♩=' + song.tempo + ' · 오른손 ' + rhCount + '음</p>';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn primary';
      btn.textContent = '이 곡으로 연습하기';
      btn.addEventListener('click', function () { startSong(song, { mode: 'right' }); });
      card.appendChild(btn);
      list.appendChild(card);
    });
    $('no-result').hidden = filtered.length > 0;
  }

  function renderExternalGuides() {
    var list = $('external-list');
    list.innerHTML = '';
    S.EXTERNAL_GUIDES.forEach(function (g) {
      var card = document.createElement('article');
      card.className = 'card guide-card';
      var html = '<h3>' + escapeHtml(g.genre) + '</h3><p>' + escapeHtml(g.note) + '</p><div class="guide-links">';
      g.links.forEach(function (l) {
        html += '<a class="btn" href="' + escapeHtml(l.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(l.label) + ' ↗</a>';
      });
      html += '</div>';
      card.innerHTML = html;
      var pdfBtn = document.createElement('button');
      pdfBtn.type = 'button';
      pdfBtn.className = 'btn primary small pdf-link-btn';
      pdfBtn.textContent = 'PDF 악보 불러오기';
      pdfBtn.addEventListener('click', function () { setView('pdf'); });
      card.appendChild(pdfBtn);
      list.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------ *
   *  PDF 악보 보기 / 분석 / 직접 입력 도우미
   * ------------------------------------------------------------------ */
  var pdf = { lib: null, loading: null, doc: null, pageNum: 1, total: 0, zoom: 1, fitScale: 1, name: null };

  function setPdfStatus(html, cls) {
    var el = $('pdf-status');
    el.innerHTML = html;
    el.className = 'pdf-status' + (cls ? ' ' + cls : '');
  }

  function loadPdfJs() {
    if (pdf.lib) return Promise.resolve(pdf.lib);
    if (pdf.loading) return pdf.loading;
    pdf.loading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = function () {
        if (!window.pdfjsLib) { reject(new Error('PDF.js를 불러오지 못했어요.')); return; }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        pdf.lib = window.pdfjsLib;
        resolve(pdf.lib);
      };
      s.onerror = function () { reject(new Error('PDF 기능(PDF.js)을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')); };
      document.head.appendChild(s);
    });
    return pdf.loading;
  }

  function urlErrorText(err) {
    var name = (err && err.name) || '';
    var msg = (err && err.message) || String(err || '');
    if (name === 'PasswordException' || /password/i.test(msg)) return '비밀번호가 걸린 PDF예요. 잠금을 푼 파일을 기기에서 선택해 주세요.';
    if (name === 'InvalidPDFException' || /Invalid PDF/i.test(msg)) return '그 주소의 내용이 PDF가 아니거나 파일이 깨져 있어요. 주소를 확인하거나 기기에서 파일을 선택해 주세요.';
    if (name === 'MissingPDFException' || /Missing PDF|404|Not Found/i.test(msg)) return '그 주소에서 PDF를 찾지 못했어요. 주소를 확인하거나 기기에서 파일을 선택해 주세요.';
    return '브라우저가 그 주소의 PDF에 직접 접근하지 못했어요. 다른 서버가 외부 접근(CORS)을 막았거나 로그인이 필요할 수 있어요. 아래 버튼으로 내 기기에서 PDF를 선택해 주세요.';
  }

  function pickPdfBtn() {
    return ' <button class="btn primary small" type="button" data-pdf-action="pick">내 기기에서 PDF 선택</button>';
  }

  function resetPdfViewer() {
    pdf.doc = null; pdf.pageNum = 1; pdf.total = 0; pdf.zoom = 1;
    $('pdf-stage').hidden = true;
    $('pdf-empty').hidden = false;
    $('pdf-canvas').getContext('2d').clearRect(0, 0, $('pdf-canvas').width, $('pdf-canvas').height);
    $('pdf-overlay').innerHTML = '';
    $('pdf-pageinfo').textContent = '— / —';
    $('pdf-prev').disabled = true;
    $('pdf-next').disabled = true;
    $('pdf-analysis-info').hidden = true;
  }

  async function destroyPdfDoc() {
    if (pdf.doc) {
      try { await pdf.doc.destroy(); } catch (e) {}
      pdf.doc = null;
    }
  }

  async function openPdfDoc(doc, label, noteMsg) {
    await destroyPdfDoc();
    pdf.doc = doc;
    pdf.pageNum = 1;
    pdf.zoom = 1;
    pdf.total = doc.numPages;
    pdf.name = label;
    setPdfStatus(noteMsg, 'ok');
    $('pdf-empty').hidden = true;
    $('pdf-stage').hidden = false;
    await renderPdfPage();
  }

  async function loadPdfFromUrl() {
    var url = $('pdf-url').value.trim();
    if (!url) { setPdfStatus('PDF 주소를 입력해 주세요.', 'error'); return; }
    if (!/^https?:\/\//i.test(url)) { setPdfStatus('http:// 또는 https://로 시작하는 주소를 입력해 주세요.', 'error'); return; }
    setPdfStatus('주소에서 PDF를 불러오는 중이에요...', '');
    var lib;
    try { lib = await loadPdfJs(); }
    catch (e) { setPdfStatus(escapeHtml(e.message || 'PDF 기능을 불러오지 못했어요.'), 'error'); return; }
    try {
      var doc = await lib.getDocument({ url: url, withCredentials: false }).promise;
      await openPdfDoc(doc, url, 'PDF를 열었어요. 전체 ' + doc.numPages + '쪽이에요. 페이지는 브라우저 메모리에서만 보고 저장되지 않아요.');
    } catch (err) {
      setPdfStatus(escapeHtml(urlErrorText(err)) + pickPdfBtn(), 'error');
    }
  }

  async function loadPdfFromFile(file) {
    if (!file) return;
    setPdfStatus("'" + escapeHtml(file.name) + "' 파일을 여는 중이에요...", '');
    try {
      var lib = await loadPdfJs();
      var buf = await file.arrayBuffer();
      var doc = await lib.getDocument({ data: new Uint8Array(buf) }).promise;
      await openPdfDoc(doc, file.name, "'" + escapeHtml(file.name) + "' 열었어요. 전체 " + doc.numPages + "쪽이에요. 이 파일은 서버로 보내지 않았고 브라우저 메모리에만 있어요.");
    } catch (err) {
      var name = (err && err.name) || '';
      var m = 'PDF를 열지 못했어요. 손상되었거나 PDF가 아닌 파일일 수 있어요.';
      if (name === 'PasswordException') m = '비밀번호가 걸린 PDF예요. 잠금을 푼 파일을 골라 주세요.';
      setPdfStatus(m, 'error');
    }
  }

  async function renderPdfPage() {
    if (!pdf.doc) return;
    try {
      var page = await pdf.doc.getPage(pdf.pageNum);
      var wrap = $('pdf-canvas-wrap');
      var baseVp = page.getViewport({ scale: 1 });
      var availW = Math.max(240, wrap.clientWidth - 24);
      var fit = Math.min(2.4, availW / baseVp.width);
      pdf.fitScale = fit;
      var vp = page.getViewport({ scale: fit * pdf.zoom });
      var canvas = $('pdf-canvas');
      var ctx = canvas.getContext('2d');
      canvas.width = Math.max(1, Math.floor(vp.width));
      canvas.height = Math.max(1, Math.floor(vp.height));
      canvas.style.width = Math.floor(vp.width) + 'px';
      canvas.style.height = Math.floor(vp.height) + 'px';
      $('pdf-overlay').innerHTML = '';
      $('pdf-overlay').style.width = canvas.width + 'px';
      $('pdf-overlay').style.height = canvas.height + 'px';
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      $('pdf-pageinfo').textContent = pdf.pageNum + ' / ' + pdf.total;
      $('pdf-prev').disabled = pdf.pageNum <= 1;
      $('pdf-next').disabled = pdf.pageNum >= pdf.total;
      $('pdf-analysis-info').hidden = true;
    } catch (err) {
      setPdfStatus('페이지를 그리지 못했어요. 다른 페이지로 이동해 보거나 파일을 다시 열어 주세요.', 'error');
    }
  }

  function setAnalysisInfo(html, isError) {
    var el = $('pdf-analysis-info');
    el.innerHTML = html;
    el.hidden = false;
    el.style.borderColor = isError ? '#EBC6BE' : '';
    el.style.background = isError ? '#F9EAE6' : '';
  }

  /* canvas 픽셀에서 실제 가로선(오선) 밀도와 세로 마디선을 검출 */
  function analyzePdfPage() {
    var canvas = $('pdf-canvas');
    if (!pdf.doc || !canvas.width) { setAnalysisInfo('먼저 PDF 악보를 불러와 주세요.', true); return; }
    var w = canvas.width, h = canvas.height;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    var data;
    try { data = ctx.getImageData(0, 0, w, h).data; }
    catch (e) {
      setAnalysisInfo('이 PDF는 보안 설정 때문에 페이지를 분석할 수 없어요. 아래 [마디 직접 확인/입력 도우미]로 악보를 보며 직접 입력해 주세요.', true);
      return;
    }
    function isDark(x, y) {
      var i = (y * w + x) * 4;
      var lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      return lum < 150;
    }
    var stepX = Math.max(1, Math.floor(w / 800));
    var samples = Math.ceil(w / stepX);
    var rowCount = new Int32Array(h);
    for (var y = 0; y < h; y++) {
      var c = 0;
      for (var x = 0; x < w; x += stepX) if (isDark(x, y)) c++;
      rowCount[y] = c;
    }
    var lineThresh = samples * 0.3;
    var lineCenters = [];
    y = 0;
    while (y < h) {
      if (rowCount[y] >= lineThresh) {
        var sum = 0, wsum = 0, rowN = 0;
        while (y < h && rowCount[y] >= lineThresh) { sum += y * rowCount[y]; wsum += rowCount[y]; rowN++; y++; }
        if (rowN <= 12 && wsum > 0) lineCenters.push(sum / wsum);
      } else y++;
    }

    var staves = [];
    var i = 0;
    while (i < lineCenters.length - 4) {
      var matched = null;
      for (var cand = i + 1; cand <= Math.min(i + 5, lineCenters.length - 1); cand++) {
        var s = (lineCenters[cand] - lineCenters[i]) / (cand - i);
        if (s < 3 || s > 45) continue;
        var tol = Math.max(1.8, s * 0.26);
        var idxs = [i];
        var ok = true;
        for (var k = 1; k <= 4; k++) {
          var target = lineCenters[i] + s * k;
          var found = -1;
          for (var q = idxs[k - 1] + 1; q < lineCenters.length && lineCenters[q] <= target + tol; q++) {
            if (Math.abs(lineCenters[q] - target) <= tol) { found = q; break; }
          }
          if (found < 0) { ok = false; break; }
          idxs.push(found);
        }
        if (ok) { matched = { idxs: idxs, top: lineCenters[i], bottom: lineCenters[idxs[4]], spacing: s }; break; }
      }
      if (matched) { staves.push(matched); i = matched.idxs[4] + 1; } else i++;
    }

    var overlay = $('pdf-overlay');
    overlay.innerHTML = '';

    if (!staves.length) {
      setAnalysisInfo('<strong>오선(5선)을 찾지 못했어요.</strong><br>스캔이 흐리거나 기울어졌거나 사진을 찍은 악보일 수 있어요. 아래 [마디 직접 확인/입력 도우미]로 악보를 보며 직접 음을 확인해 입력해 주세요.', true);
      return;
    }

    var totalMeasures = 0;
    staves.forEach(function (st, si) {
      // 오선 가로 범위: 가장 긴 연속 가로선 구간
      var lineYs = st.idxs.map(function (ix) { return lineCenters[ix]; });
      var bestStart = 0, bestEnd = -1;
      lineYs.forEach(function (ly) {
        var yy = Math.round(ly);
        var runStart = -1, gap = 0;
        for (var xx = 0; xx <= w; xx++) {
          var dark = xx < w && (isDark(xx, yy) || isDark(xx, Math.min(h - 1, yy + 1)));
          if (dark) {
            if (runStart < 0) runStart = xx;
            gap = 0;
          } else if (runStart >= 0) {
            gap++;
            if (gap > 3 || xx === w) {
              var runEnd = xx - gap;
              if (runEnd - runStart > bestEnd - bestStart) { bestStart = runStart; bestEnd = runEnd; }
              runStart = -1; gap = 0;
            }
          }
        }
      });
      if (bestEnd - bestStart < 40) { bestStart = 0; bestEnd = w - 1; }
      var top = st.top, bottom = st.bottom;
      var box = document.createElement('div');
      box.className = 'staff-box';
      box.style.left = bestStart + 'px';
      box.style.top = Math.max(0, top - 3) + 'px';
      box.style.width = (bestEnd - bestStart) + 'px';
      box.style.height = (bottom - top + 6) + 'px';
      overlay.appendChild(box);

      // 마디선(세로선) 검출: 오선 위·아래를 가로지르는 세로 픽셀 밀도
      var exclude = st.spacing * 0.32;
      var bandTop = Math.max(0, Math.floor(top - 1));
      var bandBottom = Math.min(h - 1, Math.ceil(bottom + 1));
      var bandH = bandBottom - bandTop + 1;
      var bars = [];
      var runStartX = -1, runLastX = -1;
      for (var xx2 = bestStart; xx2 <= bestEnd; xx2++) {
        var darkCount = 0, totalRows = 0;
        for (var yy2 = bandTop; yy2 <= bandBottom; yy2++) {
          var onLine = false;
          for (var li = 0; li < lineYs.length; li++) if (Math.abs(yy2 - lineYs[li]) <= exclude) { onLine = true; break; }
          if (onLine) continue;
          totalRows++;
          if (isDark(xx2, yy2)) darkCount++;
        }
        var isBar = totalRows > 0 && darkCount >= totalRows * 0.55;
        if (isBar) {
          if (runStartX < 0) runStartX = xx2;
          runLastX = xx2;
        } else if (runStartX >= 0) {
          bars.push((runStartX + runLastX) / 2);
          runStartX = -1;
        }
      }
      if (runStartX >= 0) bars.push((runStartX + runLastX) / 2);
      // 가장자리 여백의 세로선은 제외
      bars = bars.filter(function (bx) { return bx > bestStart + 6 && bx < bestEnd - 6; });
      // 2픽셀 이내 중복 제거
      var barsClean = [];
      bars.forEach(function (bx) { if (!barsClean.length || bx - barsClean[barsClean.length - 1] > 3) barsClean.push(bx); });

      var edges = [bestStart].concat(barsClean).concat([bestEnd]);
      for (var bi = 1; bi < edges.length - 1; bi++) {
        var ln = document.createElement('div');
        ln.className = 'measure-line';
        ln.style.left = barsClean[bi - 1] + 'px';
        ln.style.top = Math.max(0, top - 3) + 'px';
        ln.style.height = (bottom - top + 6) + 'px';
        overlay.appendChild(ln);
      }
      for (var mi = 0; mi < edges.length - 1; mi++) {
        var segW = edges[mi + 1] - edges[mi];
        if (segW < 14) continue;
        totalMeasures++;
        if (segW >= 26) {
          var tag = document.createElement('div');
          tag.className = 'measure-tag';
          tag.textContent = String(totalMeasures);
          tag.style.left = (edges[mi] + 3) + 'px';
          tag.style.top = Math.max(12, top - 3) + 'px';
          overlay.appendChild(tag);
        }
      }
    });

    setAnalysisInfo(
      '<strong>오선 ' + staves.length + '단, 마디 영역 ' + totalMeasures + '개를 찾았어요.</strong> (페이지 픽셀에서 가로선 밀도와 세로 마디선을 실제로 측정했어요)<br>' +
      '이 분석은 오선과 마디의 <b>위치</b>만 찾아요. 음표를 자동으로 읽어 정답을 만들지는 않아요. ' +
      '음이 확실하지 않으면 아래 <b>[마디 직접 확인/입력 도우미]</b>로 악보를 보며 직접 확인해 입력해 주세요.', false);
  }

  /* ---------- 마디 직접 확인/입력 도우미 ---------- */
  function defaultFinger(hand, midi) {
    var pc = ((midi % 12) + 12) % 12;
    if (hand === 'R') {
      var mR = { 0: 1, 2: 2, 4: 3, 5: 4, 7: 5, 9: 5, 11: 5 };
      return mR[pc] || 1;
    }
    var mL = { 0: 5, 2: 4, 4: 3, 5: 2, 7: 1, 9: 1, 11: 1 };
    return mL[pc] || 5;
  }

  function buildBuilderNotes() {
    var box = $('b-notes');
    box.innerHTML = '';
    for (var m = KB_LOW; m <= KB_HIGH; m++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'b-note' + (isBlack(m) ? ' sharp' : '');
      b.dataset.midi = String(m);
      b.setAttribute('aria-label', S.solfege(m) + ' ' + S.midiToNote(m));
      b.textContent = S.solfege(m) + ' ' + S.midiToNote(m);
      b.addEventListener('click', function () {
        var midi = parseInt(this.dataset.midi, 10);
        state.builder.items.push({
          hand: state.builder.hand,
          note: S.midiToNote(midi),
          midi: midi,
          finger: defaultFinger(state.builder.hand, midi),
          dur: parseFloat($('b-dur').value) || 1
        });
        renderBuilderList();
      });
      box.appendChild(b);
    }
  }

  function renderBuilderList() {
    var list = $('b-list');
    list.innerHTML = '';
    state.builder.items.forEach(function (it, idx) {
      var row = document.createElement('div');
      row.className = 'b-item';
      var handTxt = it.hand === 'R' ? '오른손' : '왼손';
      var sel = '<select aria-label="손가락 번호">';
      for (var f = 1; f <= 5; f++) sel += '<option value="' + f + '"' + (it.finger === f ? ' selected' : '') + '>' + f + '번</option>';
      sel += '</select>';
      row.innerHTML = '<span class="hand-tag">' + handTxt + '</span><b>' + S.solfege(it.midi) + '(' + it.note + ')</b>' + sel +
        '<span>' + it.dur + '박</span>';
      row.querySelector('select').addEventListener('change', function (e) {
        state.builder.items[idx].finger = parseInt(e.target.value, 10);
      });
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'rm';
      rm.textContent = '삭제';
      rm.addEventListener('click', function () { state.builder.items.splice(idx, 1); renderBuilderList(); });
      row.appendChild(rm);
      list.appendChild(row);
    });
    $('b-start').disabled = state.builder.items.length === 0;
  }

  function startBuilderPractice() {
    var items = state.builder.items;
    if (!items.length) return;
    var timeSig = $('b-time').value;
    var parts = timeSig.split('/');
    var beatsPerMeasure = parseInt(parts[0], 10);
    var beatUnit = parts[1] === '8' ? '8분음표' : '4분음표';
    var tracks = { R: [], L: [] };
    items.forEach(function (it) { tracks[it.hand].push(it); });
    function trackStr(arr) {
      if (!arr.length) return '';
      return arr.map(function (it) { return it.note + '/' + it.finger + ':' + it.dur; }).join(' ');
    }
    var def = {
      id: 'custom',
      title: '직접 입력한 마디',
      composer: $('b-clef').value + ' · ' + $('b-key').value + ' · ' + timeSig + '박자',
      genre: '직접 입력',
      level: '직접 입력',
      beginner: false,
      tempo: 84,
      timeSig: timeSig,
      beatsPerMeasure: beatsPerMeasure,
      beatUnit: beatUnit,
      pickup: 0,
      description: 'PDF 악보를 보며 직접 확인해 입력한 음으로 만든 연습이에요. 이 내용은 저장되지 않고 새로고침하면 사라져요.',
      handTips: {
        right: '높은음자리표에서 읽은 오른손 음이에요. 손가락 번호를 확인하며 천천히 눌러요.',
        left: '낮은음자리표에서 읽은 왼손 음이에요. 손가락 번호를 확인하며 천천히 눌러요.'
      },
      moveHints: {},
      tracks: { R: trackStr(tracks.R), L: trackStr(tracks.L) }
    };
    var song = S.buildSong(def);
    song.isBuiltin = false;
    var mode = (def.tracks.R && def.tracks.L) ? 'both' : (def.tracks.L ? 'left' : 'right');
    startSong(song, { mode: mode });
  }

  /* ------------------------------------------------------------------ *
   *  화면 전환
   * ------------------------------------------------------------------ */
  function setView(view) {
    if (state.view === 'practice' && view !== 'practice') {
      stopMic(true);
      stopPerformance();
      releaseAllVoices();
      closeAiSheet();
      state.song = null;
      state.steps = [];
      state.stepIndex = 0;
      state.satisfied = {};
      state.stats = newStats();
      state.finished = false;
      state.ai = [];
      $('score-strip').innerHTML = '';
      $('feedback').textContent = '';
      $('guide-line').textContent = '';
      $('summary').hidden = true;
    }
    if (state.view === 'pdf' && view !== 'pdf') {
      destroyPdfDoc();
      resetPdfViewer();
      state.builder.items = [];
      renderBuilderList();
      $('pdf-url').value = '';
      setPdfStatus('아직 불러온 악보가 없어요.', '');
    }
    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) views[i].classList.remove('active');
    $('view-' + view).classList.add('active');
    state.view = view;
    window.scrollTo(0, 0);
  }

  function openAiSheet() {
    $('ai-panel').classList.add('open');
    $('ai-backdrop').classList.add('open');
    var chat = $('ai-chat');
    chat.scrollTop = chat.scrollHeight;
  }
  function closeAiSheet() {
    $('ai-panel').classList.remove('open');
    $('ai-backdrop').classList.remove('open');
  }

  /* ------------------------------------------------------------------ *
   *  초기화 / 이벤트 연결
   * ------------------------------------------------------------------ */
  function init() {
    buildKeyboard();
    $('hand-rh').innerHTML = buildHandSvg('R');
    $('hand-lh').innerHTML = buildHandSvg('L');
    renderGenreChips();
    renderBuiltinSongs();
    renderExternalGuides();
    buildBuilderNotes();
    renderBuilderList();

    // 홈 검색
    $('home-search').addEventListener('input', function (e) {
      state.home.query = e.target.value.trim();
      $('search-clear').hidden = !state.home.query;
      renderBuiltinSongs();
    });
    $('search-clear').addEventListener('click', function () {
      $('home-search').value = '';
      state.home.query = '';
      $('search-clear').hidden = true;
      renderBuiltinSongs();
    });
    $('beginner-toggle').addEventListener('click', function () {
      state.home.beginner = !state.home.beginner;
      this.setAttribute('aria-pressed', state.home.beginner ? 'true' : 'false');
      this.classList.toggle('active', state.home.beginner);
      renderBuiltinSongs();
    });
    document.querySelectorAll('[data-goto="pdf"]').forEach(function (b) {
      b.addEventListener('click', function () { setView('pdf'); });
    });

    // 연습 화면 버튼
    $('btn-back-home').addEventListener('click', function () { setView('home'); });
    $('btn-restart').addEventListener('click', function () { resetFrom(0, false); });
    $('btn-repeat-measure').addEventListener('click', function () {
      var step = state.finished ? state.steps[state.steps.length - 1] : currentStep();
      if (!step) return;
      var m = step.measure;
      var idx = 0;
      for (var i = 0; i < state.steps.length; i++) if (state.steps[i].measure === m) { idx = i; break; }
      resetFrom(idx, true);
    });
    $('btn-repeat-wrong').addEventListener('click', function () {
      var ms = Object.keys(state.stats.wrongMeasures).map(Number).sort(function (a, b) { return a - b; });
      if (!ms.length) return;
      var target = ms[0];
      var idx = 0;
      for (var i = 0; i < state.steps.length; i++) if (state.steps[i].measure === target) { idx = i; break; }
      resetFrom(idx, true);
    });
    $('btn-label-toggle').addEventListener('click', function () {
      state.labelMode = state.labelMode === 'solfege' ? 'name' : 'solfege';
      updateLabelMode();
    });
    $('btn-center-c').addEventListener('click', function () { scrollKeyboardTo(60, true); });
    $('btn-oct-prev').addEventListener('click', function () {
      var wrap = $('kb-scroll');
      wrap.scrollLeft = Math.max(0, wrap.scrollLeft - wrap.clientWidth * 0.7);
    });
    $('btn-oct-next').addEventListener('click', function () {
      var wrap = $('kb-scroll');
      wrap.scrollLeft = wrap.scrollLeft + wrap.clientWidth * 0.7;
    });
    $('btn-mic').addEventListener('click', function () {
      if (mic.running) stopMic(false); else startMic();
    });
    $('btn-midi').addEventListener('click', connectMidi);

    // AI 선생님
    var quick = $('ai-quick');
    quick.innerHTML = '';
    QUICK_QUESTIONS.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = q.label;
      b.addEventListener('click', function () { askAi(q.intent, q.label); });
      quick.appendChild(b);
    });
    $('ai-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('ai-input');
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      askAi(detectIntent(text), text);
    });
    $('ai-play-btn').addEventListener('click', function () {
      var c = aiCtx();
      if (!c.step) return;
      var notes = c.step.notes.filter(function (n) { return !state.satisfied[noteKey(n)]; });
      if (!notes.length) notes = c.step.notes;
      playSoundList(notes.map(function (n) { return n.midi; }));
    });
    $('ai-open-btn').addEventListener('click', openAiSheet);
    $('ai-close-btn').addEventListener('click', closeAiSheet);
    $('ai-backdrop').addEventListener('click', closeAiSheet);

    // PDF 화면
    $('btn-pdf-back').addEventListener('click', function () { setView('home'); });
    $('btn-pdf-url').addEventListener('click', loadPdfFromUrl);
    $('pdf-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) { loadPdfFromFile(f); }
      e.target.value = '';
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-pdf-action="pick"]') : null;
      if (t) $('pdf-file').click();
    });
    $('pdf-prev').addEventListener('click', function () {
      if (pdf.doc && pdf.pageNum > 1) { pdf.pageNum--; renderPdfPage(); }
    });
    $('pdf-next').addEventListener('click', function () {
      if (pdf.doc && pdf.pageNum < pdf.total) { pdf.pageNum++; renderPdfPage(); }
    });
    $('pdf-zoom-in').addEventListener('click', function () {
      if (!pdf.doc) return;
      pdf.zoom = Math.min(3, pdf.zoom * 1.2);
      renderPdfPage();
    });
    $('pdf-zoom-out').addEventListener('click', function () {
      if (!pdf.doc) return;
      pdf.zoom = Math.max(0.5, pdf.zoom / 1.2);
      renderPdfPage();
    });
    $('pdf-fit').addEventListener('click', function () {
      if (!pdf.doc) return;
      pdf.zoom = 1;
      renderPdfPage();
    });
    $('btn-pdf-analyze').addEventListener('click', analyzePdfPage);

    // 빌더
    document.querySelectorAll('#b-hand-row .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        state.builder.hand = b.dataset.hand;
        document.querySelectorAll('#b-hand-row .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
        $('b-clef').value = state.builder.hand === 'R' ? '높은음자리표' : '낮은음자리표';
      });
    });
    $('b-undo').addEventListener('click', function () {
      state.builder.items.pop();
      renderBuilderList();
    });
    $('b-clear').addEventListener('click', function () {
      state.builder.items = [];
      renderBuilderList();
    });
    $('b-start').addEventListener('click', startBuilderPractice);

    // MIDI 지원 상태 문구
    if ('requestMIDIAccess' in navigator) {
      setMidiStatus('이 브라우저는 Web MIDI를 지원해요. [MIDI 피아노 연결]을 누르면 USB·블루투스 피아노를 연결해요.');
    } else {
      setMidiStatus('이 브라우저는 Web MIDI를 지원하지 않아요. 마이크나 가상 건반으로 연습해 주세요.');
    }

    // 페이지 숨김/종료 시 마이크와 소리 정리
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopMic(false);
        stopPerformance();
      }
    });
    window.addEventListener('pagehide', function () {
      stopMic(true);
      stopPerformance();
      releaseAllVoices();
    });
    window.addEventListener('beforeunload', function () {
      stopMic(true);
      stopPerformance();
      releaseAllVoices();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

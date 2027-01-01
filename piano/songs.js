/* AI 피아노 선생님 — 내장 연주곡 데이터 (퍼블릭 도메인 / 전래동요 / 자체 편곡)
 * 모든 데이터는 메모리에만 존재합니다. 저장소(localStorage 등) 사용 없음.
 */
(function (global) {
  'use strict';

  var NOTE_RE = /^([A-G]#?)(-?\d)$/;
  var BASE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  var NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var SOLFEGE = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'];

  function noteToMidi(name) {
    var m = NOTE_RE.exec(name);
    if (!m) throw new Error('잘못된 음이름: ' + name);
    return (parseInt(m[2], 10) + 1) * 12 + BASE[m[1]];
  }
  function midiToNote(midi) {
    return NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
  }
  function solfege(midi) {
    return SOLFEGE[midi % 12];
  }
  function solfegeOf(name) {
    return SOLFEGE[noteToMidi(name) % 12];
  }
  function freq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* 트랙 문자열 표기:
   *   C4/1:1       → 음 C4, 손가락 1번, 길이 1박
   *   r:1          → 1박 쉼
   *   [C4/1+E4/3]:2 → 같은 손으로 두 음 동시에(2박)
   *   |            → 마디 구분용(읽을 때 무시)
   */
  function parseTrack(src, hand) {
    var events = [];
    var t = 0;
    var tokens = src.replace(/\|/g, ' ').split(/\s+/);
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (!tok) continue;
      if (tok.charAt(0) === 'r' && tok.charAt(1) === ':') {
        t += parseFloat(tok.slice(2));
        continue;
      }
      var notes = [];
      var dur;
      if (tok.charAt(0) === '[') {
        var mc = /^\[(.+)\]:([\d.]+)$/.exec(tok);
        if (!mc) throw new Error('잘못된 코드 표기: ' + tok);
        dur = parseFloat(mc[2]);
        var parts = mc[1].split('+');
        for (var p = 0; p < parts.length; p++) {
          var pf = parts[p].split('/');
          notes.push({ note: pf[0], finger: parseInt(pf[1], 10) });
        }
      } else {
        var mn = /^([A-G]#?-?\d)\/(\d):([\d.]+)$/.exec(tok);
        if (!mn) throw new Error('잘못된 음표 표기: ' + tok);
        notes.push({ note: mn[1], finger: parseInt(mn[2], 10) });
        dur = parseFloat(mn[3]);
      }
      for (var k = 0; k < notes.length; k++) {
        var midi = noteToMidi(notes[k].note);
        events.push({
          t: t,
          dur: dur,
          hand: hand,
          note: notes[k].note,
          midi: midi,
          finger: notes[k].finger,
          solfege: solfege(midi)
        });
      }
      t += dur;
    }
    return events;
  }

  function buildSong(def) {
    var events = [];
    var hands = ['R', 'L'];
    for (var h = 0; h < hands.length; h++) {
      var hand = hands[h];
      if (!def.tracks[hand]) continue;
      var evs = parseTrack(def.tracks[hand], hand);
      for (var i = 0; i < evs.length; i++) events.push(evs[i]);
    }
    events.sort(function (a, b) {
      if (a.t !== b.t) return a.t - b.t;
      return a.hand === 'R' ? -1 : 1;
    });
    var beatsPerMeasure = def.beatsPerMeasure || 4;
    var pickup = def.pickup || 0;
    var maxMeasure = 1;
    for (var j = 0; j < events.length; j++) {
      var e = events[j];
      e.measure = e.t < pickup - 1e-6 ? 0 : Math.floor((e.t - pickup + 1e-6) / beatsPerMeasure) + 1;
      if (e.measure > maxMeasure) maxMeasure = e.measure;
    }
    var unitScale = def.beatUnit === '8분음표' ? 0.5 : 1;
    def.events = events;
    def.measureCount = maxMeasure;
    def.beatMs = (60000 / def.tempo) * unitScale; // 한 박 길이(ms)
    def.songId = def.id;
    def.isBuiltin = true;
    return def;
  }

  var SONG_DEFS = [
    {
      id: 'twinkle',
      title: '작은 별',
      composer: '프랑스 전래동요',
      genre: '동요 및 쉬운 연습곡',
      level: '입문',
      beginner: true,
      tempo: 96,
      timeSig: '4/4',
      beatsPerMeasure: 4,
      beatUnit: '4분음표',
      pickup: 0,
      description: '반짝반짝 작은 별 멜로디를 오른손으로, 왼손은 마디마다 긴 음 하나로 받쳐요. 처음 피아노를 배울 때 가장 좋은 첫 곡이에요.',
      handTips: {
        right: '엄지(1번)를 가운데 도(C4)에 두고, 1~5번 손가락을 도·레·미·파·솔 자리에 가볍게 올려요. 손목은 힘을 빼고 둥글게 유지해요.',
        left: '새끼(5번)를 낮은 도(C3)에, 엄지(1번)를 솔(G3)에 두고 마디마다 긴 음을 천천히 눌러요.'
      },
      moveHints: {
        'A4': '라(A4)는 5번(새끼)을 살짝 펴서 옆 건반까지 닿게 해요.'
      },
      tracks: {
        R: 'C4/1:1 C4/1:1 G4/5:1 G4/5:1 | A4/5:1 A4/5:1 G4/5:2 | F4/4:1 F4/4:1 E4/3:1 E4/3:1 | D4/2:1 D4/2:1 C4/1:2 | ' +
           'G4/5:1 G4/5:1 F4/4:1 F4/4:1 | E4/3:1 E4/3:1 D4/2:2 | G4/5:1 G4/5:1 F4/4:1 F4/4:1 | E4/3:1 E4/3:1 D4/2:2 | ' +
           'C4/1:1 C4/1:1 G4/5:1 G4/5:1 | A4/5:1 A4/5:1 G4/5:2 | F4/4:1 F4/4:1 E4/3:1 E4/3:1 | D4/2:1 D4/2:1 C4/1:2',
        L: 'C3/5:4 | C3/5:4 | F3/2:2 C3/5:2 | C3/5:4 | G3/1:2 F3/2:2 | C3/5:2 G3/1:2 | G3/1:2 F3/2:2 | C3/5:2 G3/1:2 | ' +
           'C3/5:4 | C3/5:4 | F3/2:2 C3/5:2 | C3/5:4'
      }
    },
    {
      id: 'nabiya',
      title: '나비야',
      composer: '독일 민요 (한스첸 클라인)',
      genre: '동요 및 쉬운 연습곡',
      level: '입문',
      beginner: true,
      tempo: 104,
      timeSig: '4/4',
      beatsPerMeasure: 4,
      beatUnit: '4분음표',
      pickup: 0,
      description: '나비야 나비야~ 귀에 익은 멜로디를 도~솔 다섯 손가락 안에서 칠 수 있어요. 왼손은 마디마다 긴 음으로 받쳐요.',
      handTips: {
        right: '엄지(1번)를 가운데 도(C4)에 두면 1~5번이 도·레·미·파·솔 자리에 그대로 놓여요.',
        left: '새끼(5번)를 낮은 도(C3)에, 엄지(1번)를 솔(G3)에 두고 한 마디에 한 번 긴 음으로 받쳐요.'
      },
      moveHints: {},
      tracks: {
        R: 'G4/5:1 E4/3:0.5 E4/3:0.5 F4/4:1 D4/2:0.5 D4/2:0.5 | C4/1:0.5 D4/2:0.5 E4/3:0.5 F4/4:0.5 G4/5:0.5 G4/5:0.5 G4/5:1 | ' +
           'G4/5:1 E4/3:0.5 E4/3:0.5 E4/3:0.5 F4/4:0.5 D4/2:0.5 D4/2:0.5 | C4/1:0.5 E4/3:0.5 G4/5:0.5 G4/5:0.5 E4/3:0.5 E4/3:0.5 E4/3:1 | ' +
           'D4/2:1 D4/2:0.5 D4/2:0.5 D4/2:0.5 D4/2:0.5 E4/3:0.5 F4/4:0.5 | E4/3:0.5 E4/3:0.5 E4/3:0.5 E4/3:0.5 E4/3:0.5 F4/4:0.5 G4/5:1 | ' +
           'G4/5:1 E4/3:0.5 E4/3:0.5 F4/4:1 D4/2:0.5 D4/2:0.5 | C4/1:0.5 E4/3:0.5 G4/5:0.5 G4/5:0.5 C4/1:0.5 C4/1:0.5 C4/1:1',
        L: 'C3/5:4 | C3/5:4 | C3/5:4 | C3/5:4 | G3/1:4 | C3/5:4 | G3/1:4 | C3/5:4'
      }
    },
    {
      id: 'joy',
      title: '환희의 송가',
      composer: '베토벤',
      genre: '클래식',
      level: '입문',
      beginner: true,
      tempo: 100,
      timeSig: '4/4',
      beatsPerMeasure: 4,
      beatUnit: '4분음표',
      pickup: 0,
      description: '베토벤 교향곡 9번의 주제를 다장조 도~솔 자리에서 양손으로 쉽게 편곡했어요. (퍼블릭 도메인)',
      handTips: {
        right: '엄지(1번)를 가운데 도(C4)에 두고 도·레·미·파·솔 자리에서 손을 거의 옮기지 않아요.',
        left: '새끼(5번)를 낮은 도(C3)에, 엄지(1번)를 솔(G3)에 두고 마디마다 긴 음으로 화음을 받쳐요.'
      },
      moveHints: {},
      tracks: {
        R: 'E4/3:1 E4/3:1 F4/4:1 G4/5:1 | G4/5:1 F4/4:1 E4/3:1 D4/2:1 | C4/1:1 C4/1:1 D4/2:1 E4/3:1 | E4/3:1.5 D4/2:0.5 D4/2:2 | ' +
           'E4/3:1 E4/3:1 F4/4:1 G4/5:1 | G4/5:1 F4/4:1 E4/3:1 D4/2:1 | C4/1:1 C4/1:1 D4/2:1 E4/3:1 | D4/2:1.5 C4/1:0.5 C4/1:2',
        L: 'C3/5:4 | G3/1:4 | C3/5:4 | G3/1:4 | C3/5:4 | G3/1:4 | C3/5:4 | C3/5:4'
      }
    },
    {
      id: 'elise',
      title: '엘리제를 위하여 (도입부)',
      composer: '베토벤',
      genre: '클래식',
      level: '초급',
      beginner: false,
      tempo: 72,
      timeSig: '3/8',
      beatsPerMeasure: 3,
      beatUnit: '8분음표',
      pickup: 1,
      description: '누구나 아는 도입부를 쉬운 양손 편곡으로 담았어요. 검은 건반 레#(D#5)과 솔#(G#4)이 나와요. 원곡은 3/8박자예요.',
      handTips: {
        right: '5번(새끼)을 높은 미(E5) 근처에 두고, 레#(D#5)은 4번(약지)으로 눌러요. 도(C4)·미(E4)는 엄지(1번)로 옮겨서 쳐요.',
        left: '5번(새끼)을 미(E3)에, 2번(검지)을 라(A3)에 두고 가단조 화음(라-미-라)과 마(E-솔#-시)를 번갈아 받쳐요.'
      },
      moveHints: {
        'D#5': '레#(D#5)은 4번(약지)으로 검은 건반을 눌러요.',
        'G#4': '솔#(G#4)은 3번(중지)으로 검은 건반을 눌러요.',
        'E5': '높은 미(E5)는 5번(새끼)으로 눌러요.',
        'C4': '엄지(1번)를 도(C4)로 살짝 옮겨요.',
        'E4': '엄지(1번)를 미(E4)로 옮겨요.',
        'B3': '엄지(1번)를 시(B3)에 둬요.'
      },
      tracks: {
        R: 'E5/5:0.5 D#5/4:0.5 | E5/5:0.5 D#5/4:0.5 E5/5:0.5 B4/2:0.5 D5/3:0.5 C5/2:0.5 | A4/1:1 C4/1:0.5 E4/2:0.5 A4/3:0.5 r:0.5 | ' +
           'B4/4:1 E4/1:0.5 G#4/3:0.5 B4/4:0.5 r:0.5 | C5/5:1 E4/1:0.5 E5/5:0.5 D#5/4:0.5 r:0.5 | ' +
           'E5/5:0.5 D#5/4:0.5 E5/5:0.5 B4/2:0.5 D5/3:0.5 C5/2:0.5 | A4/1:1 C4/1:0.5 E4/2:0.5 A4/3:0.5 r:0.5 | ' +
           'B4/4:1 E4/1:0.5 C5/5:0.5 B4/4:0.5 r:0.5 | A4/1:3',
        L: 'r:1 | A3/2:1 E3/5:1 A3/2:1 | A3/2:1 E3/5:1 A3/2:1 | E3/5:1 G#3/3:1 B3/1:1 | E3/5:1 G#3/3:1 E3/5:1 | ' +
           'A3/2:1 E3/5:1 A3/2:1 | A3/2:1 E3/5:1 A3/2:1 | A3/2:1 E3/5:1 A3/2:1 | A3/2:2 E3/5:1'
      }
    },
    {
      id: 'airplane',
      title: '비행기',
      composer: '미국 전래동요 (메리에게는 어린 양)',
      genre: '동요 및 쉬운 연습곡',
      level: '입문',
      beginner: true,
      tempo: 104,
      timeSig: '4/4',
      beatsPerMeasure: 4,
      beatUnit: '4분음표',
      pickup: 0,
      description: '떴다 떴다 비행기! 도·레·미 세 음 중심으로 만든 쉬운 멜로디를 양손으로 쳐요.',
      handTips: {
        right: '엄지(1번)를 가운데 도(C4)에 두고, 솔(G4)만 5번(새끼)으로 살짝 펴서 눌러요.',
        left: '새끼(5번)를 낮은 도(C3)에, 엄지(1번)를 솔(G3)에 두고 마디마다 긴 음으로 받쳐요.'
      },
      moveHints: {},
      tracks: {
        R: 'E4/3:1 D4/2:1 C4/1:1 D4/2:1 | E4/3:1 E4/3:1 E4/3:2 | D4/2:1 D4/2:1 D4/2:2 | E4/3:1 G4/5:1 G4/5:2 | ' +
           'E4/3:1 D4/2:1 C4/1:1 D4/2:1 | E4/3:1 E4/3:1 E4/3:2 | D4/2:1 D4/2:1 E4/3:1 D4/2:1 | C4/1:2 C4/1:2',
        L: 'C3/5:4 | C3/5:4 | G3/1:4 | C3/5:4 | C3/5:4 | C3/5:4 | G3/1:4 | C3/5:4'
      }
    },
    {
      id: 'finger',
      title: '다장조 손가락 풀기',
      composer: '기초 연습곡',
      genre: '동요 및 쉬운 연습곡',
      level: '입문',
      beginner: true,
      tempo: 90,
      timeSig: '4/4',
      beatsPerMeasure: 4,
      beatUnit: '4분음표',
      pickup: 0,
      description: '양손으로 도·레·미·파·솔을 올라갔다 내려오는 손가락 풀기예요. 오른손 1-2-3-4-5, 왼손 5-4-3-2-1 순서로 움직여요.',
      handTips: {
        right: '엄지(1번)가 가운데 도(C4), 새끼(5번)가 솔(G4)에 오도록 올리고 손가락을 차례로 하나씩 눌러요.',
        left: '새끼(5번)가 낮은 도(C3), 엄지(1번)가 솔(G3)에 오도록 올리고 오른손과 같은 순간에 눌러요.'
      },
      moveHints: {},
      tracks: {
        R: 'C4/1:1 D4/2:1 E4/3:1 F4/4:1 | G4/5:1 F4/4:1 E4/3:1 D4/2:1 | C4/1:1 D4/2:1 E4/3:1 F4/4:1 | G4/5:1 F4/4:1 E4/3:1 D4/2:1 | C4/1:4',
        L: 'C3/5:1 D3/4:1 E3/3:1 F3/2:1 | G3/1:1 F3/2:1 E3/3:1 D3/4:1 | C3/5:1 D3/4:1 E3/3:1 F3/2:1 | G3/1:1 F3/2:1 E3/3:1 D3/4:1 | C3/5:4'
      }
    }
  ];

  var SONGS = SONG_DEFS.map(buildSong);

  var GENRES = ['한국 가요', '해외 팝송', '클래식', '영화 및 드라마 OST', '동요 및 쉬운 연습곡'];

  /* 외부 합법 악보 안내 — 실제 공식 홈/검색 URL만 사용 */
  var EXTERNAL_GUIDES = [
    {
      genre: '한국 가요',
      note: 'K-POP·가요는 정식 악보 판매처에서 곡별로 구매할 수 있어요.',
      links: [
        { label: '마피아니스트 K-POP 악보', url: 'https://www.mapianist.com/sheet?category=kpop' },
        { label: '악보바다', url: 'https://www.akbobada.com/' },
        { label: 'MuseScore에서 K-POP 검색', url: 'https://musescore.com/sheetmusic?text=K-POP' }
      ]
    },
    {
      genre: '해외 팝송',
      note: '해외 팝송은 MuseScore 검색과 Musicnotes 같은 정식 악보 사이트를 이용해 보세요.',
      links: [
        { label: 'MuseScore에서 팝송 검색', url: 'https://musescore.com/sheetmusic?text=pop' },
        { label: 'Musicnotes (정식 판매)', url: 'https://www.musicnotes.com/' }
      ]
    },
    {
      genre: '영화 및 드라마 OST',
      note: 'OST는 마피아니스트·악보바다·MuseScore에서 찾을 수 있어요. 곡별 이용 조건을 확인해 주세요.',
      links: [
        { label: '마피아니스트 악보 목록', url: 'https://www.mapianist.com/sheet' },
        { label: '악보바다', url: 'https://www.akbobada.com/' },
        { label: 'MuseScore에서 OST 검색', url: 'https://musescore.com/sheetmusic?text=OST' }
      ]
    },
    {
      genre: '클래식',
      note: '저작권이 끝난 클래식은 IMSLP에서 무료 퍼블릭 도메인 악보를 찾을 수 있어요.',
      links: [
        { label: 'IMSLP 퍼블릭 도메인 악보 검색', url: 'https://imslp.org/wiki/Special:Search' },
        { label: 'MuseScore에서 클래식 검색', url: 'https://musescore.com/sheetmusic?text=classical' }
      ]
    }
  ];

  global.PianoSongs = {
    SONGS: SONGS,
    GENRES: GENRES,
    EXTERNAL_GUIDES: EXTERNAL_GUIDES,
    noteToMidi: noteToMidi,
    midiToNote: midiToNote,
    solfege: solfege,
    solfegeOf: solfegeOf,
    freq: freq,
    buildSong: buildSong
  };
})(typeof window !== 'undefined' ? window : globalThis);

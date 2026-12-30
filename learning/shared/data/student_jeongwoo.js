/* 우리 가족 학습센터 · 정우 전용 데이터 (이 학생 1명의 정보만 담김) */
(function () {
  var S = {
  "id": "jeongwoo",
  "name": "정우",
  "order": 2,
  "color": "#49AA89",
  "soft": "#E6F6F0",
  "deep": "#2F7F64",
  "defaultLevels": {
    "english": "기본",
    "chinese": "기초",
    "math": "기본",
    "reading": "기본"
  },
  "gradeByYear": {
    "2026": "중1",
    "2027": "중2"
  },
  "startDate": "2026-12-29",
  "days": {
    "1": {
      "label": "Day 1",
      "date": "2026-12-29",
      "chineseDay": 1,
      "english": {
        "title": "영단어 3개",
        "words": [
          {
            "word": "curious",
            "ipa": "/ˈkjʊriəs/",
            "pos": "형용사",
            "ko": "궁금한, 호기심 많은",
            "example": "I am curious about how the machine works.",
            "exampleKo": "나는 그 기계가 어떻게 작동하는지 궁금하다."
          },
          {
            "word": "encourage",
            "ipa": "/ɪnˈkɜːrɪdʒ/",
            "pos": "동사",
            "ko": "격려하다, 용기를 주다",
            "example": "My teacher encouraged me to try again.",
            "exampleKo": "선생님은 내가 다시 도전하도록 격려하셨다."
          },
          {
            "word": "solution",
            "ipa": "/səˈluːʃn/",
            "pos": "명사",
            "ko": "해결책, 풀이",
            "example": "There is more than one solution to this problem.",
            "exampleKo": "이 문제에는 해결책이 하나 이상 있다."
          }
        ]
      },
      "math": {
        "unit": "중2-1 지수법칙·단항식/다항식의 계산",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "a² × a³을 간단히 하세요.",
            "answer": "a⁵",
            "accept": [
              "a⁵"
            ],
            "hint": "밑이 같은 수를 곱하면 지수를 더해요: aᵐ × aⁿ = aᵐ⁺ⁿ.",
            "steps": [
              "a² × a³ = a^(2+3)",
              "= a⁵"
            ],
            "similar": {
              "q": "a⁴ × a²을 간단히 하세요.",
              "answer": "a⁶",
              "accept": [
                "a⁶"
              ],
              "steps": [
                "a⁴ × a² = a^(4+2)",
                "= a⁶"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "6x²y ÷ 2xy 를 간단히 하세요. (분수 6x²y / 2xy)",
            "answer": "3x",
            "accept": [
              "3x"
            ],
            "hint": "계수는 계수끼리, 문자는 문자끼리 나눠요: 6÷2, x²÷x, y÷y.",
            "steps": [
              "6x²y ÷ 2xy = (6÷2) × (x²÷x) × (y÷y)",
              "= 3 × x^(2−1) × 1",
              "= 3x"
            ],
            "similar": {
              "q": "8x³y ÷ 4xy를 간단히 하세요.",
              "answer": "2x²",
              "accept": [
                "2x²"
              ],
              "steps": [
                "8x³y ÷ 4xy = (8÷4) × (x³÷x) × (y÷y)",
                "= 2 × x^(3−1) × 1",
                "= 2x²"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "3(x − 2) + 2(x + 5)를 간단히 하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "5x + 4",
            "accept": [
              "5x + 4"
            ],
            "hint": "분배법칙으로 괄호를 먼저 풀어요: 3·x, 3·(−2), 2·x, 2·5.",
            "steps": [
              "분배법칙: 3(x − 2) = 3x − 6, 2(x + 5) = 2x + 10",
              "= 3x − 6 + 2x + 10",
              "동류항끼리 모아서 (3x + 2x) + (−6 + 10)",
              "= 5x + 4"
            ],
            "similar": {
              "q": "4(x − 1) + 3(x + 2)를 간단히 하세요.",
              "answer": "7x + 2",
              "accept": [
                "7x + 2"
              ],
              "steps": [
                "분배법칙: 4(x − 1) = 4x − 4, 3(x + 2) = 3x + 6",
                "= 4x − 4 + 3x + 6",
                "= (4x + 3x) + (−4 + 6)",
                "= 7x + 2"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "시간 속의 너에게",
        "author": "김문경 외 4인",
        "publisher": "사계절",
        "pages": "1~20쪽",
        "words": [
          {
            "word": "유전자",
            "meaning": "부모에게서 물려받는 몸의 설계 정보"
          },
          {
            "word": "호흡기",
            "meaning": "숨을 쉬게 도와주는 기계·기관"
          },
          {
            "word": "표제작",
            "meaning": "책 제목이 된 대표 이야기"
          }
        ],
        "questions": [
          "오늘 읽은 작품에서 인물이 처한 특별한 상황은 무엇인가요?",
          "주인공이 간절히 바라는 것은 무엇인가요?"
        ]
      }
    },
    "2": {
      "label": "Day 2",
      "date": "2026-12-30",
      "chineseDay": 2,
      "english": {
        "title": "영단어 15개",
        "words": [
          {
            "word": "describe",
            "ipa": "/dɪˈskraɪb/",
            "pos": "동사",
            "ko": "묘사하다, 설명하다",
            "example": "Can you describe your favorite place?",
            "exampleKo": "가장 좋아하는 장소를 묘사해 줄 수 있니?"
          },
          {
            "word": "explain",
            "ipa": "/ɪkˈspleɪn/",
            "pos": "동사",
            "ko": "설명하다",
            "example": "Please explain the steps in order.",
            "exampleKo": "단계를 순서대로 설명해 주세요."
          },
          {
            "word": "compare",
            "ipa": "/kəmˈper/",
            "pos": "동사",
            "ko": "비교하다",
            "example": "Compare your answer with the example.",
            "exampleKo": "네 답을 예시와 비교해 보세요."
          },
          {
            "word": "improve",
            "ipa": "/ɪmˈpruːv/",
            "pos": "동사",
            "ko": "향상시키다, 개선하다",
            "example": "Reading every day will improve your writing.",
            "exampleKo": "매일 독서하면 글쓰기가 향상될 것이다."
          },
          {
            "word": "prevent",
            "ipa": "/prɪˈvent/",
            "pos": "동사",
            "ko": "예방하다, 막다",
            "example": "Washing your hands can prevent a cold.",
            "exampleKo": "손을 씻으면 감기를 예방할 수 있다."
          },
          {
            "word": "suggest",
            "ipa": "/səˈdʒest/",
            "pos": "동사",
            "ko": "제안하다",
            "example": "I suggest we start with an easy problem.",
            "exampleKo": "쉬운 문제부터 시작하는 것을 제안해."
          },
          {
            "word": "require",
            "ipa": "/rɪˈkwaɪər/",
            "pos": "동사",
            "ko": "요구하다, 필요로 하다",
            "example": "This job requires a lot of patience.",
            "exampleKo": "이 일은 많은 인내심을 필요로 한다."
          },
          {
            "word": "depend",
            "ipa": "/dɪˈpend/",
            "pos": "동사",
            "ko": "의존하다, ~에 달려 있다",
            "example": "Our success depends on hard work.",
            "exampleKo": "우리의 성공은 노력에 달려 있다."
          },
          {
            "word": "discover",
            "ipa": "/dɪˈskʌvər/",
            "pos": "동사",
            "ko": "발견하다",
            "example": "Scientists discover new facts every year.",
            "exampleKo": "과학자들은 매년 새로운 사실을 발견한다."
          },
          {
            "word": "imagine",
            "ipa": "/ɪˈmædʒɪn/",
            "pos": "동사",
            "ko": "상상하다",
            "example": "Imagine you are the main character.",
            "exampleKo": "네가 주인공이라고 상상해 보세요."
          },
          {
            "word": "include",
            "ipa": "/ɪnˈkluːd/",
            "pos": "동사",
            "ko": "포함하다",
            "example": "The price includes breakfast.",
            "exampleKo": "가격에는 아침 식사가 포함되어 있다."
          },
          {
            "word": "increase",
            "ipa": "/ɪnˈkriːs/",
            "pos": "동사",
            "ko": "증가하다, 늘리다",
            "example": "Practice will increase your speed.",
            "exampleKo": "연습하면 속도가 늘어날 것이다."
          },
          {
            "word": "reduce",
            "ipa": "/rɪˈduːs/",
            "pos": "동사",
            "ko": "줄이다, 감소시키다",
            "example": "We should reduce plastic waste.",
            "exampleKo": "우리는 플라스틱 쓰레기를 줄여야 한다."
          },
          {
            "word": "avoid",
            "ipa": "/əˈvɔɪd/",
            "pos": "동사",
            "ko": "피하다",
            "example": "Try to avoid careless mistakes.",
            "exampleKo": "부주의한 실수를 피하도록 해."
          },
          {
            "word": "prepare",
            "ipa": "/prɪˈper/",
            "pos": "동사",
            "ko": "준비하다",
            "example": "Let's prepare for tomorrow's test.",
            "exampleKo": "내일 시험을 준비하자."
          }
        ]
      },
      "math": {
        "unit": "중2-1 유리수와 순환소수·지수법칙",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "분수 5/6을 소수로 나타내면 순환소수가 됩니다. 이때 순환마디를 구하세요.",
            "answer": "3",
            "accept": [
              "3",
              "0.8333...",
              "0.8333…"
            ],
            "hint": "5 ÷ 6을 직접 나눠 보세요: 0.8333…",
            "steps": [
              "5 ÷ 6 = 0.8333…",
              "같은 숫자 3이 계속 반복돼요",
              "순환마디: 3"
            ],
            "similar": {
              "q": "분수 2/3을 소수로 나타낼 때 순환마디는?",
              "answer": "6",
              "accept": [
                "6"
              ],
              "steps": [
                "2 ÷ 3 = 0.6666…",
                "같은 숫자 6이 반복돼요",
                "순환마디: 6"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "(x²)³ ÷ x⁴을 간단히 하세요.",
            "answer": "x²",
            "accept": [
              "x²"
            ],
            "hint": "(xᵐ)ⁿ = xᵐⁿ, xᵐ ÷ xⁿ = xᵐ⁻ⁿ.",
            "steps": [
              "(x²)³ = x^(2×3) = x⁶",
              "x⁶ ÷ x⁴ = x^(6−4)",
              "= x²"
            ],
            "similar": {
              "q": "(x³)² ÷ x³을 간단히 하세요.",
              "answer": "x³",
              "accept": [
                "x³"
              ],
              "steps": [
                "(x³)² = x^(3×2) = x⁶",
                "x⁶ ÷ x³ = x^(6−3)",
                "= x³"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "순환소수 0.454545…을 기약분수로 나타내고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "5/11",
            "accept": [
              "5/11"
            ],
            "hint": "x = 0.454545…라 하면 100x = 45.454545… → 100x − x = 45.",
            "steps": [
              "x = 0.454545… 라 하면",
              "100x = 45.454545…",
              "100x − x = 99x = 45",
              "x = 45/99 = 5/11"
            ],
            "similar": {
              "q": "순환소수 0.363636…을 기약분수로 나타내세요.",
              "answer": "4/11",
              "accept": [
                "4/11"
              ],
              "steps": [
                "x = 0.363636… 라 하면",
                "100x = 36.363636…",
                "100x − x = 99x = 36",
                "x = 36/99 = 4/11"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "시간 속의 너에게",
        "author": "김문경 외 4인",
        "publisher": "사계절",
        "pages": "21~40쪽",
        "words": [
          {
            "word": "미래",
            "meaning": "앞으로 다가올 시간"
          },
          {
            "word": "장치",
            "meaning": "어떤 일을 하도록 만든 기계·도구"
          },
          {
            "word": "우정",
            "meaning": "친구 사이의 두터운 마음"
          }
        ],
        "questions": [
          "오늘 읽은 부분에서 두 인물의 관계는 어떻게 변하나요?",
          "인물들이 '함께 꾸었던 꿈'은 무엇이었나요?"
        ]
      }
    }
  }
};
  window.FLC_STUDENT = S;
  window.FLC_STUDENTS = window.FLC_STUDENTS || [];
  window.FLC_STUDENTS.push(S);
})();

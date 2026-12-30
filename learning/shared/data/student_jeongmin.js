/* 우리 가족 학습센터 · 정민 전용 데이터 (이 학생 1명의 정보만 담김) */
(function () {
  var S = {
  "id": "jeongmin",
  "name": "정민",
  "order": 1,
  "color": "#5F93CE",
  "soft": "#EAF2FC",
  "deep": "#3E6EA8",
  "defaultLevels": {
    "english": "응용",
    "chinese": "기초",
    "math": "응용",
    "reading": "기본"
  },
  "gradeByYear": {
    "2026": "중3",
    "2027": "고1"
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
            "word": "abundant",
            "ipa": "/əˈbʌndənt/",
            "pos": "형용사",
            "ko": "풍부한",
            "example": "The farm has abundant persimmons this autumn.",
            "exampleKo": "이번 가을 농장에는 감이 풍부하다."
          },
          {
            "word": "compromise",
            "ipa": "/ˈkɑːmprəmaɪz/",
            "pos": "동사·명사",
            "ko": "타협하다 / 타협",
            "example": "We found a compromise that made everyone happy.",
            "exampleKo": "우리는 모두를 만족시키는 타협점을 찾았다."
          },
          {
            "word": "inevitable",
            "ipa": "/ɪnˈevɪtəbl/",
            "pos": "형용사",
            "ko": "피할 수 없는, 불가피한",
            "example": "Change is inevitable, so let us prepare for it.",
            "exampleKo": "변화는 피할 수 없으니 준비하자."
          }
        ]
      },
      "math": {
        "unit": "공통수학1",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(x + 2)(x − 3)을 전개하세요.",
            "answer": "x² − x − 6",
            "accept": [
              "x² − x − 6"
            ],
            "hint": "분배법칙으로 네 항을 모두 만들어 보세요: x·x, x·(−3), 2·x, 2·(−3).",
            "steps": [
              "x·x = x², x·(−3) = −3x, 2·x = 2x, 2·(−3) = −6",
              "= x² − 3x + 2x − 6",
              "동류항 정리: −3x + 2x = −x",
              "= x² − x − 6"
            ],
            "similar": {
              "q": "(x + 4)(x − 2)를 전개하세요.",
              "answer": "x² + 2x − 8",
              "accept": [
                "x² + 2x − 8"
              ],
              "steps": [
                "x·x = x², x·(−2) = −2x, 4·x = 4x, 4·(−2) = −8",
                "= x² − 2x + 4x − 8",
                "= x² + 2x − 8"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "다항식 2x² + 3x − 5를 x − 1로 나눈 나머지는?",
            "answer": "0",
            "accept": [
              "0"
            ],
            "hint": "나머지정리: 다항식 P(x)를 x − 1로 나눈 나머지는 P(1)이에요.",
            "steps": [
              "나머지정리: P(x) = 2x² + 3x − 5, x − 1 = 0이 되는 x = 1을 대입",
              "P(1) = 2(1)² + 3(1) − 5 = 2 + 3 − 5",
              "= 0"
            ],
            "similar": {
              "q": "다항식 2x² + 3x − 5를 x + 1로 나눈 나머지는?",
              "answer": "-6",
              "accept": [
                "-6"
              ],
              "steps": [
                "x + 1 = 0이 되는 x = −1을 대입",
                "P(−1) = 2(−1)² + 3(−1) − 5 = 2 − 3 − 5",
                "= −6"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(a + b)² = 25, ab = 6일 때, a² + b²의 값을 구하고 풀이 과정을 적어 보세요.",
            "answer": "13",
            "accept": [
              "13"
            ],
            "hint": "곱셈공식 변형: (a + b)² = a² + 2ab + b² 이므로 a² + b² = (a + b)² − 2ab.",
            "steps": [
              "곱셈공식: (a + b)² = a² + 2ab + b²",
              "a² + b² = (a + b)² − 2ab 로 변형",
              "= 25 − 2×6 = 25 − 12",
              "= 13"
            ],
            "similar": {
              "q": "(a + b)² = 49, ab = 10일 때, a² + b²의 값은?",
              "answer": "29",
              "accept": [
                "29"
              ],
              "steps": [
                "a² + b² = (a + b)² − 2ab",
                "= 49 − 2×10 = 49 − 20",
                "= 29"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "페인트",
        "author": "이희영",
        "publisher": "창비",
        "pages": "1~20쪽",
        "words": [
          {
            "word": "가디언",
            "meaning": "돌보는 사람·보호자 (NC센터에서 아이들을 돌보는 어른)"
          },
          {
            "word": "입양",
            "meaning": "다른 가정의 아이가 되어 새 가족이 되는 일"
          },
          {
            "word": "면접",
            "meaning": "마주 앉아 물음에 답하며 서로를 살피는 일"
          }
        ],
        "questions": [
          "주인공 제누 301이 사는 NC센터는 어떤 곳인가요? 오늘 읽은 내용에서 찾아 적어 보세요.",
          "제누가 '페인트'를 할 때 가장 신경 쓰는 점은 무엇인가요?"
        ]
      }
    },
    "2": {
      "label": "Day 2",
      "date": "2026-12-30",
      "chineseDay": 2,
      "english": {
        "title": "영단어 20개",
        "words": [
          {
            "word": "abandon",
            "ipa": "/əˈbændən/",
            "pos": "동사",
            "ko": "버리다, 포기하다",
            "example": "He decided not to abandon his dream.",
            "exampleKo": "그는 꿈을 포기하지 않기로 했다."
          },
          {
            "word": "abstract",
            "ipa": "/ˈæbstrækt/",
            "pos": "형용사",
            "ko": "추상적인",
            "example": "Abstract art can be hard to understand at first.",
            "exampleKo": "추상 미술은 처음에는 이해하기 어려울 수 있다."
          },
          {
            "word": "accompany",
            "ipa": "/əˈkʌmpəni/",
            "pos": "동사",
            "ko": "함께 가다, 동행하다",
            "example": "I will accompany my sister to the library.",
            "exampleKo": "나는 도서관에 가는 여동생과 동행할 것이다."
          },
          {
            "word": "acquire",
            "ipa": "/əˈkwaɪər/",
            "pos": "동사",
            "ko": "얻다, 습득하다",
            "example": "You can acquire new skills by practicing every day.",
            "exampleKo": "매일 연습하면 새로운 기술을 습득할 수 있다."
          },
          {
            "word": "adapt",
            "ipa": "/əˈdæpt/",
            "pos": "동사",
            "ko": "적응하다, 적응시키다",
            "example": "It takes time to adapt to a new school.",
            "exampleKo": "새 학교에 적응하는 데는 시간이 걸린다."
          },
          {
            "word": "adequate",
            "ipa": "/ˈædɪkwət/",
            "pos": "형용사",
            "ko": "적절한, 충분한",
            "example": "Make sure you get adequate sleep before a test.",
            "exampleKo": "시험 전에는 충분한 잠을 자도록 해."
          },
          {
            "word": "affect",
            "ipa": "/əˈfekt/",
            "pos": "동사",
            "ko": "영향을 주다",
            "example": "Cold weather can affect your health.",
            "exampleKo": "추운 날씨는 건강에 영향을 줄 수 있다."
          },
          {
            "word": "alter",
            "ipa": "/ˈɔːltər/",
            "pos": "동사",
            "ko": "바꾸다, 변경하다",
            "example": "We had to alter our plan because of the snow.",
            "exampleKo": "눈 때문에 우리는 계획을 바꿔야 했다."
          },
          {
            "word": "analyze",
            "ipa": "/ˈænəlaɪz/",
            "pos": "동사",
            "ko": "분석하다",
            "example": "Let us analyze the problem step by step.",
            "exampleKo": "문제를 차례대로 분석해 보자."
          },
          {
            "word": "anticipate",
            "ipa": "/ænˈtɪsɪpeɪt/",
            "pos": "동사",
            "ko": "예상하다, 기대하다",
            "example": "We anticipate a busy holiday season.",
            "exampleKo": "우리는 바쁜 연말 시즌을 예상한다."
          },
          {
            "word": "apparent",
            "ipa": "/əˈpærənt/",
            "pos": "형용사",
            "ko": "분명한, 명백한",
            "example": "It became apparent that he was telling the truth.",
            "exampleKo": "그가 사실을 말하고 있다는 것이 분명해졌다."
          },
          {
            "word": "appreciate",
            "ipa": "/əˈpriːʃieɪt/",
            "pos": "동사",
            "ko": "감사하다, 가치를 알아보다",
            "example": "I really appreciate your help.",
            "exampleKo": "정말 도와주셔서 감사해요."
          },
          {
            "word": "approach",
            "ipa": "/əˈproʊtʃ/",
            "pos": "동사·명사",
            "ko": "다가가다 / 접근(법)",
            "example": "A new approach may solve the problem.",
            "exampleKo": "새로운 접근법이 문제를 해결할 수 있다."
          },
          {
            "word": "approve",
            "ipa": "/əˈpruːv/",
            "pos": "동사",
            "ko": "승인하다, 찬성하다",
            "example": "My parents approve of my study plan.",
            "exampleKo": "부모님은 내 공부 계획을 승인하신다."
          },
          {
            "word": "assess",
            "ipa": "/əˈses/",
            "pos": "동사",
            "ko": "평가하다",
            "example": "Teachers assess our work every week.",
            "exampleKo": "선생님은 매주 우리의 과제를 평가하신다."
          },
          {
            "word": "assume",
            "ipa": "/əˈsuːm/",
            "pos": "동사",
            "ko": "가정하다, 추측하다",
            "example": "Do not assume that everyone agrees with you.",
            "exampleKo": "모두가 너에게 동의한다고 추측하지 마라."
          },
          {
            "word": "attitude",
            "ipa": "/ˈætɪtuːd/",
            "pos": "명사",
            "ko": "태도, 자세",
            "example": "A positive attitude helps you learn faster.",
            "exampleKo": "긍정적인 태도는 더 빨리 배우게 도와준다."
          },
          {
            "word": "available",
            "ipa": "/əˈveɪləbl/",
            "pos": "형용사",
            "ko": "이용할 수 있는",
            "example": "The book is available at the library.",
            "exampleKo": "그 책은 도서관에서 이용할 수 있다."
          },
          {
            "word": "benefit",
            "ipa": "/ˈbenɪfɪt/",
            "pos": "명사",
            "ko": "이익, 혜택",
            "example": "One benefit of reading is a wider vocabulary.",
            "exampleKo": "독서의 한 가지 이점은 넓어진 어휘력이다."
          },
          {
            "word": "contribute",
            "ipa": "/kənˈtrɪbjuːt/",
            "pos": "동사",
            "ko": "기여하다, 공헌하다",
            "example": "Small actions can contribute to big changes.",
            "exampleKo": "작은 행동이 큰 변화에 기여할 수 있다."
          }
        ]
      },
      "math": {
        "unit": "공통수학1",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(2x − 1)(x + 3)을 전개하세요.",
            "answer": "2x² + 5x − 3",
            "accept": [
              "2x² + 5x − 3"
            ],
            "hint": "2x·x, 2x·3, (−1)·x, (−1)·3 순서로 네 항을 만들어요.",
            "steps": [
              "2x·x = 2x², 2x·3 = 6x, (−1)·x = −x, (−1)·3 = −3",
              "= 2x² + 6x − x − 3",
              "= 2x² + 5x − 3"
            ],
            "similar": {
              "q": "(2x + 1)(x − 4)를 전개하세요.",
              "answer": "2x² − 7x − 4",
              "accept": [
                "2x² − 7x − 4"
              ],
              "steps": [
                "2x·x = 2x², 2x·(−4) = −8x, 1·x = x, 1·(−4) = −4",
                "= 2x² − 8x + x − 4",
                "= 2x² − 7x − 4"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "(x + 2)(x − 2) − (x − 1)²을 간단히 하세요.",
            "answer": "2x − 5",
            "accept": [
              "2x − 5"
            ],
            "hint": "곱셈공식: (x + 2)(x − 2) = x² − 4, (x − 1)² = x² − 2x + 1.",
            "steps": [
              "(x + 2)(x − 2) = x² − 4",
              "(x − 1)² = x² − 2x + 1",
              "x² − 4 − (x² − 2x + 1) = x² − 4 − x² + 2x − 1",
              "= 2x − 5"
            ],
            "similar": {
              "q": "(x + 3)(x − 3) − (x − 2)²을 간단히 하세요.",
              "answer": "4x − 13",
              "accept": [
                "4x − 13"
              ],
              "steps": [
                "(x + 3)(x − 3) = x² − 9",
                "(x − 2)² = x² − 4x + 4",
                "x² − 9 − (x² − 4x + 4) = x² − 9 − x² + 4x − 4",
                "= 4x − 13"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "A = 2x² − 3x + 1, B = x² + 4x − 5일 때, 2A − B를 계산하고 풀이 과정을 차례대로 적어 보세요.",
            "answer": "3x² − 10x + 7",
            "accept": [
              "3x² − 10x + 7"
            ],
            "hint": "2A를 먼저 계산하고, B를 뺄 때 괄호 안의 부호를 모두 바꿔요.",
            "steps": [
              "2A = 2(2x² − 3x + 1) = 4x² − 6x + 2",
              "2A − B = (4x² − 6x + 2) − (x² + 4x − 5)",
              "= 4x² − 6x + 2 − x² − 4x + 5",
              "= 3x² − 10x + 7"
            ],
            "similar": {
              "q": "A = 3x² − x + 2, B = x² − 5x + 1일 때, 2A − B를 계산하세요.",
              "answer": "5x² + 3x + 3",
              "accept": [
                "5x² + 3x + 3"
              ],
              "steps": [
                "2A = 2(3x² − x + 2) = 6x² − 2x + 4",
                "2A − B = (6x² − 2x + 4) − (x² − 5x + 1)",
                "= 6x² − 2x + 4 − x² + 5x − 1",
                "= 5x² + 3x + 3"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "페인트",
        "author": "이희영",
        "publisher": "창비",
        "pages": "21~40쪽",
        "words": [
          {
            "word": "보육원",
            "meaning": "부모 없이 자라는 아이들을 돌보며 키우는 곳"
          },
          {
            "word": "지원금",
            "meaning": "국가나 기관이 도와주려고 주는 돈"
          },
          {
            "word": "면접관",
            "meaning": "면접에서 질문하고 평가하는 사람"
          }
        ],
        "questions": [
          "오늘 읽은 부분에서 제누가 부모 후보에게 느낀 마음은 무엇이었나요?",
          "제누가 생각하는 '좋은 부모'의 조건은 무엇인가요? 오늘 읽은 내용을 근거로 적어 보세요."
        ]
      }
    }
  }
};
  window.FLC_STUDENT = S;
  window.FLC_STUDENTS = window.FLC_STUDENTS || [];
  window.FLC_STUDENTS.push(S);
})();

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
    },
    "3": {
      "label": "Day 3",
      "date": "2026-12-31",
      "chineseDay": 3,
      "english": {
        "title": "영단어 20개",
        "words": [
          {
            "word": "accurate",
            "ipa": "/ˈækjərət/",
            "pos": "형용사",
            "ko": "정확한",
            "example": "The map is accurate enough to find the small village.",
            "exampleKo": "그 지도는 작은 마을을 찾기에 충분히 정확하다."
          },
          {
            "word": "achieve",
            "ipa": "/əˈtʃiːv/",
            "pos": "동사",
            "ko": "성취하다, 이루다",
            "example": "She worked hard to achieve her goal.",
            "exampleKo": "그녀는 목표를 이루려고 열심히 노력했다."
          },
          {
            "word": "adjust",
            "ipa": "/əˈdʒʌst/",
            "pos": "동사",
            "ko": "조정하다, 적응하다",
            "example": "You can adjust the chair height for comfort.",
            "exampleKo": "편하게 앉도록 의자 높이를 조정할 수 있다."
          },
          {
            "word": "advocate",
            "ipa": "/ˈædvəkeɪt/",
            "pos": "동사",
            "ko": "주장하다, 옹호하다",
            "example": "Many students advocate keeping the library open longer.",
            "exampleKo": "많은 학생이 도서관을 더 오래 열자는 주장을 한다."
          },
          {
            "word": "alternative",
            "ipa": "/ɔːlˈtɜːrnətɪv/",
            "pos": "명사·형용사",
            "ko": "대안, 대체의",
            "example": "Bicycles are a good alternative to cars for short trips.",
            "exampleKo": "짧은 거리에는 자전거가 자동차의 좋은 대안이다."
          },
          {
            "word": "ambitious",
            "ipa": "/æmˈbɪʃəs/",
            "pos": "형용사",
            "ko": "야심 있는, 야망 있는",
            "example": "He is ambitious and plans to study science in college.",
            "exampleKo": "그는 야망이 커서 대학에서 과학을 공부할 계획이다."
          },
          {
            "word": "announce",
            "ipa": "/əˈnaʊns/",
            "pos": "동사",
            "ko": "발표하다, 알리다",
            "example": "The school will announce the winners tomorrow.",
            "exampleKo": "학교는 내일 수상자를 발표할 것이다."
          },
          {
            "word": "appeal",
            "ipa": "/əˈpiːl/",
            "pos": "동사·명사",
            "ko": "호소하다 / 매력",
            "example": "The idea of a quiet trip appeals to me.",
            "exampleKo": "조용한 여행이라는 생각이 내게 매력적으로 다가온다."
          },
          {
            "word": "apply",
            "ipa": "/əˈplaɪ/",
            "pos": "동사",
            "ko": "적용하다, 신청하다",
            "example": "You can apply this rule to many problems.",
            "exampleKo": "이 규칙을 많은 문제에 적용할 수 있다."
          },
          {
            "word": "appropriate",
            "ipa": "/əˈproʊpriət/",
            "pos": "형용사",
            "ko": "적절한",
            "example": "Wear appropriate clothes for the cold weather.",
            "exampleKo": "추운 날씨에는 적절한 옷을 입어라."
          },
          {
            "word": "arise",
            "ipa": "/əˈraɪz/",
            "pos": "동사",
            "ko": "일어나다, 발생하다",
            "example": "Problems may arise if we do not plan ahead.",
            "exampleKo": "미리 계획하지 않으면 문제가 생길 수 있다."
          },
          {
            "word": "arrange",
            "ipa": "/əˈreɪndʒ/",
            "pos": "동사",
            "ko": "정리하다, 배열하다",
            "example": "Let's arrange the books by size.",
            "exampleKo": "책을 크기순으로 정리하자."
          },
          {
            "word": "assign",
            "ipa": "/əˈsaɪn/",
            "pos": "동사",
            "ko": "할당하다, 배정하다",
            "example": "The teacher will assign each group a topic.",
            "exampleKo": "선생님은 각 모둠에 주제를 하나씩 배정할 것이다."
          },
          {
            "word": "assist",
            "ipa": "/əˈsɪst/",
            "pos": "동사",
            "ko": "돕다, 지원하다",
            "example": "Two volunteers will assist the teacher at the event.",
            "exampleKo": "두 자원봉사자가 행사에서 선생님을 도울 것이다."
          },
          {
            "word": "attempt",
            "ipa": "/əˈtempt/",
            "pos": "동사·명사",
            "ko": "시도하다 / 시도",
            "example": "Do not give up after your first attempt.",
            "exampleKo": "첫 시도 후에 포기하지 마라."
          },
          {
            "word": "aware",
            "ipa": "/əˈwer/",
            "pos": "형용사",
            "ko": "인식하는, 알고 있는",
            "example": "Are you aware of the new rule?",
            "exampleKo": "새 규칙을 알고 있니?"
          },
          {
            "word": "balance",
            "ipa": "/ˈbæləns/",
            "pos": "명사",
            "ko": "균형, 잔고",
            "example": "It is hard to keep a balance between study and rest.",
            "exampleKo": "공부와 휴식 사이의 균형을 지키기는 어렵다."
          },
          {
            "word": "barrier",
            "ipa": "/ˈbæriər/",
            "pos": "명사",
            "ko": "장벽, 장애물",
            "example": "Language can be a barrier at first.",
            "exampleKo": "언어는 처음에 장벽이 될 수 있다."
          },
          {
            "word": "capable",
            "ipa": "/ˈkeɪpəbl/",
            "pos": "형용사",
            "ko": "유능한, ~할 수 있는",
            "example": "She is capable of solving the problem alone.",
            "exampleKo": "그녀는 혼자서 그 문제를 풀 수 있다."
          },
          {
            "word": "capture",
            "ipa": "/ˈkæptʃər/",
            "pos": "동사",
            "ko": "붙잡다, 포획하다",
            "example": "The photo can capture the feeling of the moment.",
            "exampleKo": "사진은 그 순간의 느낌을 담아낼 수 있다."
          }
        ]
      },
      "math": {
        "unit": "공통수학1",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(x + 4)²을 전개하세요.",
            "answer": "x² + 8x + 16",
            "accept": [
              "x² + 8x + 16"
            ],
            "hint": "(a + b)² = a² + 2ab + b² 공식에서 a = x, b = 4예요.",
            "steps": [
              "(x + 4)² = x² + 2·x·4 + 4²",
              "= x² + 8x + 16"
            ],
            "similar": {
              "q": "(x + 5)²을 전개하세요.",
              "answer": "x² + 10x + 25",
              "accept": [
                "x² + 10x + 25"
              ],
              "steps": [
                "(x + 5)² = x² + 2·x·5 + 5²",
                "= x² + 10x + 25"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "x² + 7x + 12를 인수분해하세요.",
            "answer": "(x + 3)(x + 4)",
            "accept": [
              "(x + 3)(x + 4)",
              "(x + 4)(x + 3)"
            ],
            "hint": "곱해서 12, 더해서 7이 되는 두 수를 찾아요: 3과 4.",
            "steps": [
              "3 + 4 = 7, 3 × 4 = 12",
              "x² + 7x + 12 = (x + 3)(x + 4)"
            ],
            "similar": {
              "q": "x² + 8x + 15를 인수분해하세요.",
              "answer": "(x + 3)(x + 5)",
              "accept": [
                "(x + 3)(x + 5)",
                "(x + 5)(x + 3)"
              ],
              "steps": [
                "3 + 5 = 8, 3 × 5 = 15",
                "= (x + 3)(x + 5)"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "다항식 x³ − 2x² + 3x − 4를 x − 2로 나눈 나머지를 구하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "2",
            "accept": [
              "2"
            ],
            "hint": "나머지정리: x − 2 = 0이 되는 x = 2를 다항식에 대입해요.",
            "steps": [
              "f(x) = x³ − 2x² + 3x − 4라 하면",
              "나머지정리에 의해 나머지는 f(2)",
              "f(2) = 2³ − 2·2² + 3·2 − 4 = 8 − 8 + 6 − 4",
              "= 2"
            ],
            "similar": {
              "q": "다항식 x³ − 2x² + 3x − 4를 x − 1로 나눈 나머지는?",
              "answer": "-2",
              "accept": [
                "-2"
              ],
              "steps": [
                "f(1) = 1³ − 2·1² + 3·1 − 4 = 1 − 2 + 3 − 4",
                "= −2"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "페인트",
        "author": "이희영",
        "publisher": "창비",
        "pages": "41~60쪽",
        "words": [
          {
            "word": "경쟁",
            "meaning": "같은 목표를 두고 서로 이기려고 겨루는 것"
          },
          {
            "word": "조건",
            "meaning": "어떤 일을 이루려고 갖춰야 하는 상태나 기준"
          },
          {
            "word": "불안",
            "meaning": "마음이 편하지 않고 조마조마한 느낌"
          }
        ],
        "questions": [
          "오늘 읽은 41~60쪽에서 제누의 마음이 가장 흔들린 장면은 어디였나요? 그 까닭도 함께 적어 보세요.",
          "오늘 읽은 부분에서 인상 깊었던 문장 하나를 옮겨 적고, 왜 골랐는지 적어 보세요."
        ]
      }
    },
    "4": {
      "label": "Day 4",
      "date": "2027-01-01",
      "chineseDay": 4,
      "english": {
        "title": "영단어 20개",
        "words": [
          {
            "word": "concrete",
            "ipa": "/ˈkɑːnkriːt/",
            "pos": "형용사",
            "ko": "구체적인, 명확한",
            "example": "Please give me a concrete example of your plan.",
            "exampleKo": "계획에 대해 구체적인 예를 하나 들어 줘."
          },
          {
            "word": "conduct",
            "ipa": "/kənˈdʌkt/",
            "pos": "동사",
            "ko": "수행하다, 이끌다",
            "example": "Our class will conduct a small survey about sleep habits.",
            "exampleKo": "우리 반은 수면 습관에 대한 작은 설문 조사를 할 것이다."
          },
          {
            "word": "confirm",
            "ipa": "/kənˈfɜːrm/",
            "pos": "동사",
            "ko": "확인하다, 확정하다",
            "example": "Could you confirm the meeting time by tomorrow?",
            "exampleKo": "내일까지 회의 시간을 확인해 줄 수 있나요?"
          },
          {
            "word": "conflict",
            "ipa": "/ˈkɑːnflɪkt/",
            "pos": "명사",
            "ko": "갈등, 충돌",
            "example": "The two friends had a small conflict over the game.",
            "exampleKo": "두 친구는 게임을 두고 작은 갈등을 겪었다."
          },
          {
            "word": "consequence",
            "ipa": "/ˈkɑːnsəkwens/",
            "pos": "명사",
            "ko": "결과, 영향",
            "example": "Every choice has a consequence.",
            "exampleKo": "모든 선택에는 결과가 따른다."
          },
          {
            "word": "consider",
            "ipa": "/kənˈsɪdər/",
            "pos": "동사",
            "ko": "고려하다, 여기다",
            "example": "I will consider your advice before deciding.",
            "exampleKo": "결정하기 전에 네 조언을 고려해 볼게."
          },
          {
            "word": "considerable",
            "ipa": "/kənˈsɪdərəbl/",
            "pos": "형용사",
            "ko": "상당한, 많은",
            "example": "She spent a considerable amount of time on the project.",
            "exampleKo": "그녀는 그 과제에 상당한 시간을 썼다."
          },
          {
            "word": "consistent",
            "ipa": "/kənˈsɪstənt/",
            "pos": "형용사",
            "ko": "일관된, 한결같은",
            "example": "His effort has been consistent throughout the year.",
            "exampleKo": "그의 노력은 한 해 동안 한결같았다."
          },
          {
            "word": "constant",
            "ipa": "/ˈkɑːnstənt/",
            "pos": "형용사",
            "ko": "끊임없는, 일정한",
            "example": "The constant noise made it hard to study.",
            "exampleKo": "끊임없는 소리 때문에 공부하기가 어려웠다."
          },
          {
            "word": "construct",
            "ipa": "/kənˈstrʌkt/",
            "pos": "동사",
            "ko": "건설하다, 구성하다",
            "example": "The students worked together to construct a model bridge.",
            "exampleKo": "학생들은 함께 모형 다리를 만들었다."
          },
          {
            "word": "consume",
            "ipa": "/kənˈsuːm/",
            "pos": "동사",
            "ko": "소비하다, 먹어 치우다",
            "example": "Cars consume a lot of energy.",
            "exampleKo": "자동차는 많은 에너지를 소비한다."
          },
          {
            "word": "contain",
            "ipa": "/kənˈteɪn/",
            "pos": "동사",
            "ko": "포함하다, 함유하다",
            "example": "Oranges contain a lot of vitamin C.",
            "exampleKo": "오렌지는 비타민 C를 많이 포함한다."
          },
          {
            "word": "contemporary",
            "ipa": "/kənˈtempəreri/",
            "pos": "형용사",
            "ko": "동시대의, 현대의",
            "example": "This museum shows contemporary art.",
            "exampleKo": "이 미술관은 현대 미술을 전시한다."
          },
          {
            "word": "context",
            "ipa": "/ˈkɑːntekst/",
            "pos": "명사",
            "ko": "맥락, 문맥",
            "example": "You can guess the word's meaning from the context.",
            "exampleKo": "문맥에서 그 단어의 뜻을 짐작할 수 있다."
          },
          {
            "word": "continuous",
            "ipa": "/kənˈtɪnjuəs/",
            "pos": "형용사",
            "ko": "계속되는, 끊임없는",
            "example": "We had continuous rain for three days.",
            "exampleKo": "우리는 사흘 동안 계속 비가 내렸다."
          },
          {
            "word": "contrast",
            "ipa": "/ˈkɑːntræst/",
            "pos": "명사",
            "ko": "대조, 대비",
            "example": "There is a clear contrast between the two pictures.",
            "exampleKo": "두 그림 사이에는 뚜렷한 대조가 있다."
          },
          {
            "word": "conventional",
            "ipa": "/kənˈvenʃənl/",
            "pos": "형용사",
            "ko": "전통적인, 관습적인",
            "example": "He chose a conventional method instead of a new one.",
            "exampleKo": "그는 새로운 방법 대신 전통적인 방법을 택했다."
          },
          {
            "word": "convert",
            "ipa": "/kənˈvɜːrt/",
            "pos": "동사",
            "ko": "전환하다, 바꾸다",
            "example": "We can convert the old room into a study.",
            "exampleKo": "우리는 오래된 방을 공부방으로 바꿀 수 있다."
          },
          {
            "word": "convey",
            "ipa": "/kənˈveɪ/",
            "pos": "동사",
            "ko": "전달하다, 옮기다",
            "example": "A smile can convey a warm feeling.",
            "exampleKo": "미소는 따뜻한 마음을 전달할 수 있다."
          },
          {
            "word": "convince",
            "ipa": "/kənˈvɪns/",
            "pos": "동사",
            "ko": "설득하다, 확신시키다",
            "example": "I tried to convince my brother to read the book.",
            "exampleKo": "나는 동생에게 그 책을 읽어 보라고 설득해 보았다."
          }
        ]
      },
      "math": {
        "unit": "공통수학1",
        "problems": [
          {
            "key": "m1",
            "type": "응용",
            "q": "(a + b)² = 49, (a − b)² = 9일 때, ab의 값은?",
            "answer": "10",
            "accept": [
              "10"
            ],
            "hint": "(a + b)² − (a − b)² = 4ab임을 이용해요.",
            "steps": [
              "(a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b²",
              "두 식을 빼면 (a + b)² − (a − b)² = 4ab",
              "49 − 9 = 40 = 4ab",
              "ab = 10"
            ],
            "similar": {
              "q": "(a + b)² = 64, (a − b)² = 16일 때, ab의 값은?",
              "answer": "12",
              "accept": [
                "12"
              ],
              "steps": [
                "(a + b)² − (a − b)² = 4ab",
                "64 − 16 = 48 = 4ab",
                "ab = 12"
              ]
            }
          },
          {
            "key": "m2",
            "type": "심화",
            "q": "x² − 5x + 1 = 0일 때, x² + 1/x²의 값은? (단, x ≠ 0)",
            "answer": "23",
            "accept": [
              "23"
            ],
            "hint": "양변을 x로 나누어 x + 1/x의 값을 먼저 구해요.",
            "steps": [
              "x ≠ 0이므로 양변을 x로 나누면 x − 5 + 1/x = 0",
              "x + 1/x = 5",
              "x² + 1/x² = (x + 1/x)² − 2",
              "= 25 − 2 = 23"
            ],
            "similar": {
              "q": "x² − 4x + 1 = 0일 때, x² + 1/x²의 값은? (단, x ≠ 0)",
              "answer": "14",
              "accept": [
                "14"
              ],
              "steps": [
                "x + 1/x = 4",
                "(x + 1/x)² − 2 = 16 − 2 = 14"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "x = 3 + √2일 때, x² − 6x + 5의 값을 구하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "-2",
            "accept": [
              "-2"
            ],
            "hint": "x − 3 = √2이므로 (x − 3)² = 2임을 이용해요.",
            "steps": [
              "x − 3 = √2",
              "(x − 3)² = 2 → x² − 6x + 9 = 2",
              "x² − 6x + 5 = 2 − 9 + 5",
              "= −2"
            ],
            "similar": {
              "q": "x = 2 + √3일 때, x² − 4x + 3의 값은?",
              "answer": "2",
              "accept": [
                "2"
              ],
              "steps": [
                "x − 2 = √3 → (x − 2)² = 3",
                "x² − 4x + 4 = 3",
                "x² − 4x + 3 = 3 − 4 + 3 = 2"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "페인트",
        "author": "이희영",
        "publisher": "창비",
        "pages": "61~80쪽",
        "words": [
          {
            "word": "가족",
            "meaning": "함께 살며 서로 아껴 주는 사람들"
          },
          {
            "word": "믿음",
            "meaning": "굳게 여겨 의지하는 마음"
          },
          {
            "word": "결심",
            "meaning": "무엇을 하기로 굳게 마음먹음"
          }
        ],
        "questions": [
          "오늘 읽은 61~80쪽에서 가장 인상 깊었던 장면은 어디였나요? 그 이유도 적어 보세요.",
          "오늘 읽은 부분에서 제누의 마음이나 생각에 어떤 변화가 있었나요?"
        ]
      }
    },
    "5": {
      "label": "Day 5",
      "date": "2027-01-02",
      "chineseDay": 5,
      "english": {
        "title": "영단어 20개",
        "words": [
          {
            "word": "cooperate",
            "ipa": "/koʊˈɑːpəreɪt/",
            "pos": "동사",
            "ko": "협력하다, 협동하다",
            "example": "If we cooperate, we can finish the project much faster.",
            "exampleKo": "우리가 협력하면 그 프로젝트를 훨씬 빨리 끝낼 수 있다."
          },
          {
            "word": "coordinate",
            "ipa": "/koʊˈɔːrdɪneɪt/",
            "pos": "동사",
            "ko": "조정하다, (힘을) 맞추다",
            "example": "The teacher asked us to coordinate our schedules for the group project.",
            "exampleKo": "선생님은 우리에게 모둠 프로젝트 일정을 서로 맞춰 보라고 하셨다."
          },
          {
            "word": "cope",
            "ipa": "/koʊp/",
            "pos": "동사",
            "ko": "(잘) 대처하다, 해내다",
            "example": "She stayed calm and coped well with the sudden problem.",
            "exampleKo": "그녀는 침착하게 그 갑작스러운 문제에 잘 대처했다."
          },
          {
            "word": "core",
            "ipa": "/kɔːr/",
            "pos": "명사",
            "ko": "핵심, 중심",
            "example": "Trust is at the core of a good friendship.",
            "exampleKo": "신뢰는 좋은 우정의 핵심이다."
          },
          {
            "word": "corporation",
            "ipa": "/ˌkɔːrpəˈreɪʃn/",
            "pos": "명사",
            "ko": "기업, 법인",
            "example": "He works for a large corporation in the city.",
            "exampleKo": "그는 도시의 큰 기업에서 일한다."
          },
          {
            "word": "correspond",
            "ipa": "/ˌkɔːrəˈspɑːnd/",
            "pos": "동사",
            "ko": "일치하다, 서신을 주고받다",
            "example": "The numbers on the list correspond to the names on the card.",
            "exampleKo": "목록의 숫자는 카드에 적힌 이름과 일치한다."
          },
          {
            "word": "corrupt",
            "ipa": "/kəˈrʌpt/",
            "pos": "형용사",
            "ko": "부패한, 타락한",
            "example": "Everyone was shocked by the corrupt leader.",
            "exampleKo": "모두가 그 부패한 지도자에게 충격을 받았다."
          },
          {
            "word": "crucial",
            "ipa": "/ˈkruːʃl/",
            "pos": "형용사",
            "ko": "결정적인, 중대한",
            "example": "Sleep is crucial for your health and memory.",
            "exampleKo": "잠은 건강과 기억에 결정적으로 중요하다."
          },
          {
            "word": "cultivate",
            "ipa": "/ˈkʌltɪveɪt/",
            "pos": "동사",
            "ko": "경작하다, 기르다",
            "example": "Farmers cultivate rice in this valley every spring.",
            "exampleKo": "농부들은 매년 봄 이 골짜기에서 벼를 기른다."
          },
          {
            "word": "cure",
            "ipa": "/kjʊr/",
            "pos": "명사",
            "ko": "치료법, 치료하다",
            "example": "There is no simple cure for a bad cold.",
            "exampleKo": "심한 감기에는 간단한 치료법이 없다."
          },
          {
            "word": "current",
            "ipa": "/ˈkɜːrənt/",
            "pos": "형용사",
            "ko": "현재의, 흐름",
            "example": "Our current plan is to leave at seven in the morning.",
            "exampleKo": "우리의 현재 계획은 아침 일곱 시에 떠나는 것이다."
          },
          {
            "word": "custom",
            "ipa": "/ˈkʌstəm/",
            "pos": "명사",
            "ko": "풍습, 관습",
            "example": "It is a Korean custom to bow when you meet an elder.",
            "exampleKo": "어른을 만나면 절하는 것이 한국의 풍습이다."
          },
          {
            "word": "damage",
            "ipa": "/ˈdæmɪdʒ/",
            "pos": "명사",
            "ko": "손상, 손해",
            "example": "The strong wind caused a lot of damage to the roof.",
            "exampleKo": "강한 바람이 지붕에 큰 손상을 입혔다."
          },
          {
            "word": "decline",
            "ipa": "/dɪˈklaɪn/",
            "pos": "동사",
            "ko": "거절하다, 줄어들다",
            "example": "He had to decline the invitation because he was busy.",
            "exampleKo": "그는 바빠서 초대를 거절해야 했다."
          },
          {
            "word": "dedicate",
            "ipa": "/ˈdedɪkeɪt/",
            "pos": "동사",
            "ko": "바치다, 헌신하다",
            "example": "She decided to dedicate her free time to helping animals.",
            "exampleKo": "그녀는 자유 시간을 동물을 돕는 데 바치기로 했다."
          },
          {
            "word": "defend",
            "ipa": "/dɪˈfend/",
            "pos": "동사",
            "ko": "지키다, 방어하다",
            "example": "The players must defend their goal until the last second.",
            "exampleKo": "선수들은 마지막 1초까지 골문을 지켜야 한다."
          },
          {
            "word": "define",
            "ipa": "/dɪˈfaɪn/",
            "pos": "동사",
            "ko": "정의하다, 뜻을 밝히다",
            "example": "Can you define this word in your own words?",
            "exampleKo": "이 단어를 네 말로 정의할 수 있니?"
          },
          {
            "word": "delay",
            "ipa": "/dɪˈleɪ/",
            "pos": "동사",
            "ko": "미루다, 지연시키다",
            "example": "Don't delay your homework until late at night.",
            "exampleKo": "숙제를 밤늦게까지 미루지 마라."
          },
          {
            "word": "deliberate",
            "ipa": "/dɪˈlɪbərət/",
            "pos": "형용사",
            "ko": "의도적인, 신중한",
            "example": "It was not an accident; it was a deliberate mistake.",
            "exampleKo": "그것은 사고가 아니라 일부러 낸 실수였다."
          },
          {
            "word": "demonstrate",
            "ipa": "/ˈdemənstreɪt/",
            "pos": "동사",
            "ko": "시범을 보이다, 증명하다",
            "example": "The teacher demonstrated how to fold the paper step by step.",
            "exampleKo": "선생님은 종이 접는 법을 차례차례 시범 보이셨다."
          }
        ]
      },
      "math": {
        "unit": "공통수학1",
        "problems": [
          {
            "key": "m1",
            "type": "응용",
            "q": "x² + 5x + 4 = (x + 2)(x + a) + b가 x에 대한 항등식일 때, ab의 값은?",
            "answer": "-6",
            "accept": [
              "-6",
              "−6"
            ],
            "hint": "양변을 전개해서 x의 계수와 상수항을 각각 비교해요.",
            "steps": [
              "(x + 2)(x + a) + b = x² + (a + 2)x + (2a + b)",
              "x의 계수 비교: a + 2 = 5 → a = 3",
              "상수항 비교: 2a + b = 4 → 6 + b = 4 → b = −2",
              "ab = 3 × (−2) = −6"
            ],
            "similar": {
              "q": "x² + 7x + 5 = (x + 3)(x + a) + b가 x에 대한 항등식일 때, ab의 값은?",
              "answer": "-28",
              "accept": [
                "-28",
                "−28"
              ],
              "steps": [
                "(x + 3)(x + a) + b = x² + (a + 3)x + (3a + b)",
                "a + 3 = 7 → a = 4",
                "3a + b = 5 → 12 + b = 5 → b = −7",
                "ab = 4 × (−7) = −28"
              ]
            }
          },
          {
            "key": "m2",
            "type": "심화",
            "q": "x + 1/x = 3일 때, x³ + 1/x³의 값은? (단, x ≠ 0)",
            "answer": "18",
            "accept": [
              "18"
            ],
            "hint": "(x + 1/x)³ = x³ + 1/x³ + 3(x + 1/x)임을 이용해요.",
            "steps": [
              "(x + 1/x)³ = x³ + 3x²(1/x) + 3x(1/x²) + 1/x³ = x³ + 1/x³ + 3(x + 1/x)",
              "3³ = x³ + 1/x³ + 3 × 3",
              "27 = x³ + 1/x³ + 9",
              "x³ + 1/x³ = 18"
            ],
            "similar": {
              "q": "x + 1/x = 4일 때, x³ + 1/x³의 값은? (단, x ≠ 0)",
              "answer": "52",
              "accept": [
                "52"
              ],
              "steps": [
                "(x + 1/x)³ = x³ + 1/x³ + 3(x + 1/x)",
                "64 = x³ + 1/x³ + 12",
                "x³ + 1/x³ = 52"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "다항식 x³ + ax² + bx + 5를 x − 1로 나눈 나머지는 2이고, x + 1로 나눈 나머지는 6이다. 이때 ab의 값을 구하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "3",
            "accept": [
              "3"
            ],
            "hint": "나머지정리: f(1) = 2, f(−1) = 6을 식으로 만들면 a, b에 대한 연립방정식이 돼요.",
            "steps": [
              "f(x) = x³ + ax² + bx + 5라 하면",
              "f(1) = 1 + a + b + 5 = 2 → a + b = −4",
              "f(−1) = −1 + a − b + 5 = 6 → a − b = 2",
              "두 식을 더하면 2a = −2 → a = −1, b = −3",
              "ab = (−1) × (−3) = 3"
            ],
            "similar": {
              "q": "다항식 x³ + ax² + bx + 4를 x − 1로 나눈 나머지는 3이고, x + 1로 나눈 나머지는 7이다. 이때 ab의 값은?",
              "answer": "-3",
              "accept": [
                "-3",
                "−3"
              ],
              "steps": [
                "f(1) = 1 + a + b + 4 = 3 → a + b = −2",
                "f(−1) = −1 + a − b + 4 = 7 → a − b = 4",
                "2a = 2 → a = 1, b = −3",
                "ab = −3"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "페인트",
        "author": "이희영",
        "publisher": "창비",
        "pages": "81~100쪽",
        "words": [
          {
            "word": "자립",
            "meaning": "스스로 서서 살아감"
          },
          {
            "word": "편견",
            "meaning": "공정하지 못하고 한쪽으로 치우친 생각"
          },
          {
            "word": "존중",
            "meaning": "높이 귀하게 여김"
          }
        ],
        "questions": [
          "오늘 읽은 81~100쪽에서 제누가 스스로 결정한 일은 무엇이었나요?",
          "오늘 읽은 부분에서 '가족'에 대한 제누의 생각이 어떻게 달라졌는지 적어 보세요."
        ]
      }
    }
  }
};
  window.FLC_STUDENT = S;
  window.FLC_STUDENTS = window.FLC_STUDENTS || [];
  window.FLC_STUDENTS.push(S);
})();

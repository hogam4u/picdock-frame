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
    },
    "3": {
      "label": "Day 3",
      "date": "2026-12-31",
      "chineseDay": 3,
      "english": {
        "title": "영단어 15개",
        "words": [
          {
            "word": "accept",
            "ipa": "/əkˈsept/",
            "pos": "동사",
            "ko": "받아들이다",
            "example": "She decided to accept the invitation.",
            "exampleKo": "그녀는 초대를 받아들이기로 했다."
          },
          {
            "word": "admire",
            "ipa": "/ədˈmaɪər/",
            "pos": "동사",
            "ko": "존경하다, 감탄하다",
            "example": "Many people admire her kind heart.",
            "exampleKo": "많은 사람이 그녀의 착한 마음을 존경한다."
          },
          {
            "word": "advise",
            "ipa": "/ədˈvaɪz/",
            "pos": "동사",
            "ko": "조언하다, 충고하다",
            "example": "My teacher advised me to read aloud.",
            "exampleKo": "선생님은 내게 소리 내어 읽으라고 조언하셨다."
          },
          {
            "word": "afford",
            "ipa": "/əˈfɔːrd/",
            "pos": "동사",
            "ko": "~할 여유가 있다",
            "example": "We cannot afford a new computer right now.",
            "exampleKo": "우리는 지금 새 컴퓨터를 살 여유가 없다."
          },
          {
            "word": "agree",
            "ipa": "/əˈɡriː/",
            "pos": "동사",
            "ko": "동의하다",
            "example": "I agree with your idea.",
            "exampleKo": "나는 네 생각에 동의한다."
          },
          {
            "word": "allow",
            "ipa": "/əˈlaʊ/",
            "pos": "동사",
            "ko": "허락하다, 허용하다",
            "example": "The library allows drinks in covered cups.",
            "exampleKo": "그 도서관은 뚜껑이 있는 컵에 담긴 음료는 허용한다."
          },
          {
            "word": "appear",
            "ipa": "/əˈpɪr/",
            "pos": "동사",
            "ko": "나타나다",
            "example": "Stars appear as soon as the sky gets dark.",
            "exampleKo": "하늘이 어두워지자 별이 나타난다."
          },
          {
            "word": "argue",
            "ipa": "/ˈɑːrɡjuː/",
            "pos": "동사",
            "ko": "주장하다, 논쟁하다",
            "example": "Do not argue over small things.",
            "exampleKo": "작은 일로 다투지 마라."
          },
          {
            "word": "attend",
            "ipa": "/əˈtend/",
            "pos": "동사",
            "ko": "참석하다, 다니다",
            "example": "All students must attend the morning meeting.",
            "exampleKo": "모든 학생은 아침 모임에 참석해야 한다."
          },
          {
            "word": "attract",
            "ipa": "/əˈtrækt/",
            "pos": "동사",
            "ko": "끌다, 매혹하다",
            "example": "The bright colors attract children's eyes.",
            "exampleKo": "밝은 색깔은 아이들의 시선을 끈다."
          },
          {
            "word": "average",
            "ipa": "/ˈævərɪdʒ/",
            "pos": "명사·형용사",
            "ko": "평균(의), 보통의",
            "example": "The average temperature in January is low.",
            "exampleKo": "1월의 평균 기온은 낮다."
          },
          {
            "word": "borrow",
            "ipa": "/ˈbɑːroʊ/",
            "pos": "동사",
            "ko": "빌리다",
            "example": "Can I borrow your pencil for a minute?",
            "exampleKo": "잠깐 네 연필 좀 빌릴 수 있니?"
          },
          {
            "word": "breathe",
            "ipa": "/briːð/",
            "pos": "동사",
            "ko": "숨 쉬다, 호흡하다",
            "example": "It is hard to breathe on a very hot day.",
            "exampleKo": "아주 더운 날에는 숨 쉬기가 힘들다."
          },
          {
            "word": "celebrate",
            "ipa": "/ˈselɪbreɪt/",
            "pos": "동사",
            "ko": "축하하다",
            "example": "We celebrate the new year with family.",
            "exampleKo": "우리는 가족과 함께 새해를 축하한다."
          },
          {
            "word": "choose",
            "ipa": "/tʃuːz/",
            "pos": "동사",
            "ko": "선택하다, 고르다",
            "example": "You can choose any book from the shelf.",
            "exampleKo": "선반에서 아무 책이나 골라도 된다."
          }
        ]
      },
      "math": {
        "unit": "유리수와 순환소수·지수법칙·단항식의 계산",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "분수 4/11을 소수로 나타내면 순환소수가 됩니다. 이때 순환마디를 구하세요.",
            "answer": "36",
            "accept": [
              "36"
            ],
            "hint": "4 ÷ 11을 직접 나눠 보세요.",
            "steps": [
              "4 ÷ 11 = 0.363636…",
              "36이 계속 반복돼요",
              "순환마디: 36"
            ],
            "similar": {
              "q": "분수 5/11을 소수로 나타낼 때 순환마디는?",
              "answer": "45",
              "accept": [
                "45"
              ],
              "steps": [
                "5 ÷ 11 = 0.454545…",
                "순환마디: 45"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "(x²)³ × x²을 간단히 하세요.",
            "answer": "x⁸",
            "accept": [
              "x⁸",
              "x^8"
            ],
            "hint": "(xᵃ)ᵇ = xᵃᵇ로 거듭제곱을 먼저 계산하고, xᵃ × xᵇ = xᵃ⁺ᵇ로 지수를 더해요.",
            "steps": [
              "(x²)³ = x^(2×3) = x⁶",
              "x⁶ × x² = x^(6+2)",
              "= x⁸"
            ],
            "similar": {
              "q": "(x³)² × x⁴을 간단히 하세요.",
              "answer": "x¹⁰",
              "accept": [
                "x¹⁰",
                "x^10"
              ],
              "steps": [
                "(x³)² = x⁶",
                "x⁶ × x⁴ = x^10"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−2x²y)³ ÷ (4x³y²)를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "-2x³y",
            "accept": [
              "-2x³y",
              "-2x^3y"
            ],
            "hint": "(−2)³ = −8, (x²)³ = x⁶임을 먼저 계산하고, 나눗셈에서는 지수를 빼요.",
            "steps": [
              "(−2x²y)³ = (−2)³ × (x²)³ × y³ = −8x⁶y³",
              "−8x⁶y³ ÷ 4x³y² = (−8 ÷ 4) × x^(6−3) × y^(3−2)",
              "= −2x³y"
            ],
            "similar": {
              "q": "(−2x³y²)² ÷ 4x⁴y²를 계산하세요.",
              "answer": "x²y²",
              "accept": [
                "x²y²",
                "x^2y^2"
              ],
              "steps": [
                "(−2x³y²)² = 4x⁶y⁴",
                "4x⁶y⁴ ÷ 4x⁴y² = x^(6−4)y^(4−2)",
                "= x²y²"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "시간 속의 너에게",
        "author": "김문경 외 4인",
        "publisher": "사계절",
        "pages": "41~60쪽",
        "words": [
          {
            "word": "시간",
            "meaning": "흘러가는 동안"
          },
          {
            "word": "기억",
            "meaning": "마음속에 간직한 지난 일"
          },
          {
            "word": "약속",
            "meaning": "앞으로 이렇게 하기로 정한 일"
          }
        ],
        "questions": [
          "오늘 읽은 41~60쪽에서 시간과 관련해 인물이 겪은 일은 무엇이었나요?",
          "오늘 읽은 부분에서 가장 인상 깊은 장면 하나와 그 이유를 적어 보세요."
        ]
      }
    },
    "4": {
      "label": "Day 4",
      "date": "2027-01-01",
      "chineseDay": 4,
      "english": {
        "title": "영단어 15개",
        "words": [
          {
            "word": "culture",
            "ipa": "/ˈkʌltʃər/",
            "pos": "명사",
            "ko": "문화",
            "example": "Food is an important part of culture.",
            "exampleKo": "음식은 문화의 중요한 부분이다."
          },
          {
            "word": "decide",
            "ipa": "/dɪˈsaɪd/",
            "pos": "동사",
            "ko": "결정하다",
            "example": "We need to decide where to go for the trip.",
            "exampleKo": "우리는 여행 갈 곳을 정해야 한다."
          },
          {
            "word": "develop",
            "ipa": "/dɪˈveləp/",
            "pos": "동사",
            "ko": "개발하다, 발달하다",
            "example": "Reading helps children develop their thinking.",
            "exampleKo": "독서는 아이들의 생각이 발달하도록 돕는다."
          },
          {
            "word": "difference",
            "ipa": "/ˈdɪfrəns/",
            "pos": "명사",
            "ko": "차이",
            "example": "What is the difference between the two words?",
            "exampleKo": "그 두 단어의 차이는 무엇이니?"
          },
          {
            "word": "direction",
            "ipa": "/dəˈrekʃn/",
            "pos": "명사",
            "ko": "방향",
            "example": "The wind is blowing in a different direction.",
            "exampleKo": "바람이 다른 방향으로 불고 있다."
          },
          {
            "word": "environment",
            "ipa": "/ɪnˈvaɪrənmənt/",
            "pos": "명사",
            "ko": "환경",
            "example": "We should protect the environment.",
            "exampleKo": "우리는 환경을 보호해야 한다."
          },
          {
            "word": "experience",
            "ipa": "/ɪkˈspɪriəns/",
            "pos": "명사·동사",
            "ko": "경험(하다)",
            "example": "The trip was a great experience for me.",
            "exampleKo": "그 여행은 내게 큰 경험이었다."
          },
          {
            "word": "express",
            "ipa": "/ɪkˈspres/",
            "pos": "동사",
            "ko": "표현하다",
            "example": "Drawing can express feelings without words.",
            "exampleKo": "그림은 말 없이도 감정을 표현할 수 있다."
          },
          {
            "word": "future",
            "ipa": "/ˈfjuːtʃər/",
            "pos": "명사",
            "ko": "미래",
            "example": "She wants to be a teacher in the future.",
            "exampleKo": "그녀는 미래에 선생님이 되고 싶어 한다."
          },
          {
            "word": "health",
            "ipa": "/helθ/",
            "pos": "명사",
            "ko": "건강",
            "example": "Walking every day is good for your health.",
            "exampleKo": "매일 걷기는 건강에 좋다."
          },
          {
            "word": "important",
            "ipa": "/ɪmˈpɔːrtnt/",
            "pos": "형용사",
            "ko": "중요한",
            "example": "Sleep is important for your brain.",
            "exampleKo": "잠은 뇌에 중요하다."
          },
          {
            "word": "interest",
            "ipa": "/ˈɪntrəst/",
            "pos": "명사",
            "ko": "관심, 흥미",
            "example": "He has a strong interest in space.",
            "exampleKo": "그는 우주에 큰 관심이 있다."
          },
          {
            "word": "memory",
            "ipa": "/ˈmeməri/",
            "pos": "명사",
            "ko": "기억",
            "example": "I have a happy memory of that summer.",
            "exampleKo": "나는 그 여름에 대한 행복한 기억이 있다."
          },
          {
            "word": "opinion",
            "ipa": "/əˈpɪnjən/",
            "pos": "명사",
            "ko": "의견",
            "example": "Everyone shared a different opinion.",
            "exampleKo": "모두가 서로 다른 의견을 나눴다."
          },
          {
            "word": "problem",
            "ipa": "/ˈprɑːbləm/",
            "pos": "명사",
            "ko": "문제",
            "example": "Let's solve the problem together.",
            "exampleKo": "문제를 함께 풀자."
          }
        ]
      },
      "math": {
        "unit": "유리수와 순환소수·지수법칙·단항식의 계산",
        "problems": [
          {
            "key": "m1",
            "type": "응용",
            "q": "(2x²)³ ÷ 4x³을 간단히 하세요.",
            "answer": "2x³",
            "accept": [
              "2x³",
              "2x^3"
            ],
            "hint": "(2x²)³ = 2³ × (x²)³ = 8x⁶으로 먼저 계산해요.",
            "steps": [
              "(2x²)³ = 2³ × (x²)³ = 8x⁶",
              "8x⁶ ÷ 4x³ = (8 ÷ 4) × x^(6−3)",
              "= 2x³"
            ],
            "similar": {
              "q": "(3x³)² ÷ 3x⁴을 간단히 하세요.",
              "answer": "3x²",
              "accept": [
                "3x²",
                "3x^2"
              ],
              "steps": [
                "(3x³)² = 9x⁶",
                "9x⁶ ÷ 3x⁴ = 3x²"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "순환소수 0.272727…을 기약분수로 나타내면?",
            "answer": "3/11",
            "accept": [
              "3/11"
            ],
            "hint": "x = 0.272727…라 하면 100x = 27.272727…이에요.",
            "steps": [
              "x = 0.272727…",
              "100x = 27.272727…",
              "100x − x = 99x = 27",
              "x = 27/99 = 3/11"
            ],
            "similar": {
              "q": "순환소수 0.181818…을 기약분수로 나타내면?",
              "answer": "2/11",
              "accept": [
                "2/11"
              ],
              "steps": [
                "x = 0.181818… → 100x − x = 99x = 18",
                "x = 18/99 = 2/11"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−3x²y)² × 2y ÷ 6xy를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "3x³y²",
            "accept": [
              "3x³y²",
              "3x^3y^2"
            ],
            "hint": "(−3x²y)²에서 (−3)² = 9, (x²)² = x⁴이에요. 나눗셈에서는 지수를 빼요.",
            "steps": [
              "(−3x²y)² = (−3)² × x⁴ × y² = 9x⁴y²",
              "9x⁴y² × 2y = 18x⁴y³",
              "18x⁴y³ ÷ 6xy = (18 ÷ 6) × x^(4−1) × y^(3−1)",
              "= 3x³y²"
            ],
            "similar": {
              "q": "(−2x³y)² × 3y ÷ 6x²y를 계산하세요.",
              "answer": "2x⁴y²",
              "accept": [
                "2x⁴y²",
                "2x^4y^2"
              ],
              "steps": [
                "(−2x³y)² = 4x⁶y²",
                "4x⁶y² × 3y = 12x⁶y³",
                "12x⁶y³ ÷ 6x²y = 2x⁴y²"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "시간 속의 너에게",
        "author": "김문경 외 4인",
        "publisher": "사계절",
        "pages": "61~80쪽",
        "words": [
          {
            "word": "용기",
            "meaning": "겁이 나도 해내려는 씩씩한 마음"
          },
          {
            "word": "변화",
            "meaning": "전과 달리 달라짐"
          },
          {
            "word": "희망",
            "meaning": "앞으로 잘될 것이라는 기대"
          }
        ],
        "questions": [
          "오늘 읽은 61~80쪽에서 인물이 가장 고민한 것은 무엇이었나요?",
          "오늘 읽은 부분에서 기억에 남는 문장 하나와 그 이유를 적어 보세요."
        ]
      }
    },
    "5": {
      "label": "Day 5",
      "date": "2027-01-02",
      "chineseDay": 5,
      "english": {
        "title": "영단어 15개",
        "words": [
          {
            "word": "knowledge",
            "ipa": "/ˈnɑːlɪdʒ/",
            "pos": "명사",
            "ko": "지식",
            "example": "Reading books gives us a lot of knowledge.",
            "exampleKo": "책을 읽으면 우리는 많은 지식을 얻는다."
          },
          {
            "word": "language",
            "ipa": "/ˈlæŋɡwɪdʒ/",
            "pos": "명사",
            "ko": "언어, 말",
            "example": "English is a language spoken all over the world.",
            "exampleKo": "영어는 전 세계에서 쓰이는 언어이다."
          },
          {
            "word": "lesson",
            "ipa": "/ˈlesn/",
            "pos": "명사",
            "ko": "수업, 교훈",
            "example": "Today's lesson was about saving water.",
            "exampleKo": "오늘 수업은 물을 아끼는 것에 관한 것이었다."
          },
          {
            "word": "message",
            "ipa": "/ˈmesɪdʒ/",
            "pos": "명사",
            "ko": "메시지, 전하는 말",
            "example": "I sent a short message to my friend.",
            "exampleKo": "나는 친구에게 짧은 메시지를 보냈다."
          },
          {
            "word": "method",
            "ipa": "/ˈmeθəd/",
            "pos": "명사",
            "ko": "방법",
            "example": "This is a simple method for memorizing words.",
            "exampleKo": "이것은 단어를 외우는 간단한 방법이다."
          },
          {
            "word": "nature",
            "ipa": "/ˈneɪtʃər/",
            "pos": "명사",
            "ko": "자연",
            "example": "We should protect nature for the next generation.",
            "exampleKo": "우리는 다음 세대를 위해 자연을 보호해야 한다."
          },
          {
            "word": "neighbor",
            "ipa": "/ˈneɪbər/",
            "pos": "명사",
            "ko": "이웃, 옆집 사람",
            "example": "Our neighbor often shares vegetables from her garden.",
            "exampleKo": "우리 이웃은 자주 자기 정원에서 난 채소를 나눠 주신다."
          },
          {
            "word": "notice",
            "ipa": "/ˈnoʊtɪs/",
            "pos": "동사",
            "ko": "알아차리다, 안내문",
            "example": "Did you notice the new sign on the wall?",
            "exampleKo": "벽에 붙은 새 안내문을 알아차렸니?"
          },
          {
            "word": "offer",
            "ipa": "/ˈɔːfər/",
            "pos": "동사",
            "ko": "(기꺼이) 주다, 제안하다",
            "example": "He offered to carry my heavy bag.",
            "exampleKo": "그는 내 무거운 가방을 들어 주겠다고 했다."
          },
          {
            "word": "order",
            "ipa": "/ˈɔːrdər/",
            "pos": "명사",
            "ko": "순서, 주문",
            "example": "Please put the books in order on the shelf.",
            "exampleKo": "책을 선반에 순서대로 정리해 주세요."
          },
          {
            "word": "patient",
            "ipa": "/ˈpeɪʃnt/",
            "pos": "형용사",
            "ko": "참을성 있는",
            "example": "You must be patient when you learn something new.",
            "exampleKo": "새로운 것을 배울 때는 참을성 있어야 한다."
          },
          {
            "word": "perfect",
            "ipa": "/ˈpɜːrfɪkt/",
            "pos": "형용사",
            "ko": "완벽한",
            "example": "Nobody is perfect, so don't be afraid of mistakes.",
            "exampleKo": "완벽한 사람은 없으니 실수를 두려워하지 마라."
          },
          {
            "word": "popular",
            "ipa": "/ˈpɑːpjələr/",
            "pos": "형용사",
            "ko": "인기 있는",
            "example": "This song is popular among middle school students.",
            "exampleKo": "이 노래는 중학생들 사이에서 인기가 많다."
          },
          {
            "word": "practice",
            "ipa": "/ˈpræktɪs/",
            "pos": "명사",
            "ko": "연습, 연습하다",
            "example": "Daily practice makes your writing better.",
            "exampleKo": "매일 하는 연습이 글쓰기를 더 좋게 만든다."
          },
          {
            "word": "promise",
            "ipa": "/ˈprɑːmɪs/",
            "pos": "명사",
            "ko": "약속, 약속하다",
            "example": "I will keep my promise to study every morning.",
            "exampleKo": "나는 매일 아침 공부하겠다는 약속을 지킬 것이다."
          }
        ]
      },
      "math": {
        "unit": "유리수와 순환소수·지수법칙·다항식의 계산",
        "problems": [
          {
            "key": "m1",
            "type": "응용",
            "q": "분수 2/7을 소수로 나타내면 순환소수가 됩니다. 이때 순환마디를 구하세요.",
            "answer": "285714",
            "accept": [
              "285714"
            ],
            "hint": "2 ÷ 7을 직접 나눗셈해 보고, 같은 나머지가 다시 나오는 곳까지의 숫자가 순환마디예요.",
            "steps": [
              "2 ÷ 7 = 0.285714285714…",
              "2 ÷ 7의 나머지가 6번 만에 처음으로 되돌아와요",
              "순환마디: 285714"
            ],
            "similar": {
              "q": "분수 3/7을 소수로 나타내면 순환소수가 됩니다. 이때 순환마디를 구하세요.",
              "answer": "428571",
              "accept": [
                "428571"
              ],
              "steps": [
                "3 ÷ 7 = 0.428571428571…",
                "순환마디: 428571"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "(x²y³)⁴ ÷ (x³y²)²를 간단히 하세요.",
            "answer": "x²y⁸",
            "accept": [
              "x²y⁸",
              "x^2y^8"
            ],
            "hint": "(x²y³)⁴ = x⁸y¹², (x³y²)² = x⁶y⁴로 먼저 계산해요.",
            "steps": [
              "(x²y³)⁴ = x^(2×4) y^(3×4) = x⁸y¹²",
              "(x³y²)² = x^(3×2) y^(2×2) = x⁶y⁴",
              "x⁸y¹² ÷ x⁶y⁴ = x^(8−6) y^(12−4) = x²y⁸"
            ],
            "similar": {
              "q": "(x³y²)³ ÷ (x²y)²를 간단히 하세요.",
              "answer": "x⁵y⁴",
              "accept": [
                "x⁵y⁴",
                "x^5y^4"
              ],
              "steps": [
                "(x³y²)³ = x⁹y⁶",
                "(x²y)² = x⁴y²",
                "x⁹y⁶ ÷ x⁴y² = x⁵y⁴"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(9x³y² − 6x²y³) ÷ 3xy를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "3x²y − 2xy²",
            "accept": [
              "3x²y − 2xy²",
              "3x²y-2xy²",
              "3x^2y-2xy^2",
              "3x²y−2xy²"
            ],
            "hint": "다항식의 각 항을 3xy로 하나씩 나눠요.",
            "steps": [
              "9x³y² ÷ 3xy = (9 ÷ 3) x^(3−1) y^(2−1) = 3x²y",
              "−6x²y³ ÷ 3xy = (−6 ÷ 3) x^(2−1) y^(3−1) = −2xy²",
              "= 3x²y − 2xy²"
            ],
            "similar": {
              "q": "(12x³y − 8x²y²) ÷ 4xy를 계산하세요.",
              "answer": "3x² − 2xy",
              "accept": [
                "3x² − 2xy",
                "3x²-2xy",
                "3x^2-2xy"
              ],
              "steps": [
                "12x³y ÷ 4xy = 3x²",
                "−8x²y² ÷ 4xy = −2xy",
                "= 3x² − 2xy"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "시간 속의 너에게",
        "author": "김문경 외 4인",
        "publisher": "사계절",
        "pages": "81~100쪽",
        "words": [
          {
            "word": "선택",
            "meaning": "여럿 가운데 하나를 골라서 정함"
          },
          {
            "word": "후회",
            "meaning": "이전의 일을 되돌아보며 아쉬워함"
          },
          {
            "word": "성장",
            "meaning": "자라서 더 나아짐"
          }
        ],
        "questions": [
          "오늘 읽은 81~100쪽에서 인물이 내린 중요한 선택은 무엇이었나요?",
          "오늘 읽은 부분에서 가장 기억에 남는 문장 하나와 그 이유를 적어 보세요."
        ]
      }
    }
  }
};
  window.FLC_STUDENT = S;
  window.FLC_STUDENTS = window.FLC_STUDENTS || [];
  window.FLC_STUDENTS.push(S);
})();

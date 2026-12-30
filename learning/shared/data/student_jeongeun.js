/* 우리 가족 학습센터 · 정은 전용 데이터 (이 학생 1명의 정보만 담김) */
(function () {
  var S = {
  "id": "jeongeun",
  "name": "정은",
  "order": 3,
  "color": "#E97761",
  "soft": "#FDECE7",
  "deep": "#B64E3A",
  "defaultLevels": {
    "english": "기초",
    "chinese": "기초",
    "math": "기초",
    "reading": "기초"
  },
  "gradeByYear": {
    "2026": "초6",
    "2027": "중1"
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
            "word": "morning",
            "ipa": "/ˈmɔːrnɪŋ/",
            "pos": "명사",
            "ko": "아침",
            "example": "I read a book every morning.",
            "exampleKo": "나는 매일 아침 책을 읽는다."
          },
          {
            "word": "library",
            "ipa": "/ˈlaɪbreri/",
            "pos": "명사",
            "ko": "도서관",
            "example": "She borrowed two books from the library.",
            "exampleKo": "그녀는 도서관에서 책 두 권을 빌렸다."
          },
          {
            "word": "favorite",
            "ipa": "/ˈfeɪvərɪt/",
            "pos": "형용사",
            "ko": "가장 좋아하는",
            "example": "My favorite season is winter.",
            "exampleKo": "내가 가장 좋아하는 계절은 겨울이다."
          }
        ]
      },
      "math": {
        "unit": "정수와 유리수",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(−3) + (+7)의 값은?",
            "answer": "4",
            "accept": [
              "4",
              "+4"
            ],
            "hint": "수직선에서 −3에서 오른쪽으로 7칸 움직여요.",
            "steps": [
              "(−3) + (+7) = +(7 − 3)",
              "= +4"
            ],
            "similar": {
              "q": "(−5) + (+8)의 값은?",
              "answer": "3",
              "accept": [
                "3",
                "+3"
              ],
              "steps": [
                "(−5) + (+8) = +(8 − 5)",
                "= +3"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "(+2) − (−5)의 값은?",
            "answer": "7",
            "accept": [
              "7",
              "+7"
            ],
            "hint": "빼는 수의 부호를 바꿔 덧셈으로: a − (−b) = a + b.",
            "steps": [
              "(+2) − (−5) = (+2) + (+5)",
              "= +7"
            ],
            "similar": {
              "q": "(−1) − (−6)의 값은?",
              "answer": "5",
              "accept": [
                "5",
                "+5"
              ],
              "steps": [
                "(−1) − (−6) = (−1) + (+6)",
                "= +5"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−4) × (+3) + (−12) ÷ (−4)를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "-9",
            "accept": [
              "-9"
            ],
            "hint": "곱셈·나눗셈을 덧셈보다 먼저! (−12) ÷ (−4)의 부호도 잘 살펴요.",
            "steps": [
              "곱셈·나눗셈을 먼저: (−4) × (+3) = −12",
              "(−12) ÷ (−4) = +3",
              "(−12) + (+3) = −9"
            ],
            "similar": {
              "q": "(−5) × (+2) + (−16) ÷ (−4)를 계산하세요.",
              "answer": "-6",
              "accept": [
                "-6"
              ],
              "steps": [
                "(−5) × (+2) = −10",
                "(−16) ÷ (−4) = +4",
                "(−10) + (+4) = −6"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "불편한 편의점",
        "author": "김호연",
        "publisher": "나무옆의자",
        "pages": "1~15쪽",
        "words": [
          {
            "word": "노숙인",
            "meaning": "길이나 공원에서 잠을 자며 지내는 사람"
          },
          {
            "word": "파우치",
            "meaning": "화장품·소지품을 담는 작은 주머니"
          },
          {
            "word": "야간 아르바이트",
            "meaning": "밤 시간에 하는 단기 일"
          }
        ],
        "questions": [
          "염 여사와 독고 씨는 어떻게 처음 만나게 되나요?",
          "독고 씨가 편의점에서 일하게 된 이유는 무엇인가요?"
        ]
      }
    },
    "2": {
      "label": "Day 2",
      "date": "2026-12-30",
      "chineseDay": 2,
      "english": {
        "title": "영단어 10개",
        "words": [
          {
            "word": "family",
            "ipa": "/ˈfæməli/",
            "pos": "명사",
            "ko": "가족",
            "example": "My family has five members.",
            "exampleKo": "우리 가족은 다섯 명이다."
          },
          {
            "word": "friend",
            "ipa": "/frend/",
            "pos": "명사",
            "ko": "친구",
            "example": "My best friend lives next door.",
            "exampleKo": "내 가장 친한 친구는 옆집에 산다."
          },
          {
            "word": "school",
            "ipa": "/skuːl/",
            "pos": "명사",
            "ko": "학교",
            "example": "Our school starts in March.",
            "exampleKo": "우리 학교는 3월에 시작한다."
          },
          {
            "word": "teacher",
            "ipa": "/ˈtiːtʃər/",
            "pos": "명사",
            "ko": "선생님",
            "example": "Our teacher gave us a fun project.",
            "exampleKo": "선생님은 우리에게 재미있는 과제를 주셨다."
          },
          {
            "word": "student",
            "ipa": "/ˈstuːdnt/",
            "pos": "명사",
            "ko": "학생",
            "example": "I will be a middle school student next year.",
            "exampleKo": "나는 내년에 중학생이 된다."
          },
          {
            "word": "weather",
            "ipa": "/ˈweðər/",
            "pos": "명사",
            "ko": "날씨",
            "example": "The weather is sunny today.",
            "exampleKo": "오늘 날씨는 맑다."
          },
          {
            "word": "season",
            "ipa": "/ˈsiːzn/",
            "pos": "명사",
            "ko": "계절",
            "example": "Spring is a warm season.",
            "exampleKo": "봄은 따뜻한 계절이다."
          },
          {
            "word": "breakfast",
            "ipa": "/ˈbrekfəst/",
            "pos": "명사",
            "ko": "아침 식사",
            "example": "I had rice and eggs for breakfast.",
            "exampleKo": "나는 아침 식사로 밥과 달걀을 먹었다."
          },
          {
            "word": "exercise",
            "ipa": "/ˈeksərsaɪz/",
            "pos": "명사·동사",
            "ko": "운동(하다)",
            "example": "Daily exercise makes you strong.",
            "exampleKo": "매일 하는 운동은 너를 튼튼하게 만든다."
          },
          {
            "word": "hobby",
            "ipa": "/ˈhɑːbi/",
            "pos": "명사",
            "ko": "취미",
            "example": "My hobby is drawing cartoons.",
            "exampleKo": "내 취미는 만화 그리기이다."
          }
        ]
      },
      "math": {
        "unit": "정수와 유리수의 연산",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(−18) ÷ (+3)의 값은?",
            "answer": "-6",
            "accept": [
              "-6"
            ],
            "hint": "18 ÷ 3 = 6, 부호는 다르면 −.",
            "steps": [
              "(−18) ÷ (+3) = −(18 ÷ 3)",
              "= −6"
            ],
            "similar": {
              "q": "(−21) ÷ (+7)의 값은?",
              "answer": "-3",
              "accept": [
                "-3"
              ],
              "steps": [
                "(−21) ÷ (+7) = −(21 ÷ 7)",
                "= −3"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "|−12| ÷ (−4)의 값은?",
            "answer": "-3",
            "accept": [
              "-3"
            ],
            "hint": "절댓값 |−12| = 12로 먼저 바꿔요.",
            "steps": [
              "|−12| = 12",
              "12 ÷ (−4) = −(12 ÷ 4)",
              "= −3"
            ],
            "similar": {
              "q": "|−20| ÷ (−5)의 값은?",
              "answer": "-4",
              "accept": [
                "-4"
              ],
              "steps": [
                "|−20| = 20",
                "20 ÷ (−5) = −(20 ÷ 5)",
                "= −4"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−20) ÷ (+4) − (−3) × 2를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "1",
            "accept": [
              "1"
            ],
            "hint": "곱셈·나눗셈을 먼저 계산한 뒤 뺄셈을 해요.",
            "steps": [
              "(−20) ÷ (+4) = −5",
              "(−3) × 2 = −6",
              "−5 − (−6) = −5 + 6",
              "= 1"
            ],
            "similar": {
              "q": "(−30) ÷ (+5) − (−2) × 4를 계산하세요.",
              "answer": "2",
              "accept": [
                "2"
              ],
              "steps": [
                "(−30) ÷ (+5) = −6",
                "(−2) × 4 = −8",
                "−6 − (−8) = −6 + 8",
                "= 2"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "불편한 편의점",
        "author": "김호연",
        "publisher": "나무옆의자",
        "pages": "16~30쪽",
        "words": [
          {
            "word": "진상 손님",
            "meaning": "무리한 요구를 하는 손님"
          },
          {
            "word": "단골",
            "meaning": "자주 찾아오는 손님"
          },
          {
            "word": "포스기",
            "meaning": "계산대에서 값을 치르는 기계"
          }
        ],
        "questions": [
          "오늘 읽은 부분에서 독고 씨는 편의점 손님들에게 어떤 모습을 보여 주나요?",
          "편의점 직원과 손님 사이에 어떤 일이 일어났나요?"
        ]
      }
    }
  }
};
  window.FLC_STUDENT = S;
  window.FLC_STUDENTS = window.FLC_STUDENTS || [];
  window.FLC_STUDENTS.push(S);
})();

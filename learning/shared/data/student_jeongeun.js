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
    },
    "3": {
      "label": "Day 3",
      "date": "2026-12-31",
      "chineseDay": 3,
      "english": {
        "title": "영단어 10개",
        "words": [
          {
            "word": "animal",
            "ipa": "/ˈænɪml/",
            "pos": "명사",
            "ko": "동물",
            "example": "A rabbit is a small animal.",
            "exampleKo": "토끼는 작은 동물이다."
          },
          {
            "word": "apple",
            "ipa": "/ˈæpl/",
            "pos": "명사",
            "ko": "사과",
            "example": "I eat an apple every evening.",
            "exampleKo": "나는 매일 저녁 사과를 하나 먹는다."
          },
          {
            "word": "book",
            "ipa": "/bʊk/",
            "pos": "명사",
            "ko": "책",
            "example": "This book is fun to read.",
            "exampleKo": "이 책은 읽으면 재미있다."
          },
          {
            "word": "brother",
            "ipa": "/ˈbrʌðər/",
            "pos": "명사",
            "ko": "남자 형제(형·오빠·남동생)",
            "example": "My brother is taller than me.",
            "exampleKo": "내 남자 형제는 나보다 키가 크다."
          },
          {
            "word": "sister",
            "ipa": "/ˈsɪstər/",
            "pos": "명사",
            "ko": "여자 형제(언니·누나·여동생)",
            "example": "My sister likes to sing.",
            "exampleKo": "내 여자 형제는 노래 부르기를 좋아한다."
          },
          {
            "word": "happy",
            "ipa": "/ˈhæpi/",
            "pos": "형용사",
            "ko": "행복한, 기쁜",
            "example": "I feel happy when my family is together.",
            "exampleKo": "가족이 함께 있을 때 나는 행복하다."
          },
          {
            "word": "water",
            "ipa": "/ˈwɔːtər/",
            "pos": "명사",
            "ko": "물",
            "example": "Please drink enough water.",
            "exampleKo": "물을 충분히 마셔라."
          },
          {
            "word": "music",
            "ipa": "/ˈmjuːzɪk/",
            "pos": "명사",
            "ko": "음악",
            "example": "I listen to music before bed.",
            "exampleKo": "나는 자기 전에 음악을 듣는다."
          },
          {
            "word": "color",
            "ipa": "/ˈkʌlər/",
            "pos": "명사",
            "ko": "색깔",
            "example": "What is your favorite color?",
            "exampleKo": "가장 좋아하는 색깔은 뭐니?"
          },
          {
            "word": "winter",
            "ipa": "/ˈwɪntər/",
            "pos": "명사",
            "ko": "겨울",
            "example": "Winter is cold in Korea.",
            "exampleKo": "한국의 겨울은 춥다."
          }
        ]
      },
      "math": {
        "unit": "정수와 유리수의 사칙계산",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(−7) − (−12)의 값은?",
            "answer": "5",
            "accept": [
              "5",
              "+5"
            ],
            "hint": "빼는 수의 부호를 바꿔 덧셈으로: a − (−b) = a + b.",
            "steps": [
              "(−7) − (−12) = (−7) + (+12)",
              "= +5"
            ],
            "similar": {
              "q": "(−4) − (−9)의 값은?",
              "answer": "5",
              "accept": [
                "5",
                "+5"
              ],
              "steps": [
                "(−4) − (−9) = (−4) + (+9)",
                "= +5"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "분수 3/4에 (+8)을 곱한 값은?",
            "answer": "6",
            "accept": [
              "6",
              "+6"
            ],
            "hint": "3/4 × 8 = (3 × 8) ÷ 4, 부호는 (+) × (+) = +예요.",
            "steps": [
              "(+3/4) × (+8) = +(3 × 8 ÷ 4)",
              "= +6"
            ],
            "similar": {
              "q": "분수 2/5에 (+15)를 곱한 값은?",
              "answer": "6",
              "accept": [
                "6",
                "+6"
              ],
              "steps": [
                "(+2/5) × (+15) = +(2 × 15 ÷ 5)",
                "= +6"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−5) × (+4) − (−18) ÷ (+3)를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "-14",
            "accept": [
              "-14"
            ],
            "hint": "곱셈·나눗셈을 먼저! (−5) × (+4)의 부호는 −예요.",
            "steps": [
              "곱셈·나눗셈을 먼저: (−5) × (+4) = −20",
              "(−18) ÷ (+3) = −6",
              "−20 − (−6) = −20 + 6",
              "= −14"
            ],
            "similar": {
              "q": "(−3) × (+6) − (−20) ÷ (+4)를 계산하세요.",
              "answer": "-13",
              "accept": [
                "-13"
              ],
              "steps": [
                "(−3) × (+6) = −18",
                "(−20) ÷ (+4) = −5",
                "−18 − (−5) = −18 + 5 = −13"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "불편한 편의점",
        "author": "김호연",
        "publisher": "나무옆의자",
        "pages": "31~45쪽",
        "words": [
          {
            "word": "배려",
            "meaning": "남을 생각해 주는 마음씨"
          },
          {
            "word": "오해",
            "meaning": "사실과 다르게 잘못 생각하는 것"
          },
          {
            "word": "사정",
            "meaning": "어떤 일의 까닭이나 형편"
          }
        ],
        "questions": [
          "오늘 읽은 31~45쪽에서 독고 씨가 편의점 사람들과 나눈 대화 중 기억에 남는 것은 무엇이었나요?",
          "오늘 읽은 부분에서 기억에 남는 장면 하나와 그 이유를 적어 보세요."
        ]
      }
    },
    "4": {
      "label": "Day 4",
      "date": "2027-01-01",
      "chineseDay": 4,
      "english": {
        "title": "영단어 10개",
        "words": [
          {
            "word": "mother",
            "ipa": "/ˈmʌðər/",
            "pos": "명사",
            "ko": "어머니",
            "example": "My mother makes delicious soup.",
            "exampleKo": "우리 어머니는 맛있는 국을 끓이신다."
          },
          {
            "word": "father",
            "ipa": "/ˈfɑːðər/",
            "pos": "명사",
            "ko": "아버지",
            "example": "My father drives me to school on rainy days.",
            "exampleKo": "비 오는 날에는 아버지가 학교까지 태워다 주신다."
          },
          {
            "word": "dog",
            "ipa": "/dɔːɡ/",
            "pos": "명사",
            "ko": "개, 강아지",
            "example": "The dog is running in the yard.",
            "exampleKo": "그 개는 마당을 달리고 있다."
          },
          {
            "word": "cat",
            "ipa": "/kæt/",
            "pos": "명사",
            "ko": "고양이",
            "example": "The cat is sleeping on the sofa.",
            "exampleKo": "고양이가 소파에서 자고 있다."
          },
          {
            "word": "house",
            "ipa": "/haʊs/",
            "pos": "명사",
            "ko": "집",
            "example": "Our house has a small garden.",
            "exampleKo": "우리 집에는 작은 정원이 있다."
          },
          {
            "word": "summer",
            "ipa": "/ˈsʌmər/",
            "pos": "명사",
            "ko": "여름",
            "example": "Summer is the hottest season.",
            "exampleKo": "여름은 가장 더운 계절이다."
          },
          {
            "word": "autumn",
            "ipa": "/ˈɔːtəm/",
            "pos": "명사",
            "ko": "가을",
            "example": "Leaves turn red in autumn.",
            "exampleKo": "가을에는 나뭇잎이 붉게 물든다."
          },
          {
            "word": "read",
            "ipa": "/riːd/",
            "pos": "동사",
            "ko": "읽다",
            "example": "I read a book before I sleep.",
            "exampleKo": "나는 자기 전에 책을 읽는다."
          },
          {
            "word": "write",
            "ipa": "/raɪt/",
            "pos": "동사",
            "ko": "쓰다",
            "example": "Please write your name here.",
            "exampleKo": "여기에 이름을 써 주세요."
          },
          {
            "word": "study",
            "ipa": "/ˈstʌdi/",
            "pos": "동사",
            "ko": "공부하다",
            "example": "We study math every morning.",
            "exampleKo": "우리는 매일 아침 수학을 공부한다."
          }
        ]
      },
      "math": {
        "unit": "정수와 유리수의 연산",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(−3) × (+7)의 값은?",
            "answer": "-21",
            "accept": [
              "-21"
            ],
            "hint": "부호가 다르면 곱한 결과는 음수(−)예요.",
            "steps": [
              "(−3) × (+7) = −(3 × 7)",
              "= −21"
            ],
            "similar": {
              "q": "(−4) × (+5)의 값은?",
              "answer": "-20",
              "accept": [
                "-20"
              ],
              "steps": [
                "(−4) × (+5) = −(4 × 5)",
                "= −20"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "분수 (−2/5)에 (+15)를 곱한 값은?",
            "answer": "-6",
            "accept": [
              "-6"
            ],
            "hint": "(−) × (+) = −, 2/5 × 15 = (2 × 15) ÷ 5예요.",
            "steps": [
              "(−2/5) × (+15) = −(2 × 15 ÷ 5)",
              "= −6"
            ],
            "similar": {
              "q": "분수 (−3/4)에 (+12)를 곱한 값은?",
              "answer": "-9",
              "accept": [
                "-9"
              ],
              "steps": [
                "(−3/4) × (+12) = −(3 × 12 ÷ 4)",
                "= −9"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−4) × (+6) − (−24) ÷ (−8)를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "-27",
            "accept": [
              "-27"
            ],
            "hint": "곱셈·나눗셈을 먼저! (−24) ÷ (−8)은 부호가 같으니 +예요.",
            "steps": [
              "곱셈·나눗셈을 먼저: (−4) × (+6) = −24",
              "(−24) ÷ (−8) = +3",
              "−24 − (+3) = −24 − 3",
              "= −27"
            ],
            "similar": {
              "q": "(−5) × (+4) − (−18) ÷ (−6)를 계산하세요.",
              "answer": "-23",
              "accept": [
                "-23"
              ],
              "steps": [
                "(−5) × (+4) = −20",
                "(−18) ÷ (−6) = +3",
                "−20 − (+3) = −23"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "불편한 편의점",
        "author": "김호연",
        "publisher": "나무옆의자",
        "pages": "46~60쪽",
        "words": [
          {
            "word": "위로",
            "meaning": "힘들거나 슬픈 마음을 달래 줌"
          },
          {
            "word": "온기",
            "meaning": "따뜻한 기운"
          },
          {
            "word": "인연",
            "meaning": "이어져서 만나게 된 관계"
          }
        ],
        "questions": [
          "오늘 읽은 46~60쪽에서 등장인물 사이에 어떤 따뜻한 일이 있었나요?",
          "오늘 읽은 부분에서 가장 기억에 남는 장면 하나와 그 이유를 적어 보세요."
        ]
      }
    },
    "5": {
      "label": "Day 5",
      "date": "2027-01-02",
      "chineseDay": 5,
      "english": {
        "title": "영단어 10개",
        "words": [
          {
            "word": "food",
            "ipa": "/fuːd/",
            "pos": "명사",
            "ko": "음식",
            "example": "Korean food is famous around the world.",
            "exampleKo": "한국 음식은 세계적으로 유명하다."
          },
          {
            "word": "drink",
            "ipa": "/drɪŋk/",
            "pos": "동사",
            "ko": "마시다, 음료",
            "example": "Please drink some water before you run.",
            "exampleKo": "뛰기 전에 물 좀 마셔라."
          },
          {
            "word": "milk",
            "ipa": "/mɪlk/",
            "pos": "명사",
            "ko": "우유",
            "example": "There is a carton of milk in the fridge.",
            "exampleKo": "냉장고에 우유 한 갑이 있다."
          },
          {
            "word": "bread",
            "ipa": "/bred/",
            "pos": "명사",
            "ko": "빵",
            "example": "Mom buys fresh bread at the bakery.",
            "exampleKo": "엄마는 빵집에서 갓 구운 빵을 산다."
          },
          {
            "word": "rice",
            "ipa": "/raɪs/",
            "pos": "명사",
            "ko": "밥, 쌀",
            "example": "My grandmother grows rice in the country.",
            "exampleKo": "할머니는 시골에서 쌀을 기르신다."
          },
          {
            "word": "egg",
            "ipa": "/eɡ/",
            "pos": "명사",
            "ko": "달걀",
            "example": "I ate a boiled egg for breakfast.",
            "exampleKo": "나는 아침으로 삶은 달걀을 하나 먹었다."
          },
          {
            "word": "fruit",
            "ipa": "/fruːt/",
            "pos": "명사",
            "ko": "과일",
            "example": "Fresh fruit is good for your body.",
            "exampleKo": "신선한 과일은 몸에 좋다."
          },
          {
            "word": "lunch",
            "ipa": "/lʌntʃ/",
            "pos": "명사",
            "ko": "점심",
            "example": "We eat lunch at twelve thirty.",
            "exampleKo": "우리는 12시 30분에 점심을 먹는다."
          },
          {
            "word": "dinner",
            "ipa": "/ˈdɪnər/",
            "pos": "명사",
            "ko": "저녁 식사",
            "example": "Our family eats dinner together at seven.",
            "exampleKo": "우리 가족은 일곱 시에 함께 저녁을 먹는다."
          },
          {
            "word": "cook",
            "ipa": "/kʊk/",
            "pos": "동사",
            "ko": "요리하다",
            "example": "My dad can cook delicious noodles.",
            "exampleKo": "아빠는 맛있는 국수를 끓일 수 있다."
          }
        ]
      },
      "math": {
        "unit": "정수와 유리수의 사칙계산",
        "problems": [
          {
            "key": "m1",
            "type": "기초",
            "q": "(−8) × (−6)의 값은?",
            "answer": "48",
            "accept": [
              "48",
              "+48"
            ],
            "hint": "부호가 같으면 곱한 결과는 양수(+)예요.",
            "steps": [
              "(−8) × (−6) = +(8 × 6)",
              "= 48"
            ],
            "similar": {
              "q": "(−9) × (−7)의 값은?",
              "answer": "63",
              "accept": [
                "63",
                "+63"
              ],
              "steps": [
                "(−9) × (−7) = +(9 × 7)",
                "= 63"
              ]
            }
          },
          {
            "key": "m2",
            "type": "응용",
            "q": "분수 (−2/3)을 (+4)로 나눈 값은?",
            "answer": "-1/6",
            "accept": [
              "-1/6",
              "−1/6"
            ],
            "hint": "(−) ÷ (+) = −, (−2/3) ÷ 4 = (−2/3) × (1/4)예요.",
            "steps": [
              "(−2/3) ÷ (+4) = (−2/3) × (1/4)",
              "= −(2 / 12) = −1/6"
            ],
            "similar": {
              "q": "분수 (−3/5)을 (+6)으로 나눈 값은?",
              "answer": "-1/10",
              "accept": [
                "-1/10",
                "−1/10"
              ],
              "steps": [
                "(−3/5) ÷ (+6) = (−3/5) × (1/6)",
                "= −3/30 = −1/10"
              ]
            }
          },
          {
            "key": "m3",
            "type": "서술형",
            "q": "(−5) × (−4) − (−24) ÷ (+8)를 계산하고, 풀이 과정을 차례대로 적어 보세요.",
            "answer": "23",
            "accept": [
              "23",
              "+23"
            ],
            "hint": "곱셈·나눗셈을 먼저! (−5) × (−4)는 양수, (−24) ÷ (+8)은 음수예요.",
            "steps": [
              "곱셈·나눗셈을 먼저: (−5) × (−4) = +20",
              "(−24) ÷ (+8) = −3",
              "+20 − (−3) = 20 + 3",
              "= 23"
            ],
            "similar": {
              "q": "(−4) × (−6) − (−30) ÷ (+5)를 계산하세요.",
              "answer": "30",
              "accept": [
                "30",
                "+30"
              ],
              "steps": [
                "(−4) × (−6) = 24",
                "(−30) ÷ (+5) = −6",
                "24 − (−6) = 24 + 6 = 30"
              ]
            }
          }
        ]
      },
      "reading": {
        "book": "불편한 편의점",
        "author": "김호연",
        "publisher": "나무옆의자",
        "pages": "61~75쪽",
        "words": [
          {
            "word": "추억",
            "meaning": "지나간 일을 떠올려 생각함"
          },
          {
            "word": "약속",
            "meaning": "앞으로 꼭 하기로 정한 일"
          },
          {
            "word": "설렘",
            "meaning": "기대되어 마음이 들뜸"
          }
        ],
        "questions": [
          "오늘 읽은 61~75쪽에서 독고 씨와 편의점 손님 사이에 어떤 일이 있었나요?",
          "오늘 읽은 부분에서 가장 기억에 남는 장면 하나와 그 이유를 적어 보세요."
        ]
      }
    }
  }
};
  window.FLC_STUDENT = S;
  window.FLC_STUDENTS = window.FLC_STUDENTS || [];
  window.FLC_STUDENTS.push(S);
})();

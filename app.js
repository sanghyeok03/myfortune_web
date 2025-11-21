// ===============================================
// MyFortune SPA 스크립트
// - 화면 전환
// - 운세 뽑기
// - 5종 테스트 (연애/성격/금전/커리어/행운색)
// ===============================================

document.addEventListener("DOMContentLoaded", () => {
  const views = document.querySelectorAll("[data-view]");
  const navButtons = document.querySelectorAll("[data-target]");

  const fortuneForm = document.getElementById("fortuneForm");
  const fortuneMessageCard = document.getElementById("fortuneMessageCard");
  const fortuneHeading = document.getElementById("fortuneHeading");
  const fortuneMessageText = document.getElementById("fortuneMessageText");
  const fortuneIcon = document.getElementById("fortuneIcon");
  const fortuneExtraText = document.getElementById("fortuneExtraText");
  const fortuneAgainBtn = document.getElementById("fortuneAgain");

  const quizzes = {};
  const fortuneIcons = ["✨", "🌙", "⭐", "🔮", "🪐", "🌈"];
  let fortuneUser = null;

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.target));
  });

  function showView(viewId) {
    views.forEach((view) => {
      view.classList.toggle("active", view.id === viewId);
    });

    if (viewId === "fortune") {
      resetFortuneFlow(true);
    }

    if (quizzes[viewId]) {
      quizzes[viewId].reset(false);
      quizzes[viewId].render();
    }
  }

  // ===== 오늘의 운세 =====
  const fortunes = [
    "오늘은 좋은 기운이 가득한 하루!",
    "새로운 인연이 다가옵니다.",
    "지금의 선택이 큰 행운을 부릅니다.",
    "잠시 멈춰 숨을 고르면 해답이 보입니다.",
    "예상치 못한 선물을 받게 될 거예요.",
    "마음속 고민이 가볍게 풀릴 날입니다.",
    "작은 친절이 큰 기쁨으로 돌아옵니다.",
    "오늘은 스스로를 칭찬해 주세요.",
    "과감한 도전이 멋진 결과로 이어집니다.",
    "느긋함이 행운을 불러옵니다.",
    "소중한 사람이 당신을 떠올리고 있어요.",
    "기다린 답장이 찾아옵니다.",
    "오늘의 웃음이 내일의 힘이 됩니다.",
    "놓쳤던 기회를 다시 잡게 됩니다.",
    "좋은 소식이 기분좋은 파도를 만들어요.",
    "마음의 소리에 귀 기울이면 길이 보입니다.",
    "골치 아픈 일이 자연스럽게 해결됩니다.",
    "작지만 확실한 행복이 곁에 있어요.",
    "예감이 좋은 방향으로 적중합니다.",
    "행운의 숫자 7! 오늘 당신을 응원합니다."
  ];

  const pickFortuneMessage = () => fortunes[Math.floor(Math.random() * fortunes.length)];

  const formatBirth = (value) => {
    if (!value) return "생일 정보 없음";
    try {
      return new Date(value).toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    } catch (error) {
      return value;
    }
  };

  const resetFortuneFlow = (shouldResetForm = true) => {
    fortuneUser = null;
    if (shouldResetForm) fortuneForm?.reset();
    fortuneForm?.removeAttribute("hidden");
    fortuneMessageCard?.setAttribute("hidden", "");
    updateFortuneQueryParams(null);
  };

  const updateFortuneQueryParams = (user) => {
    const url = new URL(window.location.href);
    if (user?.name) {
      url.searchParams.set("fortuneName", user.name);
    } else {
      url.searchParams.delete("fortuneName");
    }
    if (user?.mbti) {
      url.searchParams.set("fortuneMbti", user.mbti);
    } else {
      url.searchParams.delete("fortuneMbti");
    }
    history.replaceState(null, "", url);
  };

  const displayFortuneMessage = () => {
    if (!fortuneUser) return;
    const message = pickFortuneMessage();
    const icon = fortuneIcons[Math.floor(Math.random() * fortuneIcons.length)];

    fortuneHeading.textContent = `${fortuneUser.name}님을 위한 오늘의 메시지`;
    fortuneMessageText.textContent = message;
    fortuneIcon.textContent = icon;

    const extraPieces = [
      formatBirth(fortuneUser.birth),
      fortuneUser.gender || "성별 정보 없음"
    ];
    if (fortuneUser.mbti) extraPieces.push(`MBTI ${fortuneUser.mbti}`);
    fortuneExtraText.textContent = extraPieces.join(" · ");

    fortuneForm?.setAttribute("hidden", "");
    fortuneMessageCard?.removeAttribute("hidden");
  };

  const handleFortuneSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(fortuneForm);
    const user = {
      name: formData.get("userName")?.trim() || "게스트",
      birth: formData.get("userBirth"),
      gender: formData.get("userGender"),
      mbti: formData.get("userMbti") || ""
    };

    fortuneUser = user;
    updateFortuneQueryParams(user);
    displayFortuneMessage();
  };

  fortuneForm?.addEventListener("submit", handleFortuneSubmit);
  fortuneAgainBtn?.addEventListener("click", () => resetFortuneFlow(true));

  // ===== 공통 퀴즈 클래스 =====
  class Quiz {
    constructor(config) {
      this.questions = config.questions;
      this.results = config.results;
      this.mode = config.mode; // 'score' | 'trait'
      this.questionBox = document.getElementById(config.questionBoxId);
      this.resultBox = document.getElementById(config.resultBoxId);
      this.traitCounts = {};
      this.currentIndex = 0;
      this.score = 0;
      this.title = config.title;
      this.resultTemplate = config.resultTemplate;
      this.traitDefaults = config.traitDefaults || [];
      this.shareLabel = config.shareLabel;
      this.extraRenderer = config.extraRenderer;
    }

    render() {
      if (!this.questionBox || !this.resultBox) return;

      if (this.currentIndex >= this.questions.length) {
        this.showResult();
        return;
      }

      const current = this.questions[this.currentIndex];
      this.resultBox.innerHTML = "";
      this.resultBox.style.display = "none";

      this.questionBox.innerHTML = `
        <h3>Q${this.currentIndex + 1}. ${current.question}</h3>
        <ul class="choice-list">
          ${current.options
            .map(
              (option, idx) => `
                <li>
                  <button data-option="${idx}">
                    <span>${option.label || String.fromCharCode(65 + idx)}.</span>
                    ${option.text}
                  </button>
                </li>
              `
            )
            .join("")}
        </ul>
      `;

      this.questionBox
        .querySelectorAll("button")
        .forEach((btn, index) => {
          btn.addEventListener("click", () => this.handleAnswer(current.options[index]));
        });
    }

    handleAnswer(option) {
      if (this.mode === "score") {
        this.score += option.value;
      } else if (this.mode === "trait") {
        this.traitCounts[option.trait] = (this.traitCounts[option.trait] || 0) + 1;
      }
      this.currentIndex += 1;
      this.render();
    }

    showResult() {
      let resultContent = "";

      if (this.mode === "score") {
        const result =
          this.results.find((res) => this.score >= res.minScore) ||
          this.results[this.results.length - 1];

        resultContent = this.resultTemplate(result);
      } else {
        const defaultTraits =
          this.traitDefaults.length > 0 ? this.traitDefaults : Object.keys(this.results);

        defaultTraits.forEach((trait) => {
          if (typeof this.traitCounts[trait] === "undefined") {
            this.traitCounts[trait] = 0;
          }
        });

        const dominantTrait = Object.entries(this.traitCounts).sort(
          (a, b) => b[1] - a[1]
        )[0][0];
        const result = this.results[dominantTrait];
        resultContent = this.resultTemplate(result, dominantTrait);
      }

      this.questionBox.innerHTML = `
        <p>모든 질문을 완료했습니다.</p>
        <button class="ghost" id="${this.title}Retry">다시 하기</button>
      `;
      this.questionBox.querySelector("button").addEventListener("click", () => this.reset(true));

      this.resultBox.innerHTML = `
        ${resultContent}
        <div class="share-group">
          <button class="secondary" onclick="shareKakao()">
            카카오톡 공유
          </button>
          <button onclick="copyLink()">링크 복사</button>
        </div>
      `;

      if (this.extraRenderer) {
        this.resultBox.innerHTML += this.extraRenderer();
      }

      this.resultBox.style.display = "block";
    }

    reset(autoRender = false) {
      this.currentIndex = 0;
      this.score = 0;
      this.traitCounts = {};
      if (autoRender) this.render();
    }
  }

  // ===== 테스트 정의 =====
  const loveQuestions = [
    {
      question: "새로운 인연을 만났을 때 당신의 첫 반응은?",
      options: [
        { text: "적극적으로 티를 내며 대화를 이끈다", value: 4 },
        { text: "편안하게 호기심을 표현한다", value: 3 },
        { text: "상대의 분위기를 파악하며 조심스레 다가간다", value: 2 },
        { text: "상대가 먼저 다가올 때까지 기다린다", value: 1 }
      ]
    },
    {
      question: "마음에 드는 사람이 연락을 늦게 할 때 당신은?",
      options: [
        { text: "바로 연락해 속마음을 말한다", value: 4 },
        { text: "조금 기다린 뒤 솔직하게 묻는다", value: 3 },
        { text: "상대의 상황을 배려하며 재촉하지 않는다", value: 2 },
        { text: "상대의 연락을 기다리며 마음을 다스린다", value: 1 }
      ]
    },
    {
      question: "당신이 생각하는 최고의 데이트는?",
      options: [
        { text: "강렬한 액티비티와 이벤트가 있는 날", value: 4 },
        { text: "서로의 이야기를 듣고 공감하는 날", value: 3 },
        { text: "취미를 공유하며 성장하는 날", value: 2 },
        { text: "조용히 휴식하며 함께 쉬는 날", value: 1 }
      ]
    },
    {
      question: "연애 중 갈등이 생겼을 때 해결 방식은?",
      options: [
        { text: "직접 만나 솔직하게 풀어낸다", value: 4 },
        { text: "차분히 시간을 갖고 대화를 이어간다", value: 3 },
        { text: "편지를 써서 감정을 정리한다", value: 2 },
        { text: "잠시 거리를 두고 스스로를 돌본다", value: 1 }
      ]
    },
    {
      question: "연애에서 가장 중요한 가치는?",
      options: [
        { text: "뜨거운 열정과 설렘", value: 4 },
        { text: "진정성 있는 소통", value: 3 },
        { text: "서로의 성장 지원", value: 2 },
        { text: "나와 상대의 균형 잡힌 평화", value: 1 }
      ]
    },
    {
      question: "데이트 준비를 할 때 나는?",
      options: [
        { text: "서프라이즈와 이벤트를 기획한다", value: 4 },
        { text: "상대의 취향을 분석해 맞춘다", value: 3 },
        { text: "함께 할 활동을 상의한다", value: 2 },
        { text: "편안한 일정으로 흐름을 맡긴다", value: 1 }
      ]
    },
    {
      question: "연애 초반, 메시지 스타일은?",
      options: [
        { text: "자주 연락해 마음을 표현한다", value: 4 },
        { text: "상대의 속도에 맞춘다", value: 3 },
        { text: "필요한 순간에 진심을 담는다", value: 2 },
        { text: "감정이 안정되면 천천히 보낸다", value: 1 }
      ]
    },
    {
      question: "연애의 리듬이 느려졌다고 느낄 때?",
      options: [
        { text: "새로운 데이트 테마를 제안한다", value: 4 },
        { text: "솔직히 마음을 나누는 시간을 만든다", value: 3 },
        { text: "함께 성장할 목표를 다시 세운다", value: 2 },
        { text: "잠시 서로에게 여유를 준다", value: 1 }
      ]
    },
    {
      question: "사랑을 표현하는 나만의 방식은?",
      options: [
        { text: "아낌없는 애정 표현과 스킨십", value: 4 },
        { text: "깊고 진정성 있는 대화", value: 3 },
        { text: "작은 기록과 선물", value: 2 },
        { text: "조용한 시간과 배려", value: 1 }
      ]
    },
    {
      question: "2025년에 기대하는 연애 모습은?",
      options: [
        { text: "영화 같은 강렬한 사랑", value: 4 },
        { text: "단단한 신뢰와 소통", value: 3 },
        { text: "서로의 성장을 돕는 파트너십", value: 2 },
        { text: "편안하게 숨 쉴 수 있는 관계", value: 1 }
      ]
    }
  ];

  const loveResults = [
    { minScore: 36, title: "초신성 로맨스", message: "짜릿한 인연이 곧 폭발하듯 다가옵니다. 솔직함이 당신의 무기!" },
    { minScore: 33, title: "폭풍 연애운", message: "감정의 파도 속에서도 중심을 잡으면 잊지 못할 추억이 만들어져요." },
    { minScore: 29, title: "불꽃 연애운", message: "열정과 설렘이 가득합니다. 작은 이벤트도 큰 기쁨이 됩니다." },
    { minScore: 25, title: "오로라 연애운", message: "감정의 스펙트럼이 다채롭습니다. 서로의 감도를 맞춰보세요." },
    { minScore: 21, title: "설렘 연애운", message: "균형 잡힌 설렘이 이어지는 시기, 서로의 속도에 집중해보세요." },
    { minScore: 17, title: "잔잔한 연애운", message: "편안한 교감과 차분한 이야기가 깊어집니다." },
    { minScore: 13, title: "다정한 연애운", message: "작은 배려가 사랑을 자라게 합니다. 은근한 호감이 싹트는 중!" },
    { minScore: 9, title: "성장기 연애운", message: "함께 배우고 익숙해지는 시간이 필요한 시기예요." },
    { minScore: 5, title: "휴식 연애운", message: "스스로를 돌보고 관계의 방향을 점검하면 좋아져요." },
    { minScore: 0, title: "코지 연애운", message: "따뜻한 휴식의 시간이 필요합니다. 자신을 껴안아주세요." }
  ];

  const personalityQuestions = [
    "새로운 프로젝트를 시작할 때 나는?",
    "주말의 완벽한 풍경은?",
    "친구가 고민을 털어놓으면?",
    "일정을 관리하는 방법은?",
    "아이디어가 떠오를 때의 행동은?",
    "내가 편안함을 느끼는 공간은?",
    "팀 프로젝트에서 주로 맡는 역할은?",
    "예상치 못한 변화가 찾아오면?",
    "새로운 사람을 만날 때 나는?",
    "내가 추구하는 삶의 키워드는?"
  ].map((question, idx) => {
    const optionsByIndex = [
      [
        { text: "먼저 계획부터 세운다", trait: "planner" },
        { text: "즉흥적으로 감각을 따른다", trait: "free" },
        { text: "사람들과 아이디어를 모은다", trait: "connector" }
      ],
      [
        { text: "집에서 차분히 정리한다", trait: "planner" },
        { text: "갑작스러운 여행을 떠난다", trait: "free" },
        { text: "지인들과 소셜 타임을 가진다", trait: "connector" }
      ],
      [
        { text: "현실적인 해결책을 제시한다", trait: "planner" },
        { text: "공감하며 기분 전환을 돕는다", trait: "connector" },
        { text: "특별한 활동으로 전환시킨다", trait: "free" }
      ],
      [
        { text: "세부 일정표를 만든다", trait: "planner" },
        { text: "중요 일정만 기록한다", trait: "connector" },
        { text: "대략적인 흐름만 기억한다", trait: "free" }
      ],
      [
        { text: "노트를 열고 정리한다", trait: "planner" },
        { text: "즉시 시도하며 테스트한다", trait: "free" },
        { text: "주변 의견을 수집한다", trait: "connector" }
      ],
      [
        { text: "조용하고 정돈된 공간", trait: "planner" },
        { text: "빛과 음악이 있는 공간", trait: "free" },
        { text: "사람들이 드나드는 공간", trait: "connector" }
      ],
      [
        { text: "프로젝트 매니저", trait: "planner" },
        { text: "아이디어 스파크", trait: "free" },
        { text: "분위기 메이커", trait: "connector" }
      ],
      [
        { text: "계획을 재구성해 대응한다", trait: "planner" },
        { text: "새로운 가능성으로 본다", trait: "free" },
        { text: "주변과 소통해 해결한다", trait: "connector" }
      ],
      [
        { text: "상대에 대해 미리 조사한다", trait: "planner" },
        { text: "대화를 통해 자연스럽게", trait: "connector" },
        { text: "분위기를 보며 즉흥적으로", trait: "free" }
      ],
      [
        { text: "안정과 루틴", trait: "planner" },
        { text: "흥미진진한 모험", trait: "free" },
        { text: "사람과의 연결", trait: "connector" }
      ]
    ];
    return {
      question,
      options: optionsByIndex[idx].map((opt, idx2) => ({
        ...opt,
        label: ["A", "B", "C"][idx2]
      }))
    };
  });

  const personalityResults = {
    planner: {
      title: "디테일 파수꾼",
      description: "섬세한 계획러! 안정감과 신중함이 당신의 큰 장점입니다."
    },
    free: {
      title: "자유로운 모험가",
      description: "유연함과 즉흥성이 돋보입니다. 새로운 자극에서 영감을 얻어요."
    },
    connector: {
      title: "따뜻한 촉진자",
      description: "사람 사이에서 에너지를 얻고, 분위기를 부드럽게 만드는 능력이 있습니다."
    }
  };

  const wealthQuestions = [
    "월급이나 수입이 들어오면 가장 먼저 하는 행동은?",
    "지출 내역을 확인할 때 어떤 기분인가요?",
    "예상치 못한 수입이 생기면?",
    "투자나 재테크에 대한 생각은?",
    "돈을 쓸 때 가장 중요하게 생각하는 것은?",
    "올해 목표로 삼은 재정 습관은?",
    "친구가 재정 조언을 구하면?",
    "금전운이 확 올 것 같은 날엔?"
  ].map((question, idx) => {
    const optionSets = [
      [
        { text: "바로 예산을 나눈다", value: 4 },
        { text: "필요한 지출을 먼저 처리한다", value: 3 },
        { text: "기분 좋은 소비를 살짝 한다", value: 2 },
        { text: "일단 통장에 넣어둔다", value: 1 }
      ],
      [
        { text: "세부 내역까지 꼼꼼히 본다", value: 4 },
        { text: "대략적인 흐름만 체크한다", value: 3 },
        { text: "필요할 때만 본다", value: 2 },
        { text: "거의 확인하지 않는다", value: 1 }
      ],
      [
        { text: "장기적 목표를 위해 저축한다", value: 4 },
        { text: "필요했던 물건을 산다", value: 3 },
        { text: "주변과 소소하게 나눈다", value: 2 },
        { text: "즉흥적으로 즐긴다", value: 1 }
      ],
      [
        { text: "정기적으로 공부하며 시도한다", value: 4 },
        { text: "관심은 있지만 조심스럽다", value: 3 },
        { text: "주변의 추천을 따른다", value: 2 },
        { text: "아직은 잘 모르겠다", value: 1 }
      ],
      [
        { text: "가성비와 실용성", value: 4 },
        { text: "나에게 주는 보상", value: 3 },
        { text: "순간의 행복", value: 2 },
        { text: "필요보다 감성", value: 1 }
      ],
      [
        { text: "자산 포트폴리오 정리", value: 4 },
        { text: "지출 패턴 개선", value: 3 },
        { text: "수입 다각화", value: 2 },
        { text: "돈과 친해지기", value: 1 }
      ],
      [
        { text: "자료를 찾아 실질적인 조언을 한다", value: 4 },
        { text: "경험을 공유한다", value: 3 },
        { text: "함께 고민해준다", value: 2 },
        { text: "응원과 공감 위주로 말한다", value: 1 }
      ],
      [
        { text: "코스트 관리 계획을 세운다", value: 4 },
        { text: "작게라도 투자한다", value: 3 },
        { text: "소원 리스트를 실행한다", value: 2 },
        { text: "행운을 즐기는 하루를 보낸다", value: 1 }
      ]
    ];
    return {
      question,
      options: optionSets[idx].map((opt, idx2) => ({
        ...opt,
        label: ["A", "B", "C", "D"][idx2]
      }))
    };
  });

  const wealthResults = [
    { minScore: 30, title: "황금 설계자", message: "재정 전략이 완벽합니다. 장기투자와 구조 재편에 행운이 따릅니다." },
    { minScore: 26, title: "풍요 플래너", message: "계획성과 유연함이 공존해요. 꾸준한 습관이 큰 결실로 이어집니다." },
    { minScore: 22, title: "균형 재테커", message: "필요와 보상의 균형이 좋습니다. 소소한 투자 기회가 눈에 띕니다." },
    { minScore: 18, title: "따뜻한 분배자", message: "돈을 통해 행복을 나누는 타입! 기분 좋은 순환이 당신을 돕습니다." },
    { minScore: 0, title: "꿈꾸는 탐험가", message: "이제 막 재정과 친해지는 시기예요. 작은 기록 습관부터 시작해보세요." }
  ];

  const careerQuestions = [
    {
      question: "새로운 업무 제안을 받았을 때 드는 생각은?",
      options: [
        { text: "비전을 펼칠 기회다!", trait: "visionary" },
        { text: "어떤 전략이 필요할까?", trait: "strategist" },
        { text: "내가 직접 만들어보고 싶다", trait: "artisan" },
        { text: "팀과 조화를 이룰 수 있을까?", trait: "caretaker" },
        { text: "어디까지 확장할 수 있을까?", trait: "explorer" }
      ]
    },
    {
      question: "업무 중 가장 몰입되는 순간은?",
      options: [
        { text: "큰 그림과 방향을 잡을 때", trait: "visionary" },
        { text: "데이터로 해결책을 찾을 때", trait: "strategist" },
        { text: "손으로 결과물을 만들 때", trait: "artisan" },
        { text: "팀이 협력하도록 돕는 순간", trait: "caretaker" },
        { text: "새로운 시도를 실험할 때", trait: "explorer" }
      ]
    },
    {
      question: "나의 업무 스타일을 한 단어로 표현하면?",
      options: [
        { text: "미래형", trait: "visionary" },
        { text: "분석형", trait: "strategist" },
        { text: "창작형", trait: "artisan" },
        { text: "조율형", trait: "caretaker" },
        { text: "탐험형", trait: "explorer" }
      ]
    },
    {
      question: "팀에서 갈등이 생기면?",
      options: [
        { text: "공동 목표를 상기시킨다", trait: "visionary" },
        { text: "문제의 원인을 분석한다", trait: "strategist" },
        { text: "실행안을 빠르게 제안한다", trait: "artisan" },
        { text: "모두의 감정을 듣는다", trait: "caretaker" },
        { text: "전혀 다른 접근을 제안한다", trait: "explorer" }
      ]
    },
    {
      question: "성과를 인정받을 때 가장 듣고 싶은 말은?",
      options: [
        { text: "당신 덕분에 방향이 보였어요", trait: "visionary" },
        { text: "문제를 정확히 짚어냈어요", trait: "strategist" },
        { text: "결과물이 너무 멋져요", trait: "artisan" },
        { text: "팀 분위기가 좋아졌어요", trait: "caretaker" },
        { text: "새로운 길을 열었어요", trait: "explorer" }
      ]
    },
    {
      question: "업무 도구를 고를 때 기준은?",
      options: [
        { text: "확장성과 영향력", trait: "visionary" },
        { text: "정확도와 효율성", trait: "strategist" },
        { text: "사용감과 감성", trait: "artisan" },
        { text: "협업 편의성", trait: "caretaker" },
        { text: "기능 다양성", trait: "explorer" }
      ]
    },
    {
      question: "번아웃이 왔을 때 회복법은?",
      options: [
        { text: "미래 계획을 다시 세운다", trait: "visionary" },
        { text: "작은 목표부터 정리한다", trait: "strategist" },
        { text: "손으로 만들기/그리기를 한다", trait: "artisan" },
        { text: "친한 사람과 시간을 보낸다", trait: "caretaker" },
        { text: "여행이나 새로운 곳을 간다", trait: "explorer" }
      ]
    },
    {
      question: "앞으로 가장 이루고 싶은 것은?",
      options: [
        { text: "큰 프로젝트 리딩", trait: "visionary" },
        { text: "전문성 최고의 전문가", trait: "strategist" },
        { text: "브랜드/작품 런칭", trait: "artisan" },
        { text: "사람을 돕는 플랫폼 구축", trait: "caretaker" },
        { text: "세계 곳곳을 탐색하며 일하기", trait: "explorer" }
      ]
    },
    {
      question: "이직을 고려할 때 첫 번째 기준은?",
      options: [
        { text: "비전과 임팩트", trait: "visionary" },
        { text: "성장 곡선과 학습", trait: "strategist" },
        { text: "창작 자유도", trait: "artisan" },
        { text: "사람/문화 적합도", trait: "caretaker" },
        { text: "다양한 경험 기회", trait: "explorer" }
      ]
    }
  ];

  const careerResults = {
    visionary: {
      title: "비전 점성가",
      description: "큰 그림을 그리는 리더형. 올해는 장기 프로젝트가 행운 포인트입니다."
    },
    strategist: {
      title: "전략 연금술사",
      description: "데이터와 논리가 당신의 무기. 복잡한 퍼즐이 해소되는 순간이 찾아옵니다."
    },
    artisan: {
      title: "크리에이티브 마스터",
      description: "손끝에서 기적을 만드는 메이커. 감각적인 포트폴리오가 완성돼요."
    },
    caretaker: {
      title: "조화 큐레이터",
      description: "사람과 사람을 연결하는 특급 조율자. 팀 헤더 역할이 빛납니다."
    },
    explorer: {
      title: "미래 개척자",
      description: "새로운 길을 찾아 나서는 모험가. 글로벌 기회나 새로운 직군을 주목하세요."
    }
  };

  const luckyColorQuestions = [
    "아침 햇살이 들 때 가장 듣고 싶은 음악 느낌은?",
    "기분 전환이 필요할 때 떠오르는 풍경은?",
    "휴대폰 배경화면을 고를 때 기준은?",
    "선물 포장지를 고를 때 손이 가는 색감은?",
    "즐겨 입는 옷 컬러는?",
    "작업 공간을 꾸밀 때 가장 중요한 요소는?",
    "컬러 하면 떠오르는 나만의 단어는?",
    "다음 중 오늘 당기 는 소품은?"
  ].map((question, idx) => {
    const optionSets = [
      [
        { text: "새벽을 닮은 골드빛 잔향", trait: "dawnGold" },
        { text: "깊은 보랏빛 잔향", trait: "indigo" },
        { text: "풀잎 위 물방울 민트", trait: "mint" },
        { text: "따스한 살구빛", trait: "peach" },
        { text: "맑은 바다빛", trait: "aqua" }
      ],
      [
        { text: "빛이 반짝이는 도시 야경", trait: "indigo" },
        { text: "초록빛 물안개 숲", trait: "mint" },
        { text: "태양이 지는 모래 해변", trait: "peach" },
        { text: "잔잔한 호수", trait: "aqua" },
        { text: "반짝이는 별자리가 있는 사막", trait: "dawnGold" }
      ],
      [
        { text: "감성 일러스트", trait: "peach" },
        { text: "미니멀한 패턴", trait: "mint" },
        { text: "몽환적 사진", trait: "indigo" },
        { text: "반짝이는 텍스처", trait: "dawnGold" },
        { text: "시원한 파도 그래픽", trait: "aqua" }
      ],
      [
        { text: "메탈릭한 광택", trait: "dawnGold" },
        { text: "무드 있는 딥컬러", trait: "indigo" },
        { text: "생기 넘치는 그린", trait: "mint" },
        { text: "포근한 코랄", trait: "peach" },
        { text: "청량한 블루", trait: "aqua" }
      ],
      [
        { text: "따뜻한 톤", trait: "peach" },
        { text: "차분한 네이비", trait: "indigo" },
        { text: "비비드한 포인트 컬러", trait: "mint" },
        { text: "화이트 & 골드", trait: "dawnGold" },
        { text: "블루 & 실버", trait: "aqua" }
      ],
      [
        { text: "따사로운 조명", trait: "peach" },
        { text: "깔끔한 식물", trait: "mint" },
        { text: "감성 조각상", trait: "indigo" },
        { text: "투명한 오브제", trait: "aqua" },
        { text: "빛나는 장식품", trait: "dawnGold" }
      ],
      [
        { text: "기회", trait: "dawnGold" },
        { text: "직감", trait: "indigo" },
        { text: "회복", trait: "mint" },
        { text: "따뜻함", trait: "peach" },
        { text: "자유", trait: "aqua" }
      ],
      [
        { text: "골드 포인트 주얼리", trait: "dawnGold" },
        { text: "보랏빛 향초", trait: "indigo" },
        { text: "그린 식물 프레임", trait: "mint" },
        { text: "살구빛 머그", trait: "peach" },
        { text: "아쿠아 유리잔", trait: "aqua" }
      ]
    ];
    return {
      question,
      options: optionSets[idx].map((opt, idx2) => ({
        ...opt,
        label: ["A", "B", "C", "D", "E"][idx2]
      }))
    };
  });

  const luckyColorResults = {
    dawnGold: {
      title: "여명 골드",
      description: "새로운 기회를 비추는 황금빛. 과감한 선택이 행운을 부릅니다.",
      color: "#F1C27D"
    },
    indigo: {
      title: "딥 인디고",
      description: "직감과 통찰의 색. 밤하늘처럼 차분한 집중력이 강해지는 날이에요.",
      color: "#353570"
    },
    mint: {
      title: "프레시 민트",
      description: "회복과 리프레시를 돕는 그린. 가벼운 산책이나 새 공기를 들이켜보세요.",
      color: "#7AE0B3"
    },
    peach: {
      title: "선셋 피치",
      description: "따뜻한 위로를 건네는 컬러. 사람들과의 교감이 행운을 불러옵니다.",
      color: "#FFB499"
    },
    aqua: {
      title: "오로라 아쿠아",
      description: "자유로운 확장을 돕는 청량한 빛. 여행이나 시야 확장 활동이 좋습니다.",
      color: "#7BC9FF"
    }
  };

  const resultTemplateScore = (result) => `
    <h3>${result.title}</h3>
    <p>${result.message}</p>
  `;

  const resultTemplateTrait = (result) => `
    <h3>${result.title}</h3>
    <p>${result.description}</p>
  `;

  const resultTemplateColor = (result) => `
    <h3>${result.title}</h3>
    <p>${result.description}</p>
    <div style="margin-top:16px;border-radius:16px;height:70px;background:${result.color};"></div>
  `;

  quizzes.love = new Quiz({
    title: "love",
    mode: "score",
    questions: loveQuestions,
    results: loveResults,
    questionBoxId: "loveQuestionBox",
    resultBoxId: "loveResult",
    resultTemplate: resultTemplateScore
  });

  quizzes.personality = new Quiz({
    title: "personality",
    mode: "trait",
    questions: personalityQuestions,
    results: personalityResults,
    questionBoxId: "personalityQuestionBox",
    resultBoxId: "personalityResult",
    resultTemplate: resultTemplateTrait
  });

  quizzes.wealth = new Quiz({
    title: "wealth",
    mode: "score",
    questions: wealthQuestions,
    results: wealthResults,
    questionBoxId: "wealthQuestionBox",
    resultBoxId: "wealthResult",
    resultTemplate: resultTemplateScore
  });

  quizzes.career = new Quiz({
    title: "career",
    mode: "trait",
    questions: careerQuestions,
    results: careerResults,
    questionBoxId: "careerQuestionBox",
    resultBoxId: "careerResult",
    resultTemplate: resultTemplateTrait,
    traitDefaults: ["visionary", "strategist", "artisan", "caretaker", "explorer"]
  });

  quizzes.luckyColor = new Quiz({
    title: "luckyColor",
    mode: "trait",
    questions: luckyColorQuestions,
    results: luckyColorResults,
    questionBoxId: "luckyColorQuestionBox",
    resultBoxId: "luckyColorResult",
    resultTemplate: resultTemplateColor,
    traitDefaults: ["dawnGold", "indigo", "mint", "peach", "aqua"]
  });

  Object.values(quizzes).forEach((quiz) => quiz.render());

  // ===== 공유 기능 =====
  window.shareKakao = function shareKakao() {
    alert("카카오톡 공유 버튼입니다. 실제 API 연동 없이 위치만 구현했습니다.");
  };

  window.copyLink = async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("현재 페이지 링크를 복사했어요!");
    } catch (error) {
      alert("복사를 지원하지 않는 환경입니다. 주소창을 직접 복사해주세요.");
    }
  };
});


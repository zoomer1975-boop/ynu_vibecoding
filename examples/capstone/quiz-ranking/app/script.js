// 퀴즈 랭킹 완성본: 상식 퀴즈 10문제 + Google 로그인 + 점수 저장(quiz_scores) + 상위 10명 랭킹(quiz_leaderboard)
// 로그인하지 않아도 퀴즈는 풀 수 있다. 다만 점수는 저장하지 않고 "로그인하면 기록이 저장됩니다"를 보여 준다.
// 점수는 마지막 문제를 넘기는 순간(ended로 바뀔 때) 딱 한 번만 저장한다.
// 남의 점수를 고치거나 지울 수 없는 건 화면 코드가 아니라 DB의 자물쇠(RLS) 덕분이다(supabase/capstone.sql).
// 한계: 점수는 브라우저가 계산해서 보내므로, 본인이 요청을 직접 만들어 점수를 부풀리는 것은 RLS로 막지 못한다.
//       DB의 check 제약(0~10점)이 범위만 지킨다. 발표 때 한계로 설명한다.

// ===== 문제: 테이블 대신 코드 안에 적어 둔다(answer = 정답 보기 번호, 0부터) =====
const QUIZ_ID = "vibe-basics"; // quiz_scores.quiz_id. 나중에 퀴즈를 더 만들면 이 값으로 구분한다
const QUESTIONS = [
  { question: "웹 페이지의 뼈대(제목, 글, 버튼 같은 내용)를 만드는 언어는?", choices: ["CSS", "HTML", "SQL", "Python"], answer: 1, explain: "HTML은 내용과 구조, CSS는 겉모습, JavaScript는 동작을 맡아요." },
  { question: "글자 색, 배경, 배치처럼 웹 페이지의 겉모습을 꾸미는 언어는?", choices: ["HTML", "JavaScript", "CSS", "SQL"], answer: 2, explain: "CSS로 색·크기·배치를 정해요." },
  { question: "버튼을 눌렀을 때 점수가 올라가는 것 같은 '동작'을 만드는 언어는?", choices: ["JavaScript", "CSS", "HTML", "Markdown"], answer: 0, explain: "JavaScript가 클릭 같은 사건에 반응해 화면을 바꿔요." },
  { question: "바이브코딩에서 사람이 가장 많이 하는 일은?", choices: ["코드를 한 줄씩 외워서 친다", "컴퓨터 부품을 조립한다", "서버실 온도를 관리한다", "원하는 결과를 말로 설명하고, 나온 결과를 확인한다"], answer: 3, explain: "AI에게 의도를 설명하고, 결과가 맞는지 직접 확인하는 게 핵심이에요." },
  { question: "Supabase 키 중에서 브라우저 코드(config.js)에 넣어도 되는 것은?", choices: ["Publishable key(공개 키)", "service_role(비밀) 키", "둘 다 괜찮다", "둘 다 안 된다"], answer: 0, explain: "공개 키는 공개돼도 되고, 데이터는 RLS(자물쇠)가 지켜요. 비밀 키는 절대 넣지 않아요." },
  { question: "테이블의 자물쇠(RLS)를 켜고 정책을 하나도 만들지 않으면?", choices: ["누구나 읽고 쓸 수 있다", "로그인한 사람만 쓸 수 있다", "아무도 읽거나 쓸 수 없다", "만든 사람만 지울 수 있다"], answer: 2, explain: "자물쇠를 잠그면 기본은 '아무도 못 함'이고, 정책으로 필요한 문만 열어요." },
  { question: "브라우저 개발자 도구에서 빨간 오류 메시지를 확인하는 탭은?", choices: ["Elements", "Console", "Application", "Sources"], answer: 1, explain: "Console 탭에 오류가 빨간 글씨로 나와요. F12로 열어요." },
  { question: "GitHub Pages가 해 주는 일은?", choices: ["코드를 대신 작성해 준다", "데이터를 저장해 준다", "Google 로그인을 만들어 준다", "내 웹 페이지를 인터넷 주소로 공개해 준다"], answer: 3, explain: "저장소의 파일을 https://아이디.github.io/저장소/ 주소로 공개해요." },
  { question: "git에서 commit(커밋)은 무엇일까요?", choices: ["지금까지 바꾼 내용을 기록으로 남긴다", "파일을 모두 지운다", "웹 페이지를 공개한다", "오류를 자동으로 고친다"], answer: 0, explain: "커밋은 '저장 지점'이에요. 문제가 생기면 이전 커밋으로 돌아갈 수 있어요." },
  { question: "개발자 도구에서 화면 폭을 390px로 줄여 보는 이유는?", choices: ["인쇄가 잘 되는지 보려고", "인터넷 속도를 재려고", "휴대폰 화면에서 잘 보이는지 확인하려고", "비밀 키를 숨기려고"], answer: 2, explain: "390px는 흔한 휴대폰 화면 폭이에요. 가로 스크롤이 없어야 해요." },
];
const MAX_NAME = 40; // quiz_scores.player_name 길이 제한과 같다

// ===== 순수 함수: 화면과 상관없이 값만 다룬다(그래서 테스트하기 쉽다) =====

// config.js 값이 아직 자리표시("여기에_…")이거나 주소 모양이 아니면 true
function isPlaceholderConfig(url, key) {
  if (typeof url !== "string" || typeof key !== "string") return true;
  if (url.includes("여기에") || key.includes("여기에")) return true;
  if (key.trim() === "") return true;
  return !/^https?:\/\/\S+$/.test(url.trim()); // http:// 또는 https:// 로 시작해야 진짜 주소
}

// 로그인 뒤 돌아올 주소 = 지금 보고 있는 페이지 주소(? 뒤와 # 뒤는 뺀다)
function redirectUrl(location) {
  return location.origin + location.pathname;
}

// 랭킹에 올릴 이름: Google 프로필 이름 → 이메일 @ 앞부분 → "플레이어". DB 규칙에 맞춰 1~40자
function playerName(user) {
  const meta = (user && user.user_metadata) || {};
  const email = user && typeof user.email === "string" ? user.email.split("@")[0] : "";
  const name = String(meta.full_name || "").trim() || email.trim(); // 공백뿐인 프로필 이름은 없는 것으로 본다
  return (name || "플레이어").slice(0, MAX_NAME);
}

// 새 퀴즈 상태(시작 전). picked = 이번 문제에서 고른 보기 번호(아직 안 골랐으면 null)
function createQuiz() {
  return { status: "ready", index: 0, score: 0, picked: null };
}

// 퀴즈 시작(다시 풀기 포함): 첫 문제, 0점
function startQuiz() {
  return { status: "playing", index: 0, score: 0, picked: null };
}

// 보기를 골랐을 때. 문제마다 한 번만 고를 수 있고, 맞으면 1점
function pickAnswer(quiz, choice, questions = QUESTIONS) {
  if (quiz.status !== "playing" || quiz.picked !== null) return quiz;
  const correct = questions[quiz.index].answer === choice;
  return { ...quiz, picked: choice, score: quiz.score + (correct ? 1 : 0) };
}

// [다음 문제]·[결과 보기]를 눌렀을 때. 보기를 골라야 넘어가고, 마지막 문제 다음은 ended
function nextQuestion(quiz, questions = QUESTIONS) {
  if (quiz.status !== "playing" || quiz.picked === null) return quiz;
  if (quiz.index + 1 >= questions.length) return { ...quiz, status: "ended", picked: null };
  return { ...quiz, index: quiz.index + 1, picked: null };
}

// 방금 퀴즈가 끝났나? 이전 상태는 ended가 아니고 지금 상태가 ended일 때만 true → 저장은 딱 한 번
function justEnded(prev, next) {
  return prev.status !== "ended" && next.status === "ended";
}

// quiz_scores 테이블에 넣을 한 줄. user_id는 보내지 않는다(DB 기본값 auth.uid()가 채운다)
function scoreRow(user, score) {
  return { quiz_id: QUIZ_ID, player_name: playerName(user), score };
}

// 보기 버튼의 class: 고르기 전에는 기본, 고른 뒤에는 정답(초록)·내가 고른 오답(빨강)을 표시
function choiceClass(quiz, choice, questions = QUESTIONS) {
  if (quiz.picked === null) return "choice";
  if (choice === questions[quiz.index].answer) return "choice correct";
  if (choice === quiz.picked) return "choice wrong";
  return "choice";
}

// 안내·오류 문구: 무엇이 됐는지(안 됐는지)와 다음에 할 일을 함께 알려 준다
const SAVE_TEXT = {
  login: "로그인하면 기록이 저장됩니다",
  saving: "기록을 저장하는 중…",
  saved: "기록을 저장했어요! 아래 랭킹을 확인해 보세요.",
  fail: "기록 저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 풀어 주세요.",
};
const RANKING_TEXT = {
  config: "config.js를 채우면 랭킹이 보여요.",
  empty: "아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요!",
  fail: "랭킹을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.",
};
const ERROR_TEXT = {
  login: "로그인을 시작하지 못했어요. README의 '막혔을 때'를 확인해 주세요.",
  file: "file:// 로 연 페이지에서는 로그인할 수 없어요. Live Server(http://127.0.0.1:5500)로 열어 주세요.",
};

// ===== 화면 연결: HTML을 다 읽은 뒤에 실행한다 =====
document.addEventListener("DOMContentLoaded", () => {
  const banner = document.getElementById("config-banner");
  const userName = document.getElementById("user-name");
  const loginButton = document.getElementById("login-button");
  const logoutButton = document.getElementById("logout-button");
  const startSection = document.getElementById("start-section");
  const startButton = document.getElementById("start-button");
  const quizSection = document.getElementById("quiz-section");
  const progress = document.getElementById("progress");
  const scoreText = document.getElementById("score");
  const questionText = document.getElementById("question");
  const choicesBox = document.getElementById("choices");
  const feedback = document.getElementById("feedback");
  const nextButton = document.getElementById("next-button");
  const resultSection = document.getElementById("result-section");
  const finalScore = document.getElementById("final-score");
  const saveMessage = document.getElementById("save-message");
  const restartButton = document.getElementById("restart-button");
  const rankingSection = document.getElementById("ranking-section");
  const rankingList = document.getElementById("ranking-list");
  const rankingMessage = document.getElementById("ranking-message");
  const errorMessage = document.getElementById("error-message");

  let quiz = createQuiz();
  let client = null; // Supabase 연결(config.js가 자리표시면 null)
  let currentUser = null; // 로그인한 사람(로그아웃이면 null)

  document.getElementById("question-total").textContent = QUESTIONS.length;
  document.getElementById("result-total").textContent = QUESTIONS.length;

  // 지금 상태에 맞는 화면 하나만 보여 준다: ready → 시작, playing → 문제, ended → 결과
  function render() {
    startSection.hidden = quiz.status !== "ready";
    quizSection.hidden = quiz.status !== "playing";
    resultSection.hidden = quiz.status !== "ended";
    rankingSection.hidden = quiz.status === "playing"; // 문제를 푸는 동안에는 랭킹을 숨긴다
    finalScore.textContent = quiz.score;
    if (quiz.status !== "playing") return;

    const current = QUESTIONS[quiz.index];
    progress.textContent = `${quiz.index + 1} / ${QUESTIONS.length}`;
    scoreText.textContent = quiz.score;
    questionText.textContent = current.question; // textContent: 글자를 HTML로 해석하지 않는다
    choicesBox.replaceChildren();
    current.choices.forEach((label, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = choiceClass(quiz, i);
      button.textContent = label;
      button.disabled = quiz.picked !== null; // 한 문제에 한 번만 고른다
      button.addEventListener("click", () => {
        quiz = pickAnswer(quiz, i);
        render();
      });
      choicesBox.append(button);
    });
    const answered = quiz.picked !== null;
    feedback.hidden = !answered;
    nextButton.hidden = !answered;
    if (answered) {
      const correct = quiz.picked === current.answer;
      feedback.className = correct ? "feedback good" : "feedback bad";
      feedback.textContent = `${correct ? "정답!" : `아쉬워요. 정답은 "${current.choices[current.answer]}"`} ${current.explain}`;
      nextButton.textContent = quiz.index + 1 >= QUESTIONS.length ? "결과 보기" : "다음 문제";
      nextButton.focus();
    }
  }

  function showSaveMessage(text, isError = false) {
    saveMessage.textContent = text;
    saveMessage.classList.toggle("error", isError);
    saveMessage.hidden = false;
  }

  function showError(text) {
    errorMessage.textContent = text;
    errorMessage.hidden = false;
  }

  // 랭킹 목록을 다시 그린다. 이름은 textContent로 넣어 HTML로 해석하지 않는다
  function renderRanking(rows) {
    rankingList.replaceChildren();
    rows.forEach((row, index) => {
      const item = document.createElement("li");
      const rank = document.createElement("span");
      rank.className = "rank";
      rank.textContent = index + 1;
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = row.player_name;
      const best = document.createElement("span");
      best.className = "best";
      best.textContent = `${row.best_score}점`;
      item.append(rank, name, best);
      rankingList.append(item);
    });
    rankingMessage.textContent = RANKING_TEXT.empty;
    rankingMessage.hidden = rows.length > 0;
  }

  // quiz_leaderboard 뷰에서 이 퀴즈의 상위 10명을 불러온다(누구나 조회 가능 → 로그인 없이도 보인다)
  async function loadRanking() {
    const { data, error } = await client
      .from("quiz_leaderboard")
      .select("player_name, best_score")
      .eq("quiz_id", QUIZ_ID)
      .order("best_score", { ascending: false })
      .limit(10);
    if (error) {
      rankingMessage.textContent = RANKING_TEXT.fail;
      rankingMessage.hidden = false;
      return;
    }
    renderRanking(data);
  }

  // 퀴즈가 끝났을 때 한 번 불린다. 로그인했으면 점수를 저장하고 랭킹을 새로 불러온다
  async function saveScore(score) {
    if (!client || !currentUser) {
      showSaveMessage(SAVE_TEXT.login); // 비로그인: 저장 요청을 보내지 않는다
      return;
    }
    showSaveMessage(SAVE_TEXT.saving);
    const { error } = await client.from("quiz_scores").insert(scoreRow(currentUser, score));
    if (error) {
      showSaveMessage(SAVE_TEXT.fail, true); // 실패해도 결과 화면(내 점수)은 그대로 둔다
      return;
    }
    showSaveMessage(SAVE_TEXT.saved);
    loadRanking();
  }

  function start() {
    saveMessage.hidden = true;
    quiz = startQuiz();
    render();
  }

  startButton.addEventListener("click", start);
  restartButton.addEventListener("click", start);
  nextButton.addEventListener("click", () => {
    const before = quiz;
    quiz = nextQuestion(quiz);
    render();
    if (justEnded(before, quiz)) saveScore(quiz.score); // ended로 바뀌는 순간에만 → 한 번 풀면 한 번 저장
  });

  render();

  // config.js가 자리표시 값이면 안내 띠만 보이고 Supabase에는 요청하지 않는다(퀴즈는 그대로 된다)
  if (isPlaceholderConfig(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)) {
    banner.hidden = false;
    loginButton.hidden = false;
    loginButton.disabled = true;
    rankingMessage.textContent = RANKING_TEXT.config;
    return;
  }

  // Supabase 연결 준비(공개 키만 쓴다)
  client = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  // 로그인 상태에 맞춰 위쪽 로그인 영역을 바꾼다
  function applySession(session) {
    currentUser = session ? session.user : null;
    loginButton.hidden = Boolean(currentUser);
    logoutButton.hidden = !currentUser;
    userName.hidden = !currentUser;
    userName.textContent = currentUser ? `${playerName(currentUser)}님` : "";
  }

  // 로그인 상태가 바뀔 때마다(처음 열 때 포함) 불린다. 콜백 안에서 바로 DB를 부르지 않도록 한 박자 미룬다(Supabase 공식 안내)
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => applySession(session), 0);
  });

  loginButton.addEventListener("click", async () => {
    if (window.location.protocol === "file:") {
      showError(ERROR_TEXT.file);
      return;
    }
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
    if (error) showError(ERROR_TEXT.login);
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut(); // 로그아웃하면 onAuthStateChange가 다시 불린다
  });

  loadRanking();
});

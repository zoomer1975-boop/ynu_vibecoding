// 3일차 두더지 랭킹 단계 1: 2일차 두더지 잡기(final)에 Supabase 연결과 Google 로그인·로그아웃을 붙인다.
// config.js가 자리표시 값이면 안내 띠를 띄우고 Supabase에는 아무 요청도 하지 않는다(게임은 그대로 된다).
// 점수는 아직 저장하지 않는다(저장은 단계 2부터).

const HOLE_COUNT = 9; // 구멍 개수 (3 x 3)
const GAME_SECONDS = 30; // 기본 게임 시간(초)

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

// 화면에 보여 줄 이름(단계 2부터 랭킹 이름으로도 쓴다): Google 프로필 이름 → 이메일 @ 앞부분 → "플레이어". DB 규칙에 맞춰 1~40자
function playerName(user) {
  const meta = (user && user.user_metadata) || {};
  const email = user && typeof user.email === "string" ? user.email.split("@")[0] : "";
  const name = String(meta.full_name || "").trim() || email.trim(); // 공백뿐인 프로필 이름은 없는 것으로 본다
  return (name || "플레이어").slice(0, 40);
}

// 다음 두더지 구멍 번호(0 ~ count-1). 직전 구멍(prev)은 빼고 고른다
function nextMolePosition(prev, count, random = Math.random) {
  if (prev === null || prev === undefined) return Math.floor(random() * count); // 처음엔 아무 데나
  const pick = Math.floor(random() * (count - 1)); // 직전 칸을 뺀 (count-1)칸 중 하나
  return pick >= prev ? pick + 1 : pick; // 직전 칸 번호부터는 한 칸씩 밀어서 건너뛴다
}

// 주소의 ?seconds=3 값을 읽는다. 없거나 이상하면 기본 30초 (테스트용)
function readSeconds(search) {
  const value = Number(new URLSearchParams(search).get("seconds"));
  return Number.isInteger(value) && value > 0 ? value : GAME_SECONDS;
}

// 새 게임 상태 (시작 전)
function createGame(seconds = GAME_SECONDS) {
  return { status: "ready", score: 0, timeLeft: seconds, molePosition: null, isHit: false };
}

// 게임 시작(다시 시작 포함): 점수와 시간을 처음 값으로 되돌린다
function startGame(seconds = GAME_SECONDS) {
  return { status: "playing", score: 0, timeLeft: seconds, molePosition: null, isHit: false };
}

// 두더지를 position 구멍으로 옮긴다. 게임 중일 때만
function moveMole(game, position) {
  if (game.status !== "playing") return game;
  return { ...game, molePosition: position, isHit: false };
}

// position 구멍을 클릭했을 때. 게임 중이고, 두더지가 있고, 아직 안 맞았을 때만 점수 +1
function hitMole(game, position) {
  if (game.status !== "playing") return game; // 끝난 뒤(ended)에는 클릭 무시
  if (position !== game.molePosition || game.isHit) return game;
  return { ...game, score: game.score + 1, isHit: true };
}

// 1초가 지났을 때. 시간이 0이 되면 ended로 바꾸고 두더지를 치운다
function tick(game) {
  if (game.status !== "playing") return game;
  const timeLeft = game.timeLeft - 1;
  if (timeLeft <= 0) return { ...game, status: "ended", timeLeft: 0, molePosition: null, isHit: false };
  return { ...game, timeLeft };
}

// ===== 화면 연결: HTML을 다 읽은 뒤에 실행한다 =====
document.addEventListener("DOMContentLoaded", () => {
  const banner = document.getElementById("config-banner");
  const userName = document.getElementById("user-name");
  const loginButton = document.getElementById("login-button");
  const logoutButton = document.getElementById("logout-button");
  const board = document.getElementById("board");
  const scoreText = document.getElementById("score");
  const timeText = document.getElementById("time");
  const startButton = document.getElementById("start-button");
  const result = document.getElementById("result");
  const finalScore = document.getElementById("final-score");
  const seconds = readSeconds(window.location.search);
  let game = createGame(seconds);
  let timerId = null;
  let shownScore = 0; // 화면에 마지막으로 그린 점수 (바뀌면 애니메이션)

  // 구멍 버튼 9개 만들기
  const holes = [];
  for (let i = 0; i < HOLE_COUNT; i++) {
    const hole = document.createElement("button");
    hole.type = "button";
    hole.className = "hole";
    hole.setAttribute("aria-label", `구멍 ${i + 1}`);
    hole.innerHTML = '<img class="mole" src="images/mole.png" alt="두더지"><img class="mole-hit" src="images/mole-hit.png" alt="맞은 두더지">';
    hole.addEventListener("click", () => {
      game = hitMole(game, i);
      render();
    });
    board.appendChild(hole);
    holes.push(hole);
  }

  // 게임 화면을 지금 상태에 맞춰 다시 그린다
  function render() {
    if (game.score > shownScore) {
      scoreText.classList.remove("bump");
      void scoreText.offsetWidth;
      scoreText.classList.add("bump");
    }
    shownScore = game.score;
    scoreText.textContent = game.score;
    timeText.textContent = game.timeLeft;
    holes.forEach((hole, i) => {
      const here = i === game.molePosition;
      hole.classList.toggle("up", here && !game.isHit);
      hole.classList.toggle("hit", here && game.isHit);
    });
    startButton.disabled = game.status === "playing"; // 게임 중에는 시작 버튼을 잠근다
    startButton.textContent = game.status === "ended" ? "다시 시작" : "게임 시작";
    result.hidden = game.status !== "ended";
    finalScore.textContent = game.score;
  }

  startButton.addEventListener("click", () => {
    clearInterval(timerId); // 혹시 남은 타이머가 있으면 정리
    game = moveMole(startGame(seconds), nextMolePosition(null, HOLE_COUNT));
    render();
    // 1초마다 시간을 줄이고 두더지를 옮긴다
    timerId = setInterval(() => {
      game = moveMole(tick(game), nextMolePosition(game.molePosition, HOLE_COUNT));
      if (game.status === "ended") clearInterval(timerId);
      render();
    }, 1000);
  });

  render();

  // config.js가 자리표시 값이면 안내 띠만 보이고 Supabase에는 요청하지 않는다(게임은 그대로 된다)
  if (isPlaceholderConfig(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)) {
    banner.hidden = false;
    loginButton.hidden = false;
    loginButton.disabled = true;
    return;
  }

  // Supabase 연결 준비(공개 키만 쓴다)
  const client = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  // 로그인 상태에 맞춰 위쪽 로그인 영역을 바꾼다
  function applySession(session) {
    const user = session ? session.user : null;
    loginButton.hidden = Boolean(user);
    logoutButton.hidden = !user;
    userName.hidden = !user;
    userName.textContent = user ? `${playerName(user)}님` : "";
  }

  // 로그인 상태가 바뀔 때마다(처음 열 때 포함) 불린다. 콜백 안에서 바로 DB를 부르지 않도록 한 박자 미룬다
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => applySession(session), 0);
  });

  loginButton.addEventListener("click", () => {
    // Google 동의 화면으로 이동했다가 redirectTo(지금 주소)로 돌아온다
    client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut(); // 로그아웃하면 onAuthStateChange가 다시 불린다
  });
});

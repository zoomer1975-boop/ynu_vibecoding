// 두더지 랭킹 완성본: 두더지 잡기 + Google 로그인 + 점수 저장(scores) + 상위 10명 랭킹(leaderboard)
// 로그인하지 않아도 게임은 된다. 다만 기록은 저장하지 않고 "로그인하면 기록이 저장됩니다"를 보여 준다.
// 점수는 게임이 끝나는 순간(ended로 바뀔 때) 딱 한 번만 저장한다.
// 남의 기록을 고치거나 지울 수 없는 건 화면 코드가 아니라 DB의 자물쇠(RLS) 덕분이다(supabase/schema.sql).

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

// 랭킹에 올릴 이름: Google 프로필 이름 → 이메일 @ 앞부분 → "플레이어". DB 규칙에 맞춰 1~40자
function playerName(user) {
  const meta = (user && user.user_metadata) || {};
  const email = user && typeof user.email === "string" ? user.email.split("@")[0] : "";
  const name = String(meta.full_name || "").trim() || email.trim(); // 공백뿐인 프로필 이름은 없는 것으로 본다
  return (name || "플레이어").slice(0, 40);
}

// 방금 게임이 끝났나? 이전 상태는 ended가 아니고 지금 상태가 ended일 때만 true → 저장은 딱 한 번
function justEnded(prev, next) {
  return prev.status !== "ended" && next.status === "ended";
}

// scores 테이블에 넣을 한 줄. user_id는 보내지 않는다(DB 기본값 auth.uid()가 채운다)
function scoreRow(user, score) {
  return { score, player_name: playerName(user) };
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

// 안내·오류 문구: 무엇이 됐는지(안 됐는지)와 다음에 할 일을 함께 알려 준다
const SAVE_TEXT = {
  login: "로그인하면 기록이 저장됩니다",
  saving: "기록을 저장하는 중…",
  saved: "기록을 저장했어요! 아래 랭킹을 확인해 보세요.",
  fail: "기록 저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 해 보세요.",
};
const RANKING_TEXT = {
  config: "config.js를 채우면 랭킹이 보여요.",
  empty: "아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요!",
  fail: "랭킹을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.",
};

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
  const saveMessage = document.getElementById("save-message");
  const rankingList = document.getElementById("ranking-list");
  const rankingMessage = document.getElementById("ranking-message");
  const seconds = readSeconds(window.location.search);
  let game = createGame(seconds);
  let timerId = null;
  let shownScore = 0; // 화면에 마지막으로 그린 점수 (바뀌면 애니메이션)
  let client = null; // Supabase 연결(config.js가 자리표시면 null)
  let currentUser = null; // 로그인한 사람(로그아웃이면 null)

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

  function showSaveMessage(text, isError = false) {
    saveMessage.textContent = text;
    saveMessage.classList.toggle("error", isError);
    saveMessage.hidden = false;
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

  // leaderboard 뷰에서 상위 10명을 불러온다(누구나 조회 가능 → 로그인 없이도 보인다)
  async function loadRanking() {
    const { data, error } = await client.from("leaderboard").select("player_name, best_score").order("best_score", { ascending: false }).limit(10);
    if (error) {
      rankingMessage.textContent = RANKING_TEXT.fail;
      rankingMessage.hidden = false;
      return;
    }
    renderRanking(data);
  }

  // 게임이 끝났을 때 한 번 불린다. 로그인했으면 점수를 저장하고 랭킹을 새로 불러온다
  async function saveScore(score) {
    if (!client || !currentUser) {
      showSaveMessage(SAVE_TEXT.login); // 비로그인: 저장 요청을 보내지 않는다
      return;
    }
    showSaveMessage(SAVE_TEXT.saving);
    const { error } = await client.from("scores").insert(scoreRow(currentUser, score));
    if (error) {
      showSaveMessage(SAVE_TEXT.fail, true); // 실패해도 게임 화면(종료 화면)은 그대로 둔다
      return;
    }
    showSaveMessage(SAVE_TEXT.saved);
    loadRanking();
  }

  startButton.addEventListener("click", () => {
    clearInterval(timerId); // 혹시 남은 타이머가 있으면 정리
    saveMessage.hidden = true;
    game = moveMole(startGame(seconds), nextMolePosition(null, HOLE_COUNT));
    render();
    // 1초마다 시간을 줄이고 두더지를 옮긴다
    timerId = setInterval(() => {
      const before = game;
      game = moveMole(tick(game), nextMolePosition(game.molePosition, HOLE_COUNT));
      render();
      if (justEnded(before, game)) {
        clearInterval(timerId);
        saveScore(game.score); // ended로 바뀌는 순간에만 → 한 게임에 한 번
      }
    }, 1000);
  });

  render();

  // config.js가 자리표시 값이면 안내 띠만 보이고 Supabase에는 요청하지 않는다(게임은 그대로 된다)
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

  // 로그인 상태가 바뀔 때마다(처음 열 때 포함) 불린다. 콜백 안에서 바로 DB를 부르지 않도록 한 박자 미룬다
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => applySession(session), 0);
  });

  loginButton.addEventListener("click", async () => {
    if (window.location.protocol === "file:") {
      showSaveMessage("file:// 로 연 페이지에서는 로그인할 수 없어요. Live Server로 열어 주세요.", true);
      return;
    }
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
    if (error) showSaveMessage("로그인을 시작하지 못했어요. README의 '막혔을 때'를 확인해 주세요.", true);
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut(); // 로그아웃하면 onAuthStateChange가 다시 불린다
  });

  loadRanking();
});

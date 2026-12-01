// STEP 3: 같은 칸 연속 등장 금지, 맞힌 두더지 그림, 점수 애니메이션. 상태는 ready → playing → ended

const HOLE_COUNT = 9; // 구멍 개수 (3 x 3)
const GAME_SECONDS = 30; // 기본 게임 시간(초)

// 다음 두더지 구멍 번호(0 ~ count-1). 직전 구멍(prev)은 빼고 고른다 (random은 테스트에서 바꿔 끼울 수 있다)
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

// ---- 여기부터 화면 연결 ----
document.addEventListener("DOMContentLoaded", () => {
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

  // 화면을 지금 상태에 맞춰 다시 그린다
  function render() {
    // 점수가 올랐으면 숫자를 통 튀게 한다 (클래스를 뺐다가 다시 붙여 애니메이션을 다시 시작)
    if (game.score > shownScore) {
      scoreText.classList.remove("bump");
      void scoreText.offsetWidth;
      scoreText.classList.add("bump");
    }
    shownScore = game.score;
    scoreText.textContent = game.score;
    timeText.textContent = game.timeLeft;
    // 두더지 구멍: 안 맞았으면 up(두더지), 맞았으면 hit(맞은 두더지)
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
});

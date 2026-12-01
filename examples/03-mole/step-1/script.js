// STEP 1: 3x3 구멍 중 무작위 한 곳에 1초마다 두더지가 나오고, 클릭하면 점수 +1

const HOLE_COUNT = 9; // 구멍 개수 (3 x 3)

// 0 ~ count-1 중 무작위 구멍 번호 하나를 고른다 (random은 테스트에서 바꿔 끼울 수 있다)
function randomHole(count, random = Math.random) {
  return Math.floor(random() * count);
}

// ---- 여기부터 화면 연결 ----
document.addEventListener("DOMContentLoaded", () => {
  const board = document.getElementById("board");
  const scoreText = document.getElementById("score");
  let score = 0;
  let molePosition = null; // 지금 두더지가 있는 구멍 번호

  // 구멍 버튼 9개 만들기
  const holes = [];
  for (let i = 0; i < HOLE_COUNT; i++) {
    const hole = document.createElement("button");
    hole.type = "button";
    hole.className = "hole";
    hole.setAttribute("aria-label", `구멍 ${i + 1}`);
    hole.innerHTML = '<img class="mole" src="images/mole.png" alt="두더지">';
    // 두더지가 있는 구멍을 누르면 점수 +1, 두더지는 숨는다
    hole.addEventListener("click", () => {
      if (i !== molePosition) return;
      score += 1;
      molePosition = null;
      render();
    });
    board.appendChild(hole);
    holes.push(hole);
  }

  // 화면을 지금 값에 맞춰 다시 그린다
  function render() {
    scoreText.textContent = score;
    holes.forEach((hole, i) => hole.classList.toggle("up", i === molePosition));
  }

  // 처음 한 번 바로 보여 주고, 그다음부터 1초마다 다른 구멍으로 옮긴다
  molePosition = randomHole(HOLE_COUNT);
  render();
  setInterval(() => {
    molePosition = randomHole(HOLE_COUNT);
    render();
  }, 1000);
});

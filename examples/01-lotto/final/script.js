// 로또 추첨기 final: 1~45 중 겹치지 않는 6개를 색깔 공으로 보여 주고, 최근 5회 기록을 남긴다.

// 1~45 사이 정수 하나를 무작위로 고른다
function randomNumber() {
  // Math.random()은 0 이상 1 미만 → 45를 곱하고 소수점을 버리면 0~44 → 1을 더해 1~45
  return Math.floor(Math.random() * 45) + 1;
}

// 겹치지 않는 6개를 뽑아 오름차순 배열로 돌려준다
function drawLotto() {
  const picked = new Set(); // Set은 같은 값을 두 번 담지 않는다
  // 6개가 모일 때까지 계속 뽑는다 (겹친 숫자는 Set이 알아서 무시)
  while (picked.size < 6) {
    picked.add(randomNumber());
  }
  // 숫자 크기순 정렬. (a, b) => a - b 가 없으면 10이 9보다 앞에 온다
  return [...picked].sort((a, b) => a - b);
}

// 번호대에 맞는 색 이름을 돌려준다: 1~10 → ball-1, 11~20 → ball-2, … 41~45 → ball-5
function ballColorClass(n) {
  return 'ball-' + Math.ceil(n / 10);
}

// 새 결과를 기록 맨 앞에 넣고 최대 max개만 남긴 새 배열을 돌려준다
function addToHistory(history, numbers, max = 5) {
  return [numbers, ...history].slice(0, max);
}

// 화면 연결: HTML을 다 읽은 뒤에 버튼과 결과 칸을 찾는다
document.addEventListener('DOMContentLoaded', () => {
  const drawButton = document.getElementById('draw-button');
  const clearButton = document.getElementById('clear-button');
  const numbersBox = document.getElementById('numbers');
  const historyList = document.getElementById('history-list');
  let history = []; // 지금까지의 추첨 결과(최근 것이 앞)

  // 숫자 하나로 공 모양 span을 만든다
  function createBall(n, extraClass) {
    const span = document.createElement('span');
    span.className = 'ball ' + ballColorClass(n) + (extraClass ? ' ' + extraClass : '');
    span.textContent = n;
    return span;
  }

  // 기록 배열을 화면 목록으로 다시 그린다
  function renderHistory() {
    historyList.innerHTML = '';
    history.forEach((numbers) => {
      const li = document.createElement('li');
      numbers.forEach((n) => li.appendChild(createBall(n)));
      historyList.appendChild(li);
    });
    clearButton.disabled = history.length === 0; // 기록이 없으면 지우기 버튼을 끈다
  }

  drawButton.addEventListener('click', () => {
    const numbers = drawLotto();
    numbersBox.innerHTML = ''; // 이전 결과(또는 안내 문구) 지우기
    numbers.forEach((n) => numbersBox.appendChild(createBall(n, 'number')));
    history = addToHistory(history, numbers); // 기록에 추가(5개까지)
    renderHistory();
  });

  clearButton.addEventListener('click', () => {
    history = [];
    renderHistory();
  });
});

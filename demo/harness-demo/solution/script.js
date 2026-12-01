// 로또 추첨기(하네스 시연용): 버튼을 누르면 1~45 중 겹치지 않는 숫자 6개를 공 모양으로 보여 준다.

// 1~45 사이 정수 하나를 무작위로 고른다
function randomNumber() {
  return Math.floor(Math.random() * 45) + 1;
}

// 1~45 중 겹치지 않는 6개를 뽑아 오름차순 배열로 돌려준다
function drawLotto() {
  const picked = new Set(); // Set은 같은 값을 두 번 담지 않는다
  while (picked.size < 6) {
    picked.add(randomNumber());
  }
  return [...picked].sort((a, b) => a - b);
}

// 화면 연결: HTML을 다 읽은 뒤에 버튼과 결과 칸을 찾는다
document.addEventListener('DOMContentLoaded', () => {
  const drawButton = document.getElementById('draw-button');
  const numbersBox = document.getElementById('numbers');

  drawButton.addEventListener('click', () => {
    numbersBox.innerHTML = ''; // 이전 결과(또는 안내 문구) 지우기
    drawLotto().forEach((n) => {
      const ball = document.createElement('span');
      ball.className = 'ball';
      ball.textContent = n;
      numbersBox.appendChild(ball);
    });
  });
});

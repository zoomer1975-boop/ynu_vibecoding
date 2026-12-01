// 로또 추첨기 step-2: 1~45 중 겹치지 않는 숫자 6개를 작은 수부터 보여 준다.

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
  // 숫자 크기순 정렬. (a, b) => a - b 가 없으면 10이 9보다 앞에 온다(글자 순서로 비교하기 때문)
  return [...picked].sort((a, b) => a - b);
}

// 화면 연결: HTML을 다 읽은 뒤에 버튼과 결과 칸을 찾는다
document.addEventListener('DOMContentLoaded', () => {
  const drawButton = document.getElementById('draw-button');
  const numbersBox = document.getElementById('numbers');

  // 버튼을 누를 때마다 새로 뽑아서 화면에 쓴다
  drawButton.addEventListener('click', () => {
    const numbers = drawLotto();
    numbersBox.innerHTML = ''; // 이전 결과 지우기
    numbers.forEach((n) => {
      const span = document.createElement('span');
      span.className = 'number';
      span.textContent = n;
      numbersBox.appendChild(span);
    });
  });
});

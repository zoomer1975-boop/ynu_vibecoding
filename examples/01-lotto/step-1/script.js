// 로또 추첨기 step-1: 버튼을 누르면 1~45 숫자 6개를 보여 준다.
// 주의: 이 단계는 숫자가 겹칠 수 있다. step-2에서 고친다.

// 1~45 사이 정수 하나를 무작위로 고른다
function randomNumber() {
  // Math.random()은 0 이상 1 미만 → 45를 곱하고 소수점을 버리면 0~44 → 1을 더해 1~45
  return Math.floor(Math.random() * 45) + 1;
}

// 숫자 6개를 뽑아 배열로 돌려준다 (겹침 검사는 아직 없음)
function drawNumbers() {
  const numbers = [];
  for (let i = 0; i < 6; i++) {
    numbers.push(randomNumber());
  }
  return numbers;
}

// 화면 연결: HTML을 다 읽은 뒤에 버튼과 결과 칸을 찾는다
document.addEventListener('DOMContentLoaded', () => {
  const drawButton = document.getElementById('draw-button');
  const numbersBox = document.getElementById('numbers');

  // 버튼을 누를 때마다 새로 뽑아서 화면에 쓴다
  drawButton.addEventListener('click', () => {
    const numbers = drawNumbers();
    numbersBox.innerHTML = ''; // 이전 결과 지우기
    numbers.forEach((n) => {
      const span = document.createElement('span');
      span.className = 'number';
      span.textContent = n;
      numbersBox.appendChild(span);
    });
  });
});

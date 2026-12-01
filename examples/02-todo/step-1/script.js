// To-Do 앱 단계 1: 입력창에 적고 [추가]를 누르면 목록에 보인다
// 아직 빈 입력도 그대로 추가된다. 단계 2에서 막는다.

// ===== 순수 함수: 화면과 상관없이 목록 배열만 다룬다 =====

// 지금 목록에서 가장 큰 id보다 1 큰 번호를 새 id로 쓴다
function nextId(list) {
  return list.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
}

// 할 일을 맨 뒤에 붙인 새 배열을 돌려준다(원래 배열은 바꾸지 않는다)
function addTodo(list, text) {
  return [...list, { id: nextId(list), text: text, done: false }];
}

// ===== 화면 연결: HTML을 다 읽은 뒤에 실행한다 =====
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("todo-input");
  const addButton = document.getElementById("add-button");
  const listElement = document.getElementById("todo-list");

  let todos = []; // 현재 할 일 목록 { id, text, done }

  // 목록 배열을 보고 화면을 처음부터 다시 그린다
  function render() {
    listElement.replaceChildren();
    for (const todo of todos) {
      const item = document.createElement("li");
      item.textContent = todo.text; // textContent: 입력한 글자를 HTML로 해석하지 않고 그대로 보여 준다
      listElement.append(item);
    }
  }

  // [추가] 버튼을 누르면 입력창 글자를 목록에 넣고 입력창을 비운다
  addButton.addEventListener("click", () => {
    todos = addTodo(todos, input.value);
    input.value = "";
    render();
  });
});

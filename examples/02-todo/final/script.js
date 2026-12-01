// To-Do 앱 완성본: 할 일 추가 · 완료 표시 · 삭제 · 남은 개수
// 목록은 메모리(변수)에만 있어서 새로고침하면 사라진다. 저장은 3일차에 DB로 이어서 만든다.

// ===== 순수 함수: 화면과 상관없이 목록 배열만 다룬다(그래서 테스트하기 쉽다) =====

// 빈 문자열이나 공백·줄바꿈만 있는 입력은 할 일로 인정하지 않는다
function isValidTodo(text) {
  return typeof text === "string" && text.trim().length > 0;
}

// 지금 목록에서 가장 큰 id보다 1 큰 번호를 새 id로 쓴다
function nextId(list) {
  return list.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
}

// 할 일을 맨 뒤에 붙인 새 배열을 돌려준다(원래 배열은 바꾸지 않는다)
function addTodo(list, text) {
  if (!isValidTodo(text)) return list; // 올바르지 않은 입력이면 목록을 그대로 둔다
  return [...list, { id: nextId(list), text: text.trim(), done: false }];
}

// id가 같은 할 일의 완료 여부(done)만 뒤집은 새 배열을 돌려준다
function toggleTodo(list, id) {
  return list.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
}

// id가 같은 할 일을 뺀 새 배열을 돌려준다
function removeTodo(list, id) {
  return list.filter((todo) => todo.id !== id);
}

// 아직 끝내지 않은 할 일 개수
function countRemaining(list) {
  return list.filter((todo) => !todo.done).length;
}

// ===== 화면 연결: HTML을 다 읽은 뒤에 실행한다 =====
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("todo-input");
  const addButton = document.getElementById("add-button");
  const listElement = document.getElementById("todo-list");
  const remainingElement = document.getElementById("remaining-count");
  const emptyMessage = document.getElementById("empty-message");

  let todos = []; // 현재 할 일 목록 { id, text, done }

  // 목록 배열을 보고 화면을 처음부터 다시 그린다
  function render() {
    listElement.replaceChildren();
    for (const todo of todos) {
      const item = document.createElement("li");
      item.className = todo.done ? "todo-item done" : "todo-item";

      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-toggle";
      checkbox.checked = todo.done;
      checkbox.addEventListener("change", () => {
        todos = toggleTodo(todos, todo.id);
        render();
      });

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text; // textContent: 입력한 글자를 HTML로 해석하지 않고 그대로 보여 준다

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "todo-delete";
      deleteButton.textContent = "삭제";
      deleteButton.setAttribute("aria-label", `${todo.text} 삭제`);
      deleteButton.addEventListener("click", () => {
        todos = removeTodo(todos, todo.id);
        render();
      });

      label.append(checkbox, text);
      item.append(label, deleteButton);
      listElement.append(item);
    }
    remainingElement.textContent = countRemaining(todos);
    emptyMessage.hidden = todos.length > 0; // 할 일이 없을 때만 안내 문구를 보인다
  }

  // 입력이 비어 있으면 추가 버튼을 끈다
  function updateAddButton() {
    addButton.disabled = !isValidTodo(input.value);
  }

  // 입력창 글자를 할 일로 추가한다
  function submitTodo() {
    if (!isValidTodo(input.value)) return; // 빈 입력·공백만 있으면 아무것도 하지 않는다
    todos = addTodo(todos, input.value);
    input.value = "";
    input.focus();
    updateAddButton();
    render();
  }

  addButton.addEventListener("click", submitTodo);
  input.addEventListener("input", updateAddButton);
  input.addEventListener("keydown", (event) => {
    // 한글을 조합하는 중에 누른 엔터는 글자 확정용이라 건너뛴다(두 번 추가되는 문제 방지)
    if (event.key === "Enter" && !event.isComposing) submitTodo();
  });

  updateAddButton();
  render();
});

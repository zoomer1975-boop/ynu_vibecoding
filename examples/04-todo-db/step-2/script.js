// 3일차 단계 2: Google 로그인/로그아웃과 이름 표시
// 로그아웃 상태에서는 목록을 숨기고 로그인 버튼만 보인다.
// 할 일은 아직 메모리에만 있어서 새로고침하면 사라진다(DB 저장은 단계 3부터).

// ===== 순수 함수: 화면과 상관없이 값만 다룬다(그래서 테스트하기 쉽다) =====

// config.js 값이 아직 자리표시("여기에_…")이거나 주소 모양이 아니면 true
function isPlaceholderConfig(url, key) {
  if (typeof url !== "string" || typeof key !== "string") return true;
  if (url.includes("여기에") || key.includes("여기에")) return true;
  if (key.trim() === "") return true;
  return !/^https?:\/\/\S+$/.test(url.trim()); // http:// 또는 https:// 로 시작해야 진짜 주소
}

// 로그인 뒤 돌아올 주소 = 지금 보고 있는 페이지 주소(? 뒤와 # 뒤는 뺀다)
// 그래서 같은 코드가 로컬(127.0.0.1:5500)과 GitHub Pages 양쪽에서 동작한다
function redirectUrl(location) {
  return location.origin + location.pathname;
}

// 화면에 보여 줄 이름: Google 프로필 이름 → 이메일 @ 앞부분 → "사용자"
function displayName(user) {
  const meta = (user && user.user_metadata) || {};
  if (meta.full_name) return meta.full_name;
  if (meta.name) return meta.name;
  if (user && user.email) return user.email.split("@")[0];
  return "사용자";
}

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
  const banner = document.getElementById("config-banner");
  const userName = document.getElementById("user-name");
  const loginSection = document.getElementById("login-section");
  const loginButton = document.getElementById("login-button");
  const logoutButton = document.getElementById("logout-button");
  const todoSection = document.getElementById("todo-section");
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

  // config.js가 자리표시 값이면 안내 띠만 보이고 Supabase에는 요청하지 않는다
  if (isPlaceholderConfig(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)) {
    banner.hidden = false;
    loginSection.hidden = false;
    loginButton.disabled = true;
    return;
  }

  const client = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  // 로그인 상태에 맞춰 화면을 바꾼다. 로그아웃이면 목록을 숨기고 로그인 버튼을 보인다
  function applySession(session) {
    const user = session ? session.user : null;
    loginSection.hidden = Boolean(user);
    todoSection.hidden = !user;
    logoutButton.hidden = !user;
    userName.hidden = !user;
    userName.textContent = user ? `${displayName(user)}님` : "";
  }

  // 로그인 상태가 바뀔 때마다(처음 열 때 포함) 불린다
  client.auth.onAuthStateChange((event, session) => {
    applySession(session);
  });

  loginButton.addEventListener("click", () => {
    // Google 동의 화면으로 이동했다가 redirectTo(지금 주소)로 돌아온다
    client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
  });

  logoutButton.addEventListener("click", () => {
    client.auth.signOut(); // 로그아웃하면 onAuthStateChange가 다시 불려 로그인 화면으로 바뀐다
  });
});

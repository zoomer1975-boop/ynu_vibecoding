// To-Do DB 저장 완성본: Google 로그인 + 내 할 일 불러오기·추가·완료·삭제(Supabase todos 테이블)
// 06-todo-redesign/after: 04-todo-db/final과 기능이 같다. 리디자인으로 바뀐 곳은 render()의 진행률 표시뿐이다.
// 할 일은 DB에 저장되므로 새로고침하거나 다시 로그인해도 남아 있다.
// 다른 사람의 할 일이 안 보이는 건 화면 코드가 아니라 DB의 자물쇠(RLS) 덕분이다(supabase/schema.sql).

// ===== 순수 함수: 화면과 상관없이 값만 다룬다(그래서 테스트하기 쉽다) =====

// config.js 값이 아직 자리표시("여기에_…")이거나 주소 모양이 아니면 true
function isPlaceholderConfig(url, key) {
  if (typeof url !== "string" || typeof key !== "string") return true;
  if (url.includes("여기에") || key.includes("여기에")) return true;
  if (key.trim() === "") return true;
  return !/^https?:\/\/\S+$/.test(url.trim()); // http:// 또는 https:// 로 시작해야 진짜 주소
}

// 빈 문자열이나 공백·줄바꿈만 있는 입력은 할 일로 인정하지 않는다(DB의 check 제약과 같은 규칙)
function isValidTodo(text) {
  return typeof text === "string" && text.trim().length > 0;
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

// id가 같은 할 일의 완료 여부(done)를 바꾼 새 배열을 돌려준다
function setDone(list, id, done) {
  return list.map((todo) => (todo.id === id ? { ...todo, done } : todo));
}

// id가 같은 할 일을 뺀 새 배열을 돌려준다
function removeTodo(list, id) {
  return list.filter((todo) => todo.id !== id);
}

// 아직 끝내지 않은 할 일 개수
function countRemaining(list) {
  return list.filter((todo) => !todo.done).length;
}

// 오류 문구: 무엇이 안 됐는지와 다음에 할 일을 함께 알려 준다
const ERROR_TEXT = {
  load: "할 일을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.",
  save: "저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 시도해 주세요.",
  login: "로그인을 시작하지 못했어요. README의 '막혔을 때'를 확인해 주세요.",
  file: "file:// 로 연 페이지에서는 로그인할 수 없어요. Live Server(http://127.0.0.1:5500)로 열어 주세요.",
};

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
  const errorMessage = document.getElementById("error-message");
  // 리디자인: 진행률 막대와 완료/전체 숫자
  const progress = document.getElementById("progress");
  const progressFill = document.getElementById("progress-fill");
  const doneCount = document.getElementById("done-count");
  const totalCount = document.getElementById("total-count");

  let todos = []; // DB에서 불러온 내 할 일 { id, content, done }
  let currentUserId; // 로그인한 사람의 id(로그아웃이면 null, 처음 확인하기 전에는 undefined)
  let saving = false; // 저장 중에는 [추가]를 다시 못 누르게 한다

  function showError(text) {
    errorMessage.textContent = text;
    errorMessage.hidden = false;
  }

  function clearError() {
    errorMessage.hidden = true;
  }

  // 1) config.js가 자리표시 값이면 안내 띠만 보여 주고 DB에는 아무 요청도 하지 않는다
  if (isPlaceholderConfig(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)) {
    banner.hidden = false;
    loginSection.hidden = false;
    loginButton.disabled = true;
    return;
  }

  // 2) Supabase 연결 준비(공개 키만 쓴다)
  const client = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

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
      checkbox.addEventListener("change", () => toggle(todo));

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.content; // textContent: 입력한 글자를 HTML로 해석하지 않고 그대로 보여 준다

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "todo-delete";
      deleteButton.textContent = "삭제";
      deleteButton.setAttribute("aria-label", `${todo.content} 삭제`);
      deleteButton.addEventListener("click", () => remove(todo));

      label.append(checkbox, text);
      item.append(label, deleteButton);
      listElement.append(item);
    }
    remainingElement.textContent = countRemaining(todos);
    // 리디자인: 완료 비율(0~100)을 막대 너비로 보여 준다
    const done = todos.length - countRemaining(todos);
    const percent = todos.length === 0 ? 0 : Math.round((done / todos.length) * 100);
    doneCount.textContent = done;
    totalCount.textContent = todos.length;
    progressFill.style.width = `${percent}%`;
    progress.setAttribute("aria-valuenow", String(percent));
    emptyMessage.hidden = todos.length > 0; // 할 일이 없을 때만 안내 문구를 보인다
  }

  // 입력이 비어 있거나 저장 중이면 [추가] 버튼을 끈다
  function updateAddButton() {
    addButton.disabled = saving || !isValidTodo(input.value);
  }

  // DB에서 내 할 일을 오래된 순서로 불러온다(RLS 덕분에 내 행만 온다)
  async function loadTodos() {
    const { data, error } = await client.from("todos").select("id, content, done").order("created_at");
    if (error) {
      showError(ERROR_TEXT.load);
      return;
    }
    todos = data;
    render();
  }

  // 입력창 글자를 DB에 추가하고, 저장된 행을 목록 끝에 붙인다
  async function submitTodo() {
    if (saving || !isValidTodo(input.value)) return; // 빈 입력·공백만 있으면 아무것도 하지 않는다
    saving = true;
    updateAddButton();
    clearError();
    // user_id는 보내지 않는다. DB 기본값 auth.uid()가 로그인한 사람의 id를 채운다
    const { data, error } = await client.from("todos").insert({ content: input.value.trim() }).select("id, content, done");
    saving = false;
    if (error) {
      showError(ERROR_TEXT.save);
    } else {
      todos = [...todos, ...data];
      input.value = "";
      render();
    }
    updateAddButton();
    input.focus();
  }

  // 완료 체크를 DB에 저장한다. 실패하면 화면을 원래대로 되돌린다
  async function toggle(todo) {
    clearError();
    const { error } = await client.from("todos").update({ done: !todo.done }).eq("id", todo.id);
    if (error) showError(ERROR_TEXT.save);
    else todos = setDone(todos, todo.id, !todo.done);
    render();
  }

  // DB에서 지운 뒤 목록에서도 뺀다
  async function remove(todo) {
    clearError();
    const { error } = await client.from("todos").delete().eq("id", todo.id);
    if (error) {
      showError(ERROR_TEXT.save);
      return;
    }
    todos = removeTodo(todos, todo.id);
    render();
  }

  // 로그인 상태에 맞춰 화면을 바꾼다. 로그아웃이면 목록을 숨기고 로그인 버튼을 보인다
  function applySession(session) {
    const user = session ? session.user : null;
    const userId = user ? user.id : null;
    if (userId === currentUserId) return; // 토큰 갱신처럼 사람이 그대로면 다시 불러오지 않는다
    currentUserId = userId;
    clearError();
    todos = [];
    render();
    loginSection.hidden = Boolean(user);
    todoSection.hidden = !user;
    logoutButton.hidden = !user;
    userName.hidden = !user;
    userName.textContent = user ? `${displayName(user)}님` : "";
    if (user) loadTodos();
  }

  // 로그인 상태가 바뀔 때마다(처음 열 때 포함) 불린다.
  // 콜백 안에서 바로 DB를 부르면 멈출 수 있어서 setTimeout으로 한 박자 미룬다(Supabase 공식 안내)
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => applySession(session), 0);
  });

  loginButton.addEventListener("click", async () => {
    if (window.location.protocol === "file:") {
      showError(ERROR_TEXT.file);
      return;
    }
    // Google 동의 화면으로 이동했다가 redirectTo(지금 주소)로 돌아온다
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
    if (error) showError(ERROR_TEXT.login);
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut(); // 로그아웃하면 onAuthStateChange가 다시 불려 로그인 화면으로 바뀐다
  });

  addButton.addEventListener("click", submitTodo);
  input.addEventListener("input", updateAddButton);
  input.addEventListener("keydown", (event) => {
    // 한글을 조합하는 중에 누른 엔터는 글자 확정용이라 건너뛴다(두 번 추가되는 문제 방지)
    if (event.key === "Enter" && !event.isComposing) submitTodo();
  });

  updateAddButton();
});

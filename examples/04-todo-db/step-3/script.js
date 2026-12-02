// 3일차 단계 3: 로그인한 내 할 일을 DB(todos 테이블)에서 불러오고, 추가하면 DB에 저장한다
// 새로고침해도 할 일이 남는다. 완료 체크와 삭제의 DB 저장은 final에서 만든다.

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
  const emptyMessage = document.getElementById("empty-message");
  const errorMessage = document.getElementById("error-message");

  let todos = []; // DB에서 불러온 내 할 일 { id, content, done }
  let currentUserId; // 로그인한 사람의 id(로그아웃이면 null, 처음 확인하기 전에는 undefined)

  function showError(text) {
    errorMessage.textContent = text;
    errorMessage.hidden = false;
  }

  // config.js가 자리표시 값이면 안내 띠만 보이고 Supabase에는 요청하지 않는다
  if (isPlaceholderConfig(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)) {
    banner.hidden = false;
    loginSection.hidden = false;
    loginButton.disabled = true;
    return;
  }

  const client = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  // 목록 배열을 보고 화면을 처음부터 다시 그린다
  function render() {
    listElement.replaceChildren();
    for (const todo of todos) {
      const item = document.createElement("li");
      item.className = "todo-item";
      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.content; // textContent: 입력한 글자를 HTML로 해석하지 않고 그대로 보여 준다
      item.append(text);
      listElement.append(item);
    }
    emptyMessage.hidden = todos.length > 0;
  }

  // DB에서 내 할 일을 오래된 순서로 불러온다(RLS 덕분에 내 행만 온다)
  async function loadTodos() {
    const { data, error } = await client.from("todos").select("id, content, done").order("created_at");
    if (error) {
      showError("할 일을 불러오지 못했어요.");
      return;
    }
    todos = data;
    render();
  }

  // 입력창 글자를 DB에 추가하고, 저장된 행을 목록 끝에 붙인다
  async function submitTodo() {
    if (!isValidTodo(input.value)) return;
    // user_id는 보내지 않는다. DB 기본값 auth.uid()가 로그인한 사람의 id를 채운다
    const { data, error } = await client.from("todos").insert({ content: input.value.trim() }).select("id, content, done");
    if (error) {
      showError("저장에 실패했어요.");
      return;
    }
    errorMessage.hidden = true;
    todos = [...todos, ...data];
    input.value = "";
    render();
  }

  // 로그인 상태에 맞춰 화면을 바꾸고, 로그인했으면 내 할 일을 불러온다
  function applySession(session) {
    const user = session ? session.user : null;
    const userId = user ? user.id : null;
    if (userId === currentUserId) return; // 토큰 갱신처럼 사람이 그대로면 다시 불러오지 않는다
    currentUserId = userId;
    todos = [];
    render();
    loginSection.hidden = Boolean(user);
    todoSection.hidden = !user;
    logoutButton.hidden = !user;
    userName.hidden = !user;
    userName.textContent = user ? `${displayName(user)}님` : "";
    if (user) loadTodos();
  }

  // 콜백 안에서 바로 DB를 부르면 멈출 수 있어서 setTimeout으로 한 박자 미룬다(Supabase 공식 안내)
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => applySession(session), 0);
  });

  loginButton.addEventListener("click", () => {
    client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
  });

  logoutButton.addEventListener("click", () => {
    client.auth.signOut();
  });

  addButton.addEventListener("click", submitTodo);
  input.addEventListener("keydown", (event) => {
    // 한글을 조합하는 중에 누른 엔터는 글자 확정용이라 건너뛴다(두 번 추가되는 문제 방지)
    if (event.key === "Enter" && !event.isComposing) submitTodo();
  });
});

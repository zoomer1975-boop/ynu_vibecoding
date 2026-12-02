// 롤링페이퍼 완성본: Google 로그인 + 쪽지 불러오기·쓰기·내 쪽지 지우기(Supabase messages 테이블)
// 로그인한 사람은 모든 쪽지를 읽고, 쓰기는 본인 이름으로만, 지우기는 내 쪽지만 된다.
// 이 규칙을 실제로 지키는 건 화면 코드가 아니라 DB의 자물쇠(RLS)다(supabase/capstone.sql).
// 화면의 [지우기] 버튼을 내 쪽지에만 보여 주는 건 편의일 뿐, 보안은 RLS가 맡는다.

// ===== 순수 함수: 화면과 상관없이 값만 다룬다(그래서 테스트하기 쉽다) =====

// 쪽지 색: DB의 check 제약과 같은 목록
const COLORS = ["yellow", "pink", "sky", "mint"];
const MAX_NAME = 20;
const MAX_CONTENT = 300;

// config.js 값이 아직 자리표시("여기에_…")이거나 주소 모양이 아니면 true
function isPlaceholderConfig(url, key) {
  if (typeof url !== "string" || typeof key !== "string") return true;
  if (url.includes("여기에") || key.includes("여기에")) return true;
  if (key.trim() === "") return true;
  return !/^https?:\/\/\S+$/.test(url.trim()); // http:// 또는 https:// 로 시작해야 진짜 주소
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

// 입력을 검사한다. 문제가 없으면 null, 있으면 ERROR_TEXT의 키를 돌려준다(DB check 제약과 같은 규칙)
function validateMessage(authorName, content, color) {
  const name = typeof authorName === "string" ? authorName.trim() : "";
  const text = typeof content === "string" ? content.trim() : "";
  if (name.length < 1 || name.length > MAX_NAME) return "name";
  if (text.length < 1 || text.length > MAX_CONTENT) return "content";
  if (!COLORS.includes(color)) return "color";
  return null;
}

// DB에 보낼 본문. user_id는 넣지 않는다(DB 기본값 auth.uid()가 채운다)
function buildMessage(authorName, content, color) {
  return { author_name: authorName.trim(), content: content.trim(), color };
}

// 내 쪽지인지(지우기 버튼을 보여 줄지)
function canDelete(message, userId) {
  return Boolean(userId) && message.user_id === userId;
}

// id가 같은 쪽지를 뺀 새 배열
function removeMessage(list, id) {
  return list.filter((message) => message.id !== id);
}

// 알 수 없는 색이 와도 화면이 깨지지 않게 기본색으로 바꾼다
function noteClass(color) {
  return `note note-${COLORS.includes(color) ? color : "yellow"}`;
}

// 오류 문구: 무엇이 안 됐는지와 다음에 할 일을 함께 알려 준다
const ERROR_TEXT = {
  name: `보내는 사람 이름을 1~${MAX_NAME}자로 적어 주세요.`,
  content: `내용을 1~${MAX_CONTENT}자로 적어 주세요.`,
  color: "쪽지 색을 골라 주세요.",
  load: "쪽지를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.",
  save: "쪽지를 붙이지 못했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 시도해 주세요.",
  remove: "쪽지를 지우지 못했어요. 내가 쓴 쪽지인지, 로그인 상태인지 확인해 주세요.",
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
  const boardSection = document.getElementById("board-section");
  const form = document.getElementById("write-form");
  const authorInput = document.getElementById("author-input");
  const contentInput = document.getElementById("content-input");
  const contentCount = document.getElementById("content-count");
  const sendButton = document.getElementById("send-button");
  const listElement = document.getElementById("message-list");
  const countElement = document.getElementById("message-count");
  const emptyMessage = document.getElementById("empty-message");
  const errorMessage = document.getElementById("error-message");

  let messages = []; // DB에서 불러온 쪽지(최신이 앞)
  let currentUserId; // 로그인한 사람의 id(로그아웃이면 null, 처음 확인하기 전에는 undefined)
  let saving = false; // 저장 중에는 [붙이기]를 다시 못 누르게 한다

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

  // 쪽지 배열을 보고 벽을 처음부터 다시 그린다
  function render() {
    listElement.replaceChildren();
    for (const message of messages) {
      const item = document.createElement("li");
      item.className = noteClass(message.color);

      const text = document.createElement("p");
      text.className = "note-text";
      text.textContent = message.content; // textContent: 입력한 글자를 HTML로 해석하지 않는다

      const footer = document.createElement("div");
      footer.className = "note-footer";
      const author = document.createElement("span");
      author.className = "note-author";
      author.textContent = `- ${message.author_name}`;
      footer.append(author);

      if (canDelete(message, currentUserId)) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "note-delete";
        deleteButton.textContent = "지우기";
        deleteButton.setAttribute("aria-label", `${message.author_name}의 쪽지 지우기`);
        deleteButton.addEventListener("click", () => remove(message));
        footer.append(deleteButton);
      }

      item.append(text, footer);
      listElement.append(item);
    }
    countElement.textContent = messages.length;
    emptyMessage.hidden = messages.length > 0;
  }

  // DB에서 쪽지를 최신 순으로 불러온다(로그인한 사람만 RLS가 허락한다)
  async function loadMessages() {
    const { data, error } = await client
      .from("messages")
      .select("id, user_id, author_name, content, color, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      showError(ERROR_TEXT.load);
      return;
    }
    messages = data;
    render();
  }

  function selectedColor() {
    const checked = form.querySelector('input[name="color"]:checked');
    return checked ? checked.value : "";
  }

  // 입력을 검사하고 DB에 추가한 뒤, 저장된 행을 벽 맨 앞에 붙인다
  async function submitMessage(event) {
    event.preventDefault();
    if (saving) return;
    const color = selectedColor();
    const problem = validateMessage(authorInput.value, contentInput.value, color);
    if (problem) {
      showError(ERROR_TEXT[problem]); // 빈 입력은 요청을 보내지 않는다
      return;
    }
    saving = true;
    sendButton.disabled = true;
    clearError();
    const { data, error } = await client
      .from("messages")
      .insert(buildMessage(authorInput.value, contentInput.value, color))
      .select("id, user_id, author_name, content, color, created_at");
    saving = false;
    sendButton.disabled = false;
    if (error) {
      showError(ERROR_TEXT.save); // 실패하면 입력을 지우지 않는다(다시 누르면 된다)
      return;
    }
    messages = [...data, ...messages];
    contentInput.value = "";
    contentCount.textContent = "0";
    render();
  }

  // DB에서 지운 뒤 벽에서도 뺀다. 남의 쪽지는 RLS가 막아서 지워지지 않는다
  async function remove(message) {
    clearError();
    const { error } = await client.from("messages").delete().eq("id", message.id);
    if (error) {
      showError(ERROR_TEXT.remove);
      return;
    }
    messages = removeMessage(messages, message.id);
    render();
  }

  // 로그인 상태에 맞춰 화면을 바꾼다
  function applySession(session) {
    const user = session ? session.user : null;
    const userId = user ? user.id : null;
    if (userId === currentUserId) return; // 토큰 갱신처럼 사람이 그대로면 다시 불러오지 않는다
    currentUserId = userId;
    clearError();
    messages = [];
    render();
    loginSection.hidden = Boolean(user);
    boardSection.hidden = !user;
    logoutButton.hidden = !user;
    userName.hidden = !user;
    userName.textContent = user ? `${displayName(user)}님` : "";
    if (user) {
      authorInput.value = displayName(user).slice(0, MAX_NAME); // 보내는 사람 기본값 = 내 이름(고칠 수 있다)
      loadMessages();
    }
  }

  // 콜백 안에서 바로 DB를 부르면 멈출 수 있어서 setTimeout으로 한 박자 미룬다(Supabase 공식 안내)
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => applySession(session), 0);
  });

  loginButton.addEventListener("click", async () => {
    if (window.location.protocol === "file:") {
      showError(ERROR_TEXT.file);
      return;
    }
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl(window.location) },
    });
    if (error) showError(ERROR_TEXT.login);
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut();
  });

  form.addEventListener("submit", submitMessage);
  contentInput.addEventListener("input", () => {
    contentCount.textContent = contentInput.value.length;
  });
});

// 바이브코딩 실습 가이드(FR-030, TD-005). 사이드바·일차 탭은 curriculum/curriculum.yaml에서 만든다.
// base: GitHub Pages 저장소 경로. 로컬 e2e는 DOCS_BASE=/docs-site/.vitepress/dist/ 로 빌드한다.
import { defineConfig } from "vitepress";
import { loadDays, buildSidebar, buildNav } from "./curriculum.mjs";

const base = process.env.DOCS_BASE || "/ynu_vibecoding/";
// Git Bash는 "/..." 환경변수를 "C:/Program Files/Git/..."로 바꾼다. 그런 값으로 빌드하지 않게 막는다.
if (!/^\/([\w.-]+\/)*$/.test(base)) throw new Error(`DOCS_BASE는 "/"로 시작하고 끝나는 경로여야 합니다: ${base}`);
const days = loadDays();

// `::: lock 제목` 컨테이너: 내장 info 컨테이너로 읽고 class만 lock으로 바꾼다.
// (vitepress가 markdown-it-container를 외부에 내보내지 않아서 같은 파서를 이렇게 재사용한다)
function lockContainer(md) {
  md.core.ruler.before("block", "lock_container", (state) => {
    const lines = state.src.split("\n");
    const lockLines = new Set();
    lines.forEach((line, i) => {
      const m = line.match(/^(\s*:{3,}\s*)lock(\s.*|)$/);
      if (m) {
        lines[i] = `${m[1]}info${m[2]}`;
        lockLines.add(i);
      }
    });
    if (lockLines.size) {
      state.src = lines.join("\n");
      state.env.lockLines = lockLines;
    }
  });
  const renderInfo = md.renderer.rules.container_info_open;
  md.renderer.rules.container_info_open = (tokens, idx, options, env, self) => {
    const html = renderInfo(tokens, idx, options, env, self);
    return env.lockLines?.has(tokens[idx].map?.[0]) ? html.replace('class="info custom-block"', 'class="lock custom-block"') : html;
  };
}

export default defineConfig({
  lang: "ko-KR",
  title: "바이브코딩 실습 가이드",
  description: "영남대학교 바이브코딩 5일 과정 실습 가이드",
  base,
  srcExclude: ["_partials/**"],
  appearance: false,
  head: [
    ["link", { rel: "icon", type: "image/png", href: `${base}favicon.png` }],
    ["link", { rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" }],
  ],
  markdown: {
    theme: "github-dark",
    container: { tipLabel: "팁", infoLabel: "정보", warningLabel: "주의", dangerLabel: "위험", detailsLabel: "자세히" },
    config: lockContainer,
  },
  themeConfig: {
    logo: { src: "/sig-h-ko.png", alt: "영남대학교" },
    siteTitle: "바이브코딩 실습 가이드",
    nav: buildNav(days),
    // curriculum.yaml에 차시가 없는 참고 페이지는 맨 아래 그룹으로 붙인다
    sidebar: [...buildSidebar(days), { text: "참고", collapsed: false, items: [{ text: "opencode(한도 소진 시 보조 도구)", link: "/opencode/" }] }],
    outline: { level: [2, 3], label: "이 페이지 내용" },
    docFooter: { prev: "이전", next: "다음" },
    sidebarMenuLabel: "차시 목록",
    returnToTopLabel: "맨 위로",
    langMenuLabel: "언어",
    externalLinkIcon: true,
    notFound: { title: "페이지를 찾을 수 없습니다", quote: "주소를 다시 확인하거나 처음 화면에서 차시를 골라 주세요.", linkLabel: "처음으로", linkText: "처음으로" },
    search: {
      provider: "local",
      options: {
        miniSearch: { searchOptions: { prefix: true } },
        translations: {
          button: { buttonText: "검색", buttonAriaLabel: "검색" },
          modal: {
            displayDetails: "자세히 보기",
            resetButtonTitle: "검색어 지우기",
            backButtonTitle: "닫기",
            noResultsText: "검색 결과가 없습니다",
            footer: { selectText: "열기", navigateText: "이동", navigateUpKeyAriaLabel: "위로", navigateDownKeyAriaLabel: "아래로", closeText: "닫기", closeKeyAriaLabel: "esc" },
          },
        },
      },
    },
  },
});

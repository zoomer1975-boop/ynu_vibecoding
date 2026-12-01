// 기본 테마 확장: 시안 A 색·서체(custom.css). Inter 글꼴 대신 Pretendard(CDN, config head)를 쓴다.
import DefaultTheme from "vitepress/theme-without-fonts";
import "./custom.css";

export default DefaultTheme;
